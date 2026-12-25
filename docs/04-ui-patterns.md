# UI Patterns

Common UI patterns found across the legacy application:

## 1. Top Navigation Bar
- A standard menu bar at the top of the window with categories: `Master`, `OPD`, `Indoor`, `Diagnostics Report`, `Clinical`, `Certificate`, `Report`, `Stock`, `Window`, `Utility`, `Exit`.

## 2. Patient Information Header
- **Pattern:** The top section of most transactional screens (like Billing, Room Charges, Operation Entry) displays the current patient's name, ID/Indoor No, and sometimes Company/Take Rate.
- **Example:** `Operation Entry.jpg`, `Room Charges.jpg`.

## 3. Data Entry Grids (Tables)
- **Pattern:** Almost all transactional screens use a tabular grid layout to show list data (like added charges, previous deposits, ordered investigations).
- **Behavior:** These grids usually have a row selection indicator (a small black triangle on the left margin).
- **Example:** `Deposite Entry.jpg`, `Room Charges.jpg`.

## 4. Action Button Footers
- **Pattern:** Standard buttons at the bottom of forms.
- **Common Buttons:** `Save`, `Update`, `Delete`, `Cancel`, `Print`, `Exit`.
- **Example:** `Indoor Register.jpg` has a prominent button bar at the bottom.

## 5. Popup Dialogs
- **Pattern:** Secondary actions or list selections appear as modal popups over the main window.
- **Example:** `Investigation To Ordered.jpg` is a popup overlaid on a list of patients.

## 6. Search / Filter Controls
- **Pattern:** Fields to filter lists (e.g., date ranges, prefixes). Often seen with a "Refresh" or "View" button.

## 7. Status Color Coding
- **Pattern:** Seen in `Room Status.jpg` and `IPD Summary Charge.jpg`. Different statuses (Occupied, Unoccupied, Booked) have specific colors and shortcuts (e.g., F2, F3).
- **Colors:** Green, Yellow, White are used to denote billing status or room occupancy.
