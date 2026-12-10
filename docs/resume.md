# Resume

How the resume PDF is exposed in the app, and how to hide or show that access. Read this before changing resume visibility.

- Status: Disabled
- Last updated: 2026-12-11

## 1. Access surfaces

All user-facing ways to view or download `Ross-Tungol-Resume.pdf` (`src/data/constants/index.ts` -> `resume.filePath`).

| Surface                        | File                                                                                          | Behavior                                                                                                                                                                                                                                                                                                                                                   |
| ------------------------------ | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| About sidebar link             | `src/components/about/SidebarCard.tsx`                                                        | "Resume" link (`href={resume.filePath}`, new tab). On non-mobile (`useIsMobile()` is `false`), click is intercepted and opens the `resume` window instead (`event.preventDefault()` + `openWindow('resume')`). On mobile, the link opens the PDF in a new tab.                                                                                             |
| Terminal `cv` command          | `src/features/desktop/components/windows/Terminal.tsx`                                        | `parseTerminalCommand` classifies `cv` (`src/features/desktop/utils/parseTerminalCommand.ts`); the `cv` case calls `downloadResume()` and echoes the prompt. The command is listed in terminal help content (`src/features/desktop/data/constants/terminal.tsx`, `help` -> `cv`).                                                                          |
| Desktop icon                   | `src/features/desktop/data/constants/desktopItems.ts` (`id: 'resume-icon'`, `type: 'resume'`) | Rendered by `src/features/desktop/components/ui/IconList.tsx` on the desktop (`src/features/desktop/components/layout/DesktopScreen.tsx` passes `locations.desktop.children`). Click resolves via `resolveItemAction` to `openWindow('resume')`.                                                                                                           |
| Finder "Desktop" location icon | Same `desktopItems` entry                                                                     | Finder shows the active location's children (`src/features/desktop/components/windows/Finder.tsx` -> `IconList location="finder"`). The Desktop location (`src/features/desktop/data/constants/locations.ts`) uses `desktopItems` as `children`, so the same icon appears when Desktop is selected in `src/features/desktop/components/ui/FinderMenu.tsx`. |

## 2. Components, files, and functions

| Kind          | Path                                                            | Role                                                                                                                                             |
| ------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Data          | `src/data/constants/index.ts`                                   | `resume` (`filePath`, `fileName`, `enabled`) — single source for the PDF path/name and visibility toggle.                                        |
| Data          | `src/features/desktop/data/constants/desktopItems.ts`           | Desktop/Finder icon item for the resume (`type: 'resume'`).                                                                                      |
| Data          | `src/features/desktop/data/constants/index.ts`                  | `windowIcons.resume` label/icon metadata.                                                                                                        |
| Data          | `src/features/desktop/data/constants/terminal.tsx`              | `help` output includes the `cv` command description.                                                                                             |
| Type          | `src/features/desktop/data/types.ts`                            | `WindowKey` includes `'resume'`; `DesktopItem.type` includes `'resume'`.                                                                         |
| Store         | `src/features/desktop/stores/window.ts`                         | `WINDOW_CONFIG.resume` window state; `openWindow/closeWindow/focusWindow` handle the `resume` key like any window.                               |
| Resolver      | `src/features/desktop/utils/resolveItemAction.ts`               | Maps a `type: 'resume'` item to `{ kind: 'openWindow', key: 'resume' }`.                                                                         |
| Parser        | `src/features/desktop/utils/parseTerminalCommand.ts`            | Recognizes `cv` as `TerminalCommand`.                                                                                                            |
| Utility       | `src/utils/downloadResume.ts`                                   | `downloadResume()` creates a temporary `<a download>` and clicks it using `resume.filePath/fileName`.                                            |
| UI (window)   | `src/features/desktop/components/windows/Resume.tsx`            | PDF viewer window (react-pdf `Document`/`Page`, worker from `pdfjs-dist`); "Open in new tab" link; wrapped by `WindowWrapper(Resume, 'resume')`. |
| UI (screen)   | `src/features/desktop/components/layout/DesktopScreen.tsx`      | Lazy-loads `ResumeWindow` and mounts it when `windows.resume.isOpen` is true.                                                                    |
| UI (link)     | `src/components/about/SidebarCard.tsx`                          | About sidebar resume link / window trigger.                                                                                                      |
| UI (terminal) | `src/features/desktop/components/windows/Terminal.tsx`          | Handles `cv` input and calls `downloadResume()`.                                                                                                 |
| UI (icons)    | `src/features/desktop/components/ui/IconList.tsx`               | Renders desktop/finder items and dispatches actions from `resolveItemAction`.                                                                    |
| UI (wrapper)  | `src/features/desktop/components/wrapper/WindowWrapper.tsx`     | Positions the resume window with initial `y: '0'` (special-cased by `windowKey`).                                                                |
| Test          | `src/features/desktop/utils/tests/parseTerminalCommand.test.ts` | Asserts `cv` is recognized.                                                                                                                      |
| Test          | `src/features/desktop/utils/tests/resolveItemAction.test.ts`    | Asserts `resume` resolves to `openWindow('resume')`.                                                                                             |
| Asset         | `public/Ross-Tungol-Resume.pdf` (served as `resume.filePath`)   | The PDF file.                                                                                                                                    |

## 3. Wiring

```mermaid
flowchart TD
    D["desktopItems: resume-icon (type resume)"] --> L["locations.desktop.children"]
    L --> DS["DesktopScreen -> IconList (desktop)"]
    L --> FW["FinderWindow -> IconList (finder, active Desktop location)"]
    DS --> IL["IconList.openItem()"]
    FW --> IL
    IL --> RA["resolveItemAction()"]
    RA -->|"openWindow('resume')"| WS["useWindowStore.openWindow('resume')"]
    WS --> RW["DesktopScreen mounts ResumeWindow (lazy)"]
    RW --> R["Resume.tsx (react-pdf Document/Page)"]
    R --> P["resume.filePath / public PDF"]

    SB["SidebarCard Resume link"] -->|"mobile: href new tab"| P
    SB -->|"desktop click: preventDefault + openWindow('resume')"| WS

    T["Terminal input 'cv'"] --> PT["parseTerminalCommand() -> 'cv'"]
    PT --> DR["downloadResume()"]
    DR --> P
    H["terminal.tsx help text"] -.->|"documents cv"| T
```

## 4. Visibility status (show/hide access)

- **Status: Disabled.** Access surfaces in section 1 are hidden (gated on `resume.enabled` in `src/data/constants/index.ts`).
- **Toggle:** set `resume.enabled` in `src/data/constants/index.ts` (`true` = show, `false` = hide), then update the Status line above.
- **Disabled means:** hide the access surfaces only. Keep the resume window, store entry, types, resolver case, parser command, download utility, constants, tests, and PDF asset intact. Do not delete resume code while disabled.
- **Why keep intact:** disabled is a temporary visibility toggle. Removing code would create churn and risks breaking the window/type wiring; unused-but-intact resume modules are expected when status is Disabled.

**Constraint:** `Resume.tsx`, `downloadResume.ts`, `resume` constants, window-store `resume` config, `WindowKey`/type entries, `windowIcons.resume`, `DesktopScreen` resume mount, and `WindowWrapper` resume positioning remain unchanged in both states.
