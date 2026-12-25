# 09. Fixed Bottom Action Bar Implementation

Reusable [GlobalBottomActionBar.tsx](file:///C:/Users/kanth/Desktop/Project_1/frontend/src/components/common/GlobalBottomActionBar/GlobalBottomActionBar.tsx) and [GlobalBottomActionBar.module.css](file:///C:/Users/kanth/Desktop/Project_1/frontend/src/components/common/GlobalBottomActionBar/GlobalBottomActionBar.module.css):
- Anchored via `position: fixed; bottom: 0; left: var(--sidebar-actual-width, 270px); right: 0; z-index: 100;` so it automatically tracks sidebar expand/collapse transitions and collapses to `left: 0` at `<= 1024px`.
- Keyboard shortcuts: `Ctrl+S` / `Cmd+S` (Save), `Ctrl+P` / `Cmd+P` (Print), `Esc` (Cancel).
- Supports dirty state indicator (`Unsaved Changes`), loading states (`isSaving`, `isPrinting`, `isDeleting`), and `extraActions` (`Save & New`, `Bill`, `Sticker`, `Reporting History`, `Past Timeline`, `New Registration` in `PatientRegistration.tsx`).
- Paired with `.appMainContent { padding-bottom: 84px; }` in [index.css](file:///C:/Users/kanth/Desktop/Project_1/frontend/src/index.css) so content is never obscured while scrolling.
