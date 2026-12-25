# Patient Registration UI Specification

## 1. Layout
- **Container:** Full width, dense information layout to minimize scrolling.
- **Sections:** Grouped logically with visual fieldsets or borders.
  - Top Header Bar (Record context: Count, User, Dates).
  - Main Demographics (Name, Age, DOB, Doctor).
  - Communication & Address (Side-by-side or stacked grid).
  - Extended Details (Aadhar, PAN, Employment, etc.).
  - Bottom Action Bar.

## 2. Dimensions & Spacing
- **Density:** Compact padding (e.g., `4px` to `8px`) inside form fields to fit many fields on a single screen without scrolling, mirroring the legacy system's density but with modern breathing room.
- **Inputs:** Standard height (e.g., `32px` or `36px`).

## 3. Typography
- **Font:** Modern sans-serif (e.g., Inter, Roboto).
- **Size:** `14px` for labels, `14px` for input text.
- **Labels:** Right-aligned or consistently left-aligned next to inputs. Mandatory fields clearly marked with a red asterisk `*`.

## 4. Colors
- **Background:** Light gray/off-white (`#f5f5f5` or similar) to reduce eye strain, reminiscent of the legacy beige but modernized.
- **Input Background:** White (`#ffffff`), with a slight border (`#ccc`).
- **Focus State:** Primary hospital color (e.g., Blue `#2563eb`) border and subtle box-shadow.
- **Buttons:**
  - Primary Action (Add/Update): Distinctive color (e.g., Green or Blue).
  - Secondary (Exit, Clear): Neutral gray.
  - Danger (Delete, if any): Red.

## 5. Inputs
- **Text Fields:** Standard borders, clear placeholder logic if empty.
- **Dropdowns (Select):** Used for Age Unit, Sex, Religion, Marital Status, Language.
- **Date Pickers:** Used for DOB, Wedding Date. Needs quick year/month selection.
- **Checkboxes:** Standard styling for Auto SMS, etc.

## 6. Actions & Bottom Bar
- Sticky bottom bar containing primary actions to ensure they are always reachable.

## 7. Keyboard Behavior
- **Enter Key:** Moves focus to the next logical input field (crucial for fast data entry clerks).
- **Tab Key:** Standard tab order from top-left to bottom-right.
