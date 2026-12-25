# 08. Typography, Duplicate Controls & Layout Fixes

- **Layout Clearance (`index.css`):** Added `padding-bottom: 84px;` to `.appMainContent` so fixed bottom action bars (`GlobalBottomActionBar`) never cover form fields at the bottom of scrollable pages.
- **Duplicate Action Cleanup (`PatientRegistration.tsx`):** Removed the redundant top-header `New Registration` button (create mode already displays the `New Registration` status badge, and locked mode exposes `New Registration` inside `GlobalBottomActionBar`).
- **Standardized `Save & New` Workflow (`PatientRegistration.tsx`):** Extended `handleSubmit(e, saveAndNew)` and placed `Save & New` inside `GlobalBottomActionBar` alongside `Register / Save Patient` and `Clear Form` during create mode.
- **Fresh-Install Doctor Selector (`AppointmentsQueue.tsx`):** Switched Consultant Doctor from fixed `<select>` to `<input list="appt-doctors-list">` + `<datalist>` for clean empty-master usability and readable input sizing.
- **Typography:** Global `Inter` font stack with `overflow-x: hidden`, `min-width: 0` on flex/grid containers, and `EnterpriseWorkflow.module.css` standardized header/card/table scales (`22px` H1, `13px` subtitle, `96px` bottom clearance).
