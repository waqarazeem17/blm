# Task 2 i — Navigation Structure & User Flows

## 1. Console Site Map

The following diagram shows the complete navigation structure of the BLM Admin Console (`/console/*`) and all navigable sub-states.

```mermaid
flowchart TD
    LOGIN["/login"] --> CONSOLE["/console/dashboard"]
    CONSOLE --> USERS["/console/users"]
    CONSOLE --> ANALYTICS["/console/analytics"]
    CONSOLE --> CONTENT["/console/content (placeholder)"]
    CONSOLE --> FORUM["/console/forum (placeholder)"]
    CONSOLE --> HELP["/console/help"]
    USERS --> USER_DETAIL["User Detail Side Panel"]
    USERS --> DELETE_DIALOG["Delete Confirmation Dialog"]
    USERS --> ROLE_CHANGE["Role Change Dropdown"]
    ANALYTICS --> TABLE_VIEW["Table View (chart alternative)"]
    CONSOLE --> CMD_PALETTE["Command Palette (Ctrl+K)"]
    CMD_PALETTE --> USERS
    CMD_PALETTE --> ANALYTICS
    CMD_PALETTE --> USER_ACTIONS["User Actions"]
    CONSOLE --> HEALTH["Health Popover (header)"]
```

### Navigation Notes

- **`/login`**: Authenticates registered accounts and issues a signed HTTP-only session cookie. Direct `/console/*` access requires an ADMIN role; unauthenticated visitors are redirected here and non-admin users return to `/dashboard`.
- **`/console/dashboard`**: Landing page after login. Displays aggregate stats, recent activity, and health summary.
- **`/console/users`**: Primary user management screen. Searchable, filterable table with inline actions.
- **`/console/analytics`**: Trading performance analytics for the Demo Trader account.
- **`/console/content`** and **`/console/forum`**: Placeholder routes. Included in the navigation to demonstrate the full planned site map; not fully implemented for this assignment.
- **`/console/help`**: Contextual help page.
- **Command Palette (`Ctrl+K`)**: Global overlay accessible from any console screen. Provides keyboard-first navigation to all routes and common actions (change role, lock account, view analytics).
- **Health Popover**: Triggered by clicking the status indicator dot in the console header. Accessible from any screen without navigation.

---

## 2. Baseline Site Map

For comparison, the existing (baseline) interface navigation:

```mermaid
flowchart TD
    B_LOGIN["/baseline/login"] --> B_DASHBOARD["/baseline/dashboard"]
    B_DASHBOARD --> B_ADMIN["/baseline/admin"]
    B_DASHBOARD --> B_ANALYTICS["/baseline/analytics"]
    B_ADMIN --> B_EDIT["Edit User (modal or new page)"]
    B_ADMIN --> B_DELETE["Delete User (immediate, no confirm)"]
```

The baseline has no command palette, no health indicator, no keyboard shortcuts, and no duplicate detection.

---

## 3. Task Flows

### T1: Change User Role — Console Interface

**Scenario:** *"Change Malik Wassam's role from Trader to Mentor."*

```mermaid
flowchart TD
    START([Start]) --> DASHBOARD["/console/dashboard"]
    DASHBOARD --> CLICK_USERS[Click 'Users' in sidebar]
    CLICK_USERS --> USERS["/console/users"]
    USERS --> SEARCH[Type 'Malik Wassam' in search bar]
    SEARCH --> FIND_ROW[Find Malik Wassam row in filtered results]
    FIND_ROW --> CLICK_ROLE[Click 'Change Role' button on Malik Wassam row]
    CLICK_ROLE --> SELECT_MENTOR[Select 'Mentor' from role dropdown]
    SELECT_MENTOR --> SUCCESS{role === MENTOR?}
    SUCCESS --> |Yes| TOAST[Toast: 'Role updated to Mentor']
    TOAST --> DONE([Task Complete ✓])
    SUCCESS --> |No| ERROR[Toast: 'Error updating role']
    ERROR --> RETRY[Retry or report]
```

**Success criteria:** Role badge on Malik Wassam's row shows "MENTOR" in success colour. Task time ≤30 seconds. Errors ≤1.

---

### T1: Change User Role — Baseline Interface

**Scenario:** Same task on the existing `/baseline/admin` screen.

```mermaid
flowchart TD
    START([Start]) --> DASHBOARD_B["/baseline/dashboard"]
    DASHBOARD_B --> CLICK_USERS_B[Click 'Users' in nav]
    CLICK_USERS_B --> ADMIN_B["/baseline/admin"]
    ADMIN_B --> SCROLL[Scroll table to find Malik Wassam]
    SCROLL --> CONFUSE{Confused by two 'Malik' entries?}
    CONFUSE --> |Yes| WRONG_ROW[Click Edit on wrong row]
    CONFUSE --> |No| EDIT_ICON[Click Edit icon on correct row]
    WRONG_ROW --> BACK[Navigate back / realise mistake]
    BACK --> EDIT_ICON
    EDIT_ICON --> NO_INLINE[No inline role editor — opens modal/new screen]
    NO_INLINE --> FIND_ROLE_FIELD[Find role field in form]
    FIND_ROLE_FIELD --> CHANGE_ROLE[Change role to Mentor]
    CHANGE_ROLE --> SAVE[Click Save]
    SAVE --> DONE_B([Task Complete — longer path])
```

**Expected issues:** P1 (search not visible), P2 (role badges unreadable), P6 (duplicate Malik confusion), P13 (no success feedback), P14 (inconsistent screen labels).

---

### T2: Lock Demo Trader Account — Console Interface

**Scenario:** *"Lock the Demo Trader account so it cannot log in."*

```mermaid
flowchart TD
    START([Start]) --> USERS["/console/users"]
    USERS --> SEARCH_T[Search 'Demo Trader']
    SEARCH_T --> FIND_T[Find Demo Trader row - email: demo.trader@blm.trader]
    FIND_T --> CLICK_LOCK[Click 'Lock' button on that row]
    CLICK_LOCK --> CONFIRM_DIALOG{Confirmation dialog shown?}
    CONFIRM_DIALOG --> |Yes| READ_MSG[Read: 'Lock Demo Trader? They will not be able to log in.']
    READ_MSG --> CONFIRM_BTN[Click 'Confirm Lock']
    CONFIRM_BTN --> STATUS_UPDATE[Status badge changes to LOCKED]
    STATUS_UPDATE --> TOAST_T[Toast: 'Account locked']
    TOAST_T --> DONE([Task Complete ✓])
```

**Success criteria:** Demo Trader status badge shows "LOCKED". Task time ≤25 seconds. Errors ≤1.

---

### T3: Find AI Grade and Win Rate — Console Interface

**Scenario:** *"Find the AI Grade and Win Rate for the Demo Trader account."*

```mermaid
flowchart TD
    START([Start]) --> ANALYTICS["/console/analytics"]
    ANALYTICS --> ABOVE_FOLD{AI Grade visible above fold?}
    ABOVE_FOLD --> |Yes| READ_GRADE[Read AI Grade card: 'A']
    READ_GRADE --> READ_WR[Read Win Rate card: '72.2%']
    READ_WR --> DONE([Task Complete ✓])
    ABOVE_FOLD --> |No| SCROLL_A[Scroll down to find metrics]
    SCROLL_A --> READ_GRADE
```

**Success criteria:** Participant correctly states AI Grade = A, Win Rate = 72.2%. Task time ≤20 seconds. No scrolling required from 1080p viewport.

---

### T4: Check System Health — Console Interface

**Scenario:** *"Check whether the system is currently operational."*

```mermaid
flowchart TD
    START([Start]) --> ANY_SCREEN[Any console screen]
    ANY_SCREEN --> SPOT_INDICATOR[Spot health dot in header - green/yellow/red]
    SPOT_INDICATOR --> CLICK_DOT[Click health indicator dot]
    CLICK_DOT --> HEALTH_POPOVER[Health popover opens]
    HEALTH_POPOVER --> READ_STATUS[Read: 'All systems operational' + response time]
    READ_STATUS --> DONE([Task Complete ✓])
```

**Success criteria:** Participant correctly reads system status. Task time ≤10 seconds. No page navigation required.

---

### T5: Remove Duplicate Account — Console Interface (with error prevention)

**Scenario:** *"There are two Demo Trader accounts. Remove the duplicate (the one with zero trades)."*

```mermaid
flowchart TD
    START([Start]) --> USERS["/console/users"]
    USERS --> FILTER[Toggle 'Show duplicates only' filter]
    FILTER --> SEE_BOTH[See both Demo Trader accounts side by side]
    SEE_BOTH --> IDENTIFY[Identify duplicate: demo.trader2@blm.trader, 0 trades]
    IDENTIFY --> MORE[Click '...' More menu on duplicate row]
    MORE --> DELETE_MENU[Click 'Delete' in More menu]
    DELETE_MENU --> CONFIRM{Confirmation dialog shown?}
    CONFIRM --> |Yes| READ_CONSEQUENCES["Read: 'Demo Trader (demo.trader2@blm.trader) will be permanently deleted'"]
    READ_CONSEQUENCES --> CONFIRM_ACTION[Click 'Delete permanently']
    CONFIRM_ACTION --> DELETED[User removed from table]
    DELETED --> UNDO[10-second undo toast shown]
    UNDO --> WAIT{Undo clicked?}
    WAIT --> |Yes| RESTORED[User restored - accidental deletion prevented]
    WAIT --> |No| PERMANENT[Deletion permanent after 10s]
    PERMANENT --> DONE([Task Complete ✓])
    RESTORED --> RECONSIDER[Re-evaluate which is the duplicate]
```

**Success criteria:** Correct duplicate deleted (demo.trader2). Zero accidental deletions of the original Demo Trader account. Undo toast displayed. Task time not strictly bounded (accuracy is the primary metric for T5).

---

### T5: Remove Duplicate Account — Baseline Interface

**Scenario:** Same task on the existing baseline.

```mermaid
flowchart TD
    START([Start]) --> ADMIN_B["/baseline/admin"]
    ADMIN_B --> NO_FILTER[No duplicate filter available]
    NO_FILTER --> SCAN[Manually scan table for two 'Demo Trader' rows]
    SCAN --> CONFUSE_B{Which row is the duplicate?}
    CONFUSE_B --> |Unclear| GUESS[Guess based on row order]
    GUESS --> CLICK_DELETE[Click Delete on selected row]
    CLICK_DELETE --> NO_CONFIRM{Confirmation dialog?}
    NO_CONFIRM --> |No| IMMEDIATE_DELETE[User deleted immediately]
    IMMEDIATE_DELETE --> NO_UNDO[No undo available]
    NO_UNDO --> WRONG{Was this the right one?}
    WRONG --> |No| DATA_LOSS[❌ Accidental deletion — no recovery]
    WRONG --> |Yes| DONE_B([Task Complete — risky path])
```

**Expected issues:** P3 (Edit/Delete adjacent), P4 (no confirmation), P5 (no undo), P6 (duplicate confusion). High risk of accidental data loss.

---

## 4. Navigation Design Rationale

| Design Decision | Problem Addressed | Requirement |
|---|---|---|
| Persistent sidebar with labelled nav items | P1, P9 — reduces navigation time | FR3, FR16 |
| Search bar always visible at top of users table | P1 — no scrolling to find search | FR10 |
| Command palette (`Ctrl+K`) | P9 — power user efficiency | FR16, FR17 |
| Health popover in header (all screens) | P8 — always accessible health status | FR14, FR15 |
| "Show duplicates" filter | P6 — surfaces duplicates explicitly | FR8 |
| Delete in "More (…)" menu | P3 — separates destructive from primary actions | FR6 |
