# Lumen — Usage Guide

A complete walkthrough of everything you can do in Lumen, from first launch to advanced workspace tricks.

---

## Contents

1. [First Launch](#1-first-launch)
2. [The Canvas](#2-the-canvas)
3. [Opening Files and Folders](#3-opening-files-and-folders)
4. [Writing Code](#4-writing-code)
5. [Compiling and Running](#5-compiling-and-running)
6. [Managing Windows](#6-managing-windows)
7. [Stacking Windows](#7-stacking-windows)
8. [Tiling and Layout Shortcuts](#8-tiling-and-layout-shortcuts)
9. [The File Explorer](#9-the-file-explorer)
10. [Canvas Files](#10-canvas-files)
11. [Image Panels](#11-image-panels)
12. [The Command Palette](#12-the-command-palette)
13. [Saving and Auto-save](#13-saving-and-auto-save)
14. [Deleting and Restoring Files](#14-deleting-and-restoring-files)
15. [Keyboard Shortcut Reference](#15-keyboard-shortcut-reference)

---

## 1. First Launch

When you open Lumen you'll see:

- A **top bar** running across the top with the Lumen logo, action buttons, and the name of the open project folder (if any).
- A **file explorer** panel on the left.
- A large dark **canvas** taking up the rest of the screen — this is your workspace.

You start with one canvas called *Canvas 1*. Nothing is open yet.

---

## 2. The Canvas

The canvas is an infinite 2-D space. You can place as many windows on it as you like, anywhere you like.

### Navigating

| Action | How to do it |
|--------|-------------|
| **Pan** | Click and drag on any empty area of the canvas |
| **Zoom in / out** | Scroll wheel or trackpad pinch gesture |
| **Zoom to fit top 2 windows** | Press **Option+A** |

The zoom level affects all windows at once. Windows stay in their absolute positions — zooming just changes how much of the canvas you can see.

### Panning tip

If you've lost a window (scrolled it off screen), use **Option+W** to tile all windows back into view, or **Option+A** to zoom the camera to your most recently focused windows.

---

## 3. Opening Files and Folders

### Opening a single file

- Click **Open** in the top bar, or press **Cmd+O**.
- A file picker appears. Select any `.cpp`, `.h`, `.hpp`, or other source file.
- The file opens as a **floating window** on the canvas.

### Opening a project folder

- Click the **folder icon** in the top bar, or click **Open Folder** inside the file explorer.
- The explorer populates with your project's source tree.
- From there, click any file to open it on the canvas.

You can have files from multiple folders open at the same time.

---

## 4. Writing Code

Each file opens in a code window with a built-in editor. The editor includes several quality-of-life behaviours that work the same way as a full IDE.

### Auto-closing pairs

Whenever you type an opening character, the matching closer is inserted automatically and the cursor is placed between them:

| You type | Result | Cursor lands |
|----------|--------|--------------|
| `{` | `{}` | between the braces |
| `(` | `()` | between the parens |
| `[` | `[]` | between the brackets |
| `"` | `""` | between the quotes |
| `'` | `''` | between the quotes |

### Wrapping a selection

If you have text selected and type any of the above opening characters, the selection is **wrapped** rather than replaced:

- Select `condition` → type `(` → result: `(condition)`

### Skipping over closing characters

If the cursor is right before a closing character that was already auto-inserted, typing that same character **moves the cursor past it** instead of inserting a duplicate.

- Cursor is here: `foo(|)` → type `)` → cursor moves to `foo()|`

### Smart Backspace

If the cursor sits between a matched pair with nothing inside, pressing **Backspace** deletes **both** characters.

- `foo(|)` → Backspace → `foo|`

### Smart Enter

Pressing **Enter** preserves the current line's indentation on the new line.

| Situation | Result |
|-----------|--------|
| Normal line | New line starts at the same indent level |
| Line ends with `{` | New line gets one extra indent level (4 spaces) |
| Cursor between `{` and `}` | Creates three lines: current, indented inner line, closing `}` at original indent |

### Tab

**Tab** always inserts **4 spaces** (no tab characters).

---

## 5. Compiling and Running

### Running your program

With a C++ window active:

- Press **Cmd+Enter**, or click the **▶** button in the window header.
- Lumen writes the file to a temp directory, compiles it with `clang++ -std=c++20 -Wall`, and runs the resulting binary.
- An **output panel** slides up at the bottom of the window.

### Reading the output

The output panel shows everything in sequence:

1. The compile command (grey)
2. Any warnings or errors from the compiler (amber/red)
3. `✓ Build succeeded` if compilation passed
4. Your program's stdout and stderr as it runs
5. `─ exited 0 ─` (green) or `─ exited 1 ─` (red) when the process ends

### Sending input to your program

If your program calls `cin` or reads from stdin:

1. Click the **input box** at the bottom of the output panel (it says *type input, Enter to send…*).
2. Type your input and press **Enter** or click **send ↵**.
3. The text is piped directly to the running process.

### Stopping a program

- Press **Cmd+.** or click the **■** button in the window header.
- The process receives `SIGTERM` and the output panel shows the exit code.

### Rerunning

- Click the **↻ rerun** button inside the output panel to compile and run again without closing the panel.

### Closing the output panel

- Click the **×** button inside the output panel. The program (if still running) keeps running — this just hides the output view.

---

## 6. Managing Windows

### Moving a window

Click and drag the **title bar** (the header area at the top of the window).

### Resizing a window

Drag the **resize handle** at the bottom-right corner of the window.

### Closing a window

Click the **×** button on the far left of the title bar. If the file has unsaved changes (shown by a `•` dot next to the filename), the changes are discarded — save first with **Cmd+S** if needed.

### Saving a file

- Press **Cmd+S** while a window is focused, or click the **save icon** in the window header.
- If the file has never been saved to disk (e.g. opened from a temp location), a Save dialog appears.
- An unsaved file shows a `•` dot next to its name. The dot disappears after saving.

### Bringing a window to the front

Click anywhere on a window to bring it to the top of the z-order.

---

## 7. Stacking Windows

Stacking lets you merge two windows into a single tabbed unit — useful for keeping a header and its implementation together, or a problem and your solution.

### How to stack

1. Position two windows close together (overlapping or near each other).
2. Click the **⊞ stack button** in the header of the window you want to add to a stack.
3. Lumen merges it with the window directly behind it into a **tabbed stack**.
4. Click the tabs along the bottom of the stack header to switch between files.

### Unstacking

- Click the **×** on a tab inside the stack to remove that window from the stack. It becomes a free-standing window again.

### Stacks and tiling

The tiling shortcuts treat an entire stack as **one unit**. When you tile or cascade, stacks move as a whole and are not split apart.

---

## 8. Tiling and Layout Shortcuts

These shortcuts rearrange your windows automatically so you don't have to drag them around manually.

### Option+Q — Side-by-side snap

Snaps your **2 most recently focused** windows side by side at 50/50 width. The pair is placed to the **right** of all other open windows so nothing gets hidden, and the camera pans to centre on the two snapped windows.

Use this when you want to focus on two specific files (e.g. problem statement + solution) without disturbing the rest of your workspace.

### Option+W — Grid tile

Tiles **all** open windows into an evenly spaced grid that fills the viewport. Good for getting a bird's-eye view of everything.

### Option+Z — Cascade

Fans all windows out diagonally so that every title bar is visible and clickable. Good for quickly finding and switching to a specific window when you have many open.

### Option+A — Zoom to fit

**Does not move any windows.** Instead, it adjusts the camera zoom and pan so that the **2 most recently focused** windows fill the viewport comfortably. Use this to quickly re-focus on what you were last working on after panning away.

---

## 9. The File Explorer

The explorer is the panel on the left side of the screen.

### Collapsing the explorer

Click the **‹‹ button** inside the explorer header to collapse it and reclaim horizontal space. Click the same button (now showing **››**) to expand it again.

### Tree behaviour

- The tree shows only recognised source file types. Compiled binaries, `.DS_Store`, `node_modules`, `build` directories, etc. are automatically hidden.
- Folders are listed before files and can be expanded/collapsed by clicking them.
- The tree goes up to **4 levels deep** and shows up to 10 subdirectories and 20 files per directory.

### Searching

Type in the **search box** near the top of the explorer to filter files by name. Click the **×** to clear the search.

### Sorting

Use the sort buttons below the search box to order files by **name** or **last modified** date. Click the same button again to reverse the order.

### Creating a new file

1. Click the **+** button in the explorer header.
2. An inline input appears at the top of the file list — type your filename (e.g. `solution.cpp`) and press **Enter**.
3. Press **Escape** or click away to cancel.
4. The new file is created on disk and immediately opened on the canvas.

---

## 10. Canvas Files

A **canvas** is a saved layout — the positions, sizes, and contents of all your windows, plus the pan and zoom state. Canvases are saved as `.lcanvas` files alongside your source code.

### Creating a canvas

Click the **+** button in the **Canvases** section at the top of the file explorer. A new canvas is created and becomes the active one.

### Switching canvases

- Click a canvas name in the explorer's canvas section to switch to it.
- Or click a `.lcanvas` file in the file tree — it opens or switches to that canvas.

### Naming canvases

Double-click a canvas name tab to rename it (the name is saved into the `.lcanvas` file).

### Closing a canvas tab

Click the **×** next to a canvas name. This **only closes the tab** in the current session — the `.lcanvas` file is not deleted. You can reopen it by clicking the file in the explorer tree.

### Deleting a canvas

Hover over the `.lcanvas` file in the explorer tree and press **Cmd+Delete**. The file moves to the macOS Trash (recoverable with **Cmd+Z**).

### Saving a canvas

- **Cmd+S** saves both the active code file *and* the current canvas layout.
- The canvas is also saved **automatically** whenever you quit the app.

### What gets saved in a canvas

- All open windows (file paths, positions, sizes, z-order)
- Which window is active
- Pan position and zoom level
- Image panel state

---

## 11. Image Panels

Every code window can hold a reference image in a side panel. This is handy for keeping a problem diagram, sample input/output screenshot, or any visual reference next to your code.

### Attaching an image

1. Click the code window you want to add an image to (make it active).
2. Copy any image to your clipboard — a screenshot (**Cmd+Shift+4**), an image from a browser, etc.
3. Press **Cmd+V**.
4. The image appears in a panel to the **right** of the editor inside that window.

### Toggling the panel

- Click the **image icon** (🖼) in the window header to show or hide the image panel without removing the image.
- The icon is highlighted when an image is attached; greyed out when the window has no image yet.

### Removing the image

- Click the **×** button inside the image panel. The image is discarded.

### Notes

- The image is stored in memory for the current session. It is **not** saved to disk.
- Each window holds its own independent image.
- The image panel does not affect compilation or saving.

---

## 12. The Command Palette

The command palette gives you quick keyboard access to files and actions without reaching for the mouse.

### Opening it

Press **Cmd+K** (or click the search bar area in the top bar).

### Using it

- Start typing to fuzzy-filter the list.
- Use **↑** / **↓** arrow keys to move the selection.
- Press **Enter** to open the selected file or execute the selected action.
- Press **Escape** to close without doing anything.

### What it can do

| Item type | Example |
|-----------|---------|
| **Files** | Any file in your open folder — opens it on the canvas |
| **Tile windows** | Runs the grid tile layout |
| **Close all windows** | Closes every open window on the canvas |
| **Reset zoom to 100%** | Snaps zoom back to 1× |

---

## 13. Saving and Auto-save

### Saving a file

- **Cmd+S** — saves the currently focused code window to disk.
- The **save icon** in the window header does the same.
- If the file hasn't been saved before (no path yet), a **Save As** dialog appears.
- An unsaved file shows a `•` dot next to its name in the header.

### Saving the canvas layout

- **Cmd+S** also saves the current canvas layout at the same time.
- You can save the canvas without a focused code window — the layout (window positions, pan, zoom) is always written.

### Auto-save on quit

When you close the app (Cmd+Q or the red traffic light), Lumen automatically saves the current canvas layout before exiting. You will never lose your window arrangement.

> **Note:** Auto-save writes the *layout*, not unsaved code changes. Save your code files with **Cmd+S** before quitting if you have edits.

---

## 14. Deleting and Restoring Files

### Deleting a file

1. Hover over the file in the explorer.
2. Press **Cmd+Delete**.
3. The file moves to the **macOS Trash** (it is not permanently deleted).

This works for any file in the tree, including `.lcanvas` canvas files.

### Restoring a deleted file

- Press **Cmd+Z** immediately after deleting to restore the file from Trash back to its original location.
- The undo stack is per-session — it only covers deletions made since the app was last opened.

---

## 15. Keyboard Shortcut Reference

### Navigation & Workspace

| Shortcut | Action |
|----------|--------|
| **Cmd+K** | Open / close Command Palette |
| **Cmd+O** | Open a file from disk |
| **Cmd+S** | Save active file + canvas |
| **Cmd+Z** | Restore last deleted file |
| **Option+Q** | Snap top 2 windows side-by-side |
| **Option+W** | Tile all windows in a grid |
| **Option+Z** | Cascade all windows |
| **Option+A** | Zoom camera to fit top 2 windows |

### Active Window

| Shortcut | Action |
|----------|--------|
| **Cmd+Enter** | Compile and run |
| **Cmd+.** | Stop running process |

### Editor

| Shortcut | Action |
|----------|--------|
| **Tab** | Insert 4 spaces |
| **Enter** | Smart indented new line |
| **Backspace** | Delete matched bracket pair |
| `{` `(` `[` `"` `'` | Auto-insert closing character |
| Typing a closer | Skip over existing closing character |

### Command Palette

| Key | Action |
|-----|--------|
| **↑ / ↓** | Move selection |
| **Enter** | Confirm selection |
| **Escape** | Close palette |

### File Explorer

| Shortcut | Action |
|----------|--------|
| **Cmd+Delete** | Move hovered file to Trash |
| **Cmd+Z** | Restore last trashed file |
