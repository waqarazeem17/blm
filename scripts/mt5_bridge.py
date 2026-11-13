"""
BlackLine Matrix — MetaTrader 5 sync bridge.

Runs locally next to a logged-in MT5 terminal, reads the account balance/equity
and trade history, and pushes them to the BlackLine Matrix dashboard so the
Trade Journal, Analytics, AI Insights, and Risk Calculator all reflect the
user's real account.

Nothing here ever leaves the user's machine except the JSON payload posted to
BLM_URL — no credentials are sent to the app, only the account snapshot and
trade list.

Setup:
    pip install MetaTrader5 requests

Usage (Windows, from the project root, with MT5 terminal open and logged in):
    set BLM_URL=http://localhost:3000
    set BLM_TOKEN=<sync token from the Trades page>
    set MT5_LOGIN=<account number>          (optional if terminal is already logged in)
    set MT5_SERVER=<broker server>          (optional if terminal is already logged in)
    set MT5_PASSWORD=<account password>     (optional if terminal is already logged in)
    python scripts/mt5_bridge.py              # one-off sync
    python scripts/mt5_bridge.py --loop 60    # sync every 60 seconds
"""

from __future__ import annotations

import argparse
import os
import sys
import time
from datetime import datetime, timedelta, timezone

try:
    import MetaTrader5 as mt5
except ImportError:
    print("Missing dependency: pip install MetaTrader5 requests", file=sys.stderr)
    raise

import requests

LOOKBACK_DAYS = int(os.environ.get("MT5_LOOKBACK_DAYS", "90"))


def env(name: str, required: bool = True, default: str | None = None) -> str | None:
    value = os.environ.get(name, default)
    if required and not value:
        print(f"Missing required environment variable: {name}", file=sys.stderr)
        sys.exit(1)
    return value


def connect_terminal() -> None:
    login = os.environ.get("MT5_LOGIN")
    password = os.environ.get("MT5_PASSWORD")
    server = os.environ.get("MT5_SERVER")

    if login and password and server:
        ok = mt5.initialize(login=int(login), password=password, server=server)
    else:
        # Terminal already running & logged in — just attach to it.
        ok = mt5.initialize()

    if not ok:
        print(f"MT5 initialize() failed: {mt5.last_error()}", file=sys.stderr)
        sys.exit(1)


def direction_from_deal_type(deal_type: int) -> str:
    return "SELL" if deal_type == mt5.DEAL_TYPE_SELL else "BUY"


def direction_from_position_type(position_type: int) -> str:
    return "SELL" if position_type == mt5.POSITION_TYPE_SELL else "BUY"


def sl_tp_for_position(position_id: int) -> tuple[float | None, float | None]:
    """Best-effort SL/TP from the order that opened the position."""
    orders = mt5.history_orders_get(position=position_id)
    if not orders:
        return None, None
    opening = orders[0]
    sl = opening.sl if opening.sl else None
    tp = opening.tp if opening.tp else None
    return sl, tp


def build_closed_trades() -> list[dict]:
    date_to = datetime.now(timezone.utc)
    date_from = date_to - timedelta(days=LOOKBACK_DAYS)
    deals = mt5.history_deals_get(date_from, date_to)
    if deals is None:
        return []

    # group deals by position ticket
    by_position: dict[int, list] = {}
    for d in deals:
        if d.entry not in (mt5.DEAL_ENTRY_IN, mt5.DEAL_ENTRY_OUT, mt5.DEAL_ENTRY_OUT_BY):
            continue
        by_position.setdefault(d.position_id, []).append(d)

    trades = []
    for position_id, position_deals in by_position.items():
        position_deals.sort(key=lambda d: d.time)
        opening = next((d for d in position_deals if d.entry == mt5.DEAL_ENTRY_IN), None)
        closings = [d for d in position_deals if d.entry in (mt5.DEAL_ENTRY_OUT, mt5.DEAL_ENTRY_OUT_BY)]
        if not opening or not closings:
            continue  # still open or data incomplete — handled by open positions below

        last_close = closings[-1]
        total_profit = sum(d.profit + d.swap + d.commission for d in closings)
        sl, tp = sl_tp_for_position(position_id)

        trades.append(
            {
                "externalId": position_id,
                "symbol": opening.symbol,
                "direction": direction_from_deal_type(opening.type),
                "entryPrice": opening.price,
                "exitPrice": last_close.price,
                "stopLoss": sl,
                "takeProfit": tp,
                "lotSize": opening.volume,
                "profitAmount": round(total_profit, 2),
                "openedAt": datetime.fromtimestamp(opening.time, tz=timezone.utc).isoformat(),
                "closedAt": datetime.fromtimestamp(last_close.time, tz=timezone.utc).isoformat(),
            }
        )
    return trades


def build_open_trades() -> list[dict]:
    positions = mt5.positions_get()
    if not positions:
        return []

    trades = []
    for p in positions:
        trades.append(
            {
                "externalId": p.ticket,
                "symbol": p.symbol,
                "direction": direction_from_position_type(p.type),
                "entryPrice": p.price_open,
                "exitPrice": None,
                "stopLoss": p.sl if p.sl else None,
                "takeProfit": p.tp if p.tp else None,
                "lotSize": p.volume,
                "profitAmount": None,
                "openedAt": datetime.fromtimestamp(p.time, tz=timezone.utc).isoformat(),
                "closedAt": None,
            }
        )
    return trades


def build_account_snapshot() -> dict:
    info = mt5.account_info()
    if info is None:
        print(f"account_info() failed: {mt5.last_error()}", file=sys.stderr)
        sys.exit(1)
    return {
        "name": info.name,
        "currency": info.currency,
        "balance": info.balance,
        "equity": info.equity,
        "leverage": info.leverage,
    }


def sync_once(url: str, token: str) -> None:
    account = build_account_snapshot()
    trades = build_closed_trades() + build_open_trades()

    res = requests.post(
        f"{url.rstrip('/')}/api/mt5/sync",
        json={"account": account, "trades": trades},
        headers={"Authorization": f"Bearer {token}"},
        timeout=30,
    )
    if res.ok:
        body = res.json()
        print(f"[{datetime.now().strftime('%H:%M:%S')}] synced {body.get('synced', 0)} trades, "
              f"balance {account['balance']} {account['currency']}")
    else:
        print(f"[{datetime.now().strftime('%H:%M:%S')}] sync failed: {res.status_code} {res.text}", file=sys.stderr)


def main() -> None:
    parser = argparse.ArgumentParser(description="BlackLine Matrix MT5 sync bridge")
    parser.add_argument("--loop", type=int, default=0, help="Repeat sync every N seconds (0 = run once)")
    args = parser.parse_args()

    url = env("BLM_URL")
    token = env("BLM_TOKEN")

    connect_terminal()
    try:
        if args.loop > 0:
            print(f"Syncing every {args.loop}s — press Ctrl+C to stop.")
            while True:
                sync_once(url, token)
                time.sleep(args.loop)
        else:
            sync_once(url, token)
    except KeyboardInterrupt:
        pass
    finally:
        mt5.shutdown()


if __name__ == "__main__":
    main()
