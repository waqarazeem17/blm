import { ticker, type TickerItem } from "@/lib/content";

function TickerRow({ items, hidden = false }: { items: TickerItem[]; hidden?: boolean }) {
  return (
    <div className="flex shrink-0" aria-hidden={hidden || undefined}>
      {items.map((item) => (
        <span
          key={`${item.pair}${hidden ? "-dup" : ""}`}
          className="flex items-baseline gap-2.5 border-r border-line px-6 py-2.5 font-mono text-[13px] whitespace-nowrap"
        >
          <span className="text-muted">{item.pair}</span>
          <span className="text-text">{item.price}</span>
          <span className={item.up ? "text-accent" : "text-down"}>
            {item.up ? "▲" : "▼"} {item.change}
          </span>
        </span>
      ))}
    </div>
  );
}

/** Infinite horizontal marquee of trading pairs. Row is duplicated for a seamless loop. */
export default function Ticker({ className = "" }: { className?: string }) {
  return (
    <div
      className={`overflow-hidden ${className}`}
      role="marquee"
      aria-label="Market prices ticker"
    >
      <div className="flex w-max animate-marquee">
        <TickerRow items={ticker} />
        <TickerRow items={ticker} hidden />
      </div>
    </div>
  );
}
