# Lumen

**A spatial C++ IDE built for DSA practice.**

Lumen is a macOS desktop app that lets you write, compile, and run C++ programs inside a free-form infinite canvas. Open multiple files as floating windows, arrange them however you like, stack related files into tabs, and use keyboard shortcuts to snap, tile, or zoom your workspace instantly.

![Lumen v1.1](https://img.shields.io/badge/version-1.1.0-blueviolet) ![Platform](https://img.shields.io/badge/platform-macOS%20(arm64)-lightgrey) ![Electron](https://img.shields.io/badge/electron-29-blue)

---

## Table of Contents

- [Features](#features)
- [Installation](#installation)
- [Getting Started](#getting-started)
- [The Canvas](#the-canvas)
- [File Explorer](#file-explorer)
- [Code Windows](#code-windows)
- [Running Code](#running-code)
- [Window Management](#window-management)
- [Image Panels](#image-panels)
- [Keyboard Shortcuts](#keyboard-shortcuts)
- [Tech Stack](#tech-stack)

---

## Features

- **Infinite canvas** — pan and zoom a spatial workspace; position windows freely
- **Multi-canvas** — create multiple named canvases, each saved as a `.lcanvas` file
- **Compile & run C++** — one-click (or one-shortcut) build and execute with `clang++`/`g++`
- **Live output panel** — streamed stdout/stderr, stdin input, rerun button
- **Smart editor** — auto-close brackets/braces/quotes, smart Enter indentation, skip-over closing chars, pair-delete on Backspace
- **Window stacking** — drag windows on top of each other to merge into a tabbed stack
- **Tiling shortcuts** — snap two windows side-by-side, tile all in a grid, cascade, or zoom-to-fit
- **File explorer** — VS Code-style tree with search, sorting, inline file creation, and trash support
- **Command palette** — fuzzy-search open files and workspace actions
- **Image panels** — paste any image from clipboard into a toggleable side panel on any window
- **Auto-save** — canvas state is saved automatically when the app closes

---

## Installation

### Download (recommended)

Grab the latest `.dmg` from [Releases](../../releases), open it, and drag **Lumen.app** to your Applications folder.

> Requires macOS 12+ (Apple Silicon).

### Build from source

```bash
# Prerequisites: Node.js 18+, npm
git clone https://github.com/your-username/lumen.git
cd lumen
npm install

# Run in development
npm start

# Build a distributable DMG
npm run dist
# → dist/Lumen-1.1.0-arm64.dmg
```

> A C++ compiler is required to compile code. Install Xcode Command Line Tools if you don't have one:
> ```bash
> xcode-select --install
> ```

---

## Getting Started

1. **Open the app.** You start with a blank canvas called *Canvas 1*.
2. **Open a file** — click **Open** in the top bar, or press **Cmd+O**, to load a `.cpp` / `.h` file from disk. It appears as a floating window on the canvas.
3. **Write some code** and press **Cmd+Enter** (or the ▶ button) to compile and run it.
4. **Pan** the canvas by clicking and dragging on the background. **Scroll** (or pinch) to zoom.
5. **Open a folder** using the folder icon in the top bar to populate the file explorer on the left.

---

## The Canvas

Lumen's workspace is an **infinite 2-D canvas**. Each canvas is an independent layout of windows saved to a `.lcanvas` file.

### Multiple Canvases

| Action | How |
|--------|-----|
| Create a new canvas | Click **+** at the top of the file explorer (canvas section) |
| Switch canvas | Click its name tab in the explorer, or click the `.lcanvas` file in the tree |
| Close a canvas tab | Click **×** next to its name — this only closes the tab, it does not delete the file |
| Delete a canvas | Hover over its `.lcanvas` file in the explorer and press **Cmd+Delete** |
| Save canvas | **Cmd+S** saves the current canvas layout to its file |
| Auto-save | The canvas is saved automatically every time you quit the app |

### Navigating the Canvas

| Action | How |
|--------|-----|
| Pan | Click and drag on the canvas background |
| Zoom | Scroll wheel / trackpad pinch |
| Reset zoom | Command Palette → *Reset zoom to 100%* |
| Zoom to fit top 2 windows | **Option+A** |

---

## File Explorer

The explorer lives on the left side and can be **collapsed/expanded** using the **‹‹** button inside the panel itself.

### Opening a Project

Click **Open Folder** in the top bar or the explorer's *Open Folder* button to load a directory. The tree shows source files only (`.cpp`, `.h`, `.py`, `.md`, etc.) and hides noise like `node_modules`, `build`, `.git`, and compiled binaries.

### File Operations

| Action | How |
|--------|-----|
| Open a file | Click its name in the tree |
| Open a canvas | Click its `.lcanvas` entry — switches to that canvas |
| Create a new file | Click **+** in the explorer header, type a name, press **Enter** |
| Delete a file | Hover the file, press **Cmd+Delete** → moves it to macOS Trash |
| Undo delete | Press **Cmd+Z** immediately after — the file is restored from Trash |

### Search & Sort

- Type in the **search box** to filter files by name.
- Use the **sort buttons** (name / modified) to reorder entries.
- `.lcanvas` canvas files always appear **pinned at the bottom** of the tree.

---

## Code Windows

Every file opens as a **floating window** on the canvas. Windows can be freely moved, resized, and arranged.

### Window Header

Each window header contains (left to right):

| Control | Description |
|---------|-------------|
| **File name** | Shows a dot `•` when there are unsaved changes |
| **Image toggle** | Show/hide the pasted image panel (greyed out if no image) |
| **Stack** | Merge this window with the one behind it into a tabbed stack |
| **Save** | Save the file to disk (also **Cmd+S**) |
| **▶ / ■** | Run or stop the program (**Cmd+Enter** / **Cmd+.**) |
| **×** | Close the window |

### Smart Editor

The editor behaves like a proper code editor:

| Trigger | Behaviour |
|---------|-----------|
| `{`, `(`, `[`, `"`, `'` | Auto-inserts the matching closing character |
| Type a closing char that's already there | Cursor skips over it instead of doubling |
| **Backspace** between a matched pair | Deletes both characters |
| **Enter** | Preserves current indentation on the new line |
| **Enter** after `{` | Adds one extra level of indentation |
| **Enter** between `{` and `}` | Splits into three lines with proper indentation |
| **Tab** | Inserts 4 spaces |

---

## Running Code

Lumen compiles with `clang++` (falls back to `g++` or `c++`) using **C++20** with `-Wall`.

### Output Panel

After pressing **Cmd+Enter** or ▶, an output panel slides up at the bottom of the window showing:

- The compile command used
- Build output (warnings, errors)
- Program stdout / stderr (colour-coded)
- Exit code on completion

### Interactive Input

If your program reads from `stdin`, type in the **input box** at the bottom of the output panel and press **Enter** (or click **send ↵**) to pipe text to the running process.

### Controls

| Action | Shortcut / Button |
|--------|-------------------|
| Run | **Cmd+Enter** or ▶ button |
| Stop | **Cmd+.** or ■ button |
| Rerun | **↻ rerun** button in output panel |
| Hide output | **×** button in output panel |

---

## Window Management

### Stacking

Drag one window **on top of another** (onto its title bar area) and click the **stack button** (⊞) in the header. The two windows merge into a single tabbed stack — click tabs to switch, click **×** on a tab to unstack it.

### Tiling Shortcuts

| Shortcut | Action |
|----------|--------|
| **Option+Q** | Snap the **2 most recently focused** windows side-by-side (50/50). Places them to the right of all other open windows and pans the camera to focus on them. |
| **Option+W** | Tile **all** open windows in an even grid |
| **Option+Z** | **Cascade** all windows — fan them out so every title bar is visible |
| **Option+A** | **Zoom to fit** the 2 most recently focused windows in the viewport (no repositioning) |

### Top Bar Actions

| Button | Action |
|--------|--------|
| **Tile** | Same as Option+W — tile all windows in a grid |
| **Close all** | Close all open windows on the current canvas |
| **Open** | Open a file from disk |
| **Open Folder** | Load a directory into the explorer |

---

## Image Panels

You can attach a reference image to any code window:

1. **Click the window** to make it active.
2. **Copy an image** to your clipboard (screenshot, browser image, etc.).
3. Press **Cmd+V** — the image appears in a side panel on the right of the window.
4. Click the **image icon** (🖼) in the window header to **toggle** the panel open or closed.
5. Click the **×** inside the image panel to **remove** the image entirely.

This is useful for keeping a problem statement, diagram, or example next to your code while you work.

---

## Keyboard Shortcuts

### Global

| Shortcut | Action |
|----------|--------|
| **Cmd+K** | Open Command Palette |
| **Cmd+O** | Open file from disk |
| **Cmd+S** | Save active window + current canvas |
| **Cmd+Z** | Undo last file deletion |

### Active Window

| Shortcut | Action |
|----------|--------|
| **Cmd+Enter** | Compile & run |
| **Cmd+.** | Stop running process |

### Canvas / Layout

| Shortcut | Action |
|----------|--------|
| **Option+Q** | Snap top 2 windows side-by-side |
| **Option+W** | Tile all windows in a grid |
| **Option+Z** | Cascade all windows |
| **Option+A** | Zoom to fit top 2 windows |

### Editor

| Shortcut | Action |
|----------|--------|
| **Tab** | Insert 4 spaces |
| **Enter** | Smart indent |
| **Backspace** | Delete matched pair |

### Command Palette

| Key | Action |
|-----|--------|
| **↑ / ↓** | Navigate items |
| **Enter** | Open file / execute action |
| **Escape** | Close palette |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Shell | [Electron 29](https://www.electronjs.org/) |
| UI | [React 18](https://react.dev/) (UMD, no build step) + Babel standalone |
| Compiler | `clang++` / `g++` (system-installed) |
| Packaging | [electron-builder](https://www.electron.build/) → `.dmg` |
| Storage | Plain JSON (`.lcanvas` files) + native filesystem via `fs` |

---

## Project Structure

```
lumen/
├── main.js          # Electron main process — IPC handlers, compiler spawning, file I/O
├── preload.js       # Context bridge — exposes safe APIs to the renderer
├── index.html       # Entire frontend (React components, styles, app logic)
├── package.json     # Dependencies and electron-builder config
└── icon.icns        # macOS app icon
```

---

## License

MIT
