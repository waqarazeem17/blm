# Implemented navigation and task flows

These diagrams describe the current prototype. The console Content and Forum routes are placeholders. User/account state is shared between `/baseline/*` and `/console/*`; study records are separate and local to the browser.

## Navigation map

```mermaid
flowchart LR
  Landing[Landing page] --> Login[Login / Register]
  Login --> Overview[/console/dashboard]
  Overview --> Users[/console/users]
  Overview --> Analytics[/console/analytics]
  Overview --> Content[/console/content placeholder]
  Overview --> Forum[/console/forum placeholder]
  Overview --> Help[/console/help]
  Users --> Detail[User detail panel]
  Users --> Role[Role dialog]
  Users --> Lock[Lock confirmation]
  Users --> Delete[Delete confirmation]
  Overview --> Palette[Command palette]
  Overview --> Health[System health popover]
  Landing --> Baseline[/baseline/dashboard]
  Baseline --> LegacyUsers[/baseline/admin]
  Baseline --> LegacyAnalytics[/baseline/analytics]
  Study[/study] --> Session[/study/session]
  Study --> Heuristic[/study/heuristic]
  Study --> Results[/study/results]
```

## T1: change the target user's role

```mermaid
flowchart TD
  Start([Start task]) --> Users[Open Users]
  Users --> Search[Search target account]
  Search --> Target{Correct user selected?}
  Target -- no --> Error[Log wrong-account action]
  Error --> Search
  Target -- yes --> Role[Open Change role]
  Role --> Mentor[Choose Mentor and save]
  Mentor --> Check{Store confirms role?}
  Check -- yes --> Done([Task complete])
  Check -- no --> Failed[Log failed success check]
```

## T2: lock an account

```mermaid
flowchart TD
  Start([Start task]) --> Users[Open Users]
  Users --> Search[Search target email]
  Search --> Target{Correct account?}
  Target -- no --> Error[Log wrong-account action]
  Error --> Search
  Target -- yes --> More[Open More actions]
  More --> Lock[Choose Lock account]
  Lock --> Confirm[Review and confirm]
  Confirm --> Check{Store confirms locked?}
  Check -- yes --> Done([Task complete])
  Check -- no --> Failed[Log failed success check]
```

## T3: find analytics metrics

```mermaid
flowchart TD
  Start([Start task]) --> Analytics[Open Analytics]
  Analytics --> Read[Read AI Grade and Win Rate]
  Read --> Answer[Report values to facilitator]
  Answer --> Check{A and 72.2%?}
  Check -- yes --> Done([Task complete])
  Check -- no --> Error[Log incorrect answer]
```

## Task instrumentation

The runner records timestamps, navigation, click labels, assistance, confirmation and Undo events. It counts a study error when a user action targets a different user in T1/T2/T5, a task navigates off its expected page, a completion claim fails the task's store-based check, or a T3/T4 answer fails validation. Facilitators can add manual notes with Alt+E. Automatic route classification covers known expected routes; verify task-specific paths during Phase 9.
