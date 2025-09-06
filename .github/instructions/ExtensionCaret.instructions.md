---
applyTo: "**"
---

Create a Chrome extension that overlays a small circle (“caret dot”) under the current typing cursor inside input fields, textareas, and contenteditable elements.

The circle should update its position as the user types, clicks, or moves the caret.

## Caret Detection

- **Contenteditable elements**  
  Use the **Selection/Range API**:

  - `document.getSelection()` to get the active selection.
  - `Range.collapse(true)` and `Range.getClientRects()` to locate the caret position.

- **Input and Textarea elements**  
  Use the **mirror-div technique**:
  - Copy key computed styles (font, line height, padding, width, etc.) from the input into a hidden off-screen `<div>`.
  - Insert text up to `selectionStart`, then add a zero-width space marker.
  - Use `getBoundingClientRect()` on the marker to get the caret’s screen coordinates.

---

## Circle Rendering

- Create a `div` in a **shadow DOM overlay** so that page CSS cannot affect it.
- Style the circle, for example:
  ```css
  position: fixed;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  border: 2px solid rgba(0, 0, 0, 0.6);
  background: rgba(255, 255, 255, 0.9);
  pointer-events: none;
  ```
