# OpenEmuLingo

OpenEmuLingo is a Free and Open Source alternative to Emulingo: a browser page that plays Game Boy
Advance, Nintendo 64 and PlayStation (PS1) games and translates what's on screen with a **local** vision
model, so you can play games in other languages and learn them while you do.

Press **Space** and the current frame is sent to a vision model running on your own machine
(Gemma 4 E4B through Ollama by default). You get the original text and its translation side by side.
No accounts, no subscriptions, no cloud required.

> **About this fork.** This is a modified copy of [darkxex/OpenEmuLingo](https://github.com/darkxex/OpenEmuLingo).
> Changes, all made on 2026-12-27:
> - the built-in GBA-only emulator (gbajs) was replaced with
>   [EmulatorJS](https://github.com/EmulatorJS/EmulatorJS), so that more consoles can be supported;
> - a console menu was added, with Nintendo 64 and PlayStation (PS1) next to Game Boy Advance, an optional
>   PS1 BIOS file that you supply, zipped games, and game controllers.
>
> EmulatorJS is not stored in this repository: `node setup.js` downloads it to your computer. No games and
> no BIOS files are included or downloaded.

## Features

- Game Boy Advance, Nintendo 64 and PlayStation (PS1) games in the browser, with sound
  ([EmulatorJS](https://github.com/EmulatorJS/EmulatorJS) with the mGBA, Mupen64Plus-Next and PCSX-ReARMed cores)
- Keyboard or game controller (Xbox, PlayStation and similar); the keys for the current console are shown under the game
- Manual, on-demand screen translation; the original text can be read aloud
- Translation history with a pager; delete one dialog or all of them with **Delete all**
- Learning mode: click a word for its meaning, reading, example sentences and notes
- Vocabulary list with export to Anki
- Manual save states, save file import/export, `Ctrl+S` / `Ctrl+L`
- Game speed 1× or 2×, hold `Alt` for 2× turbo
- Light/dark themes, adjustable text size, English and Spanish interface
- A help dialog explains how to start Ollama, download the model or run the server when something can't be reached
- Responsive layout for small screens (icon buttons) and on-screen touch controls for Game Boy Advance games (D-pad with diagonals, A/B, L/R, Start/Select, 2× turbo). They show up automatically on touch devices and can be toggled in the menu

## Screenshots

The screenshots were made with the original project, before the changes listed above. They use [Skyland](https://github.com/evanbowman/skyland) by evanbowman, an open source
(MPL-2.0) homebrew GBA game, translated from English to Spanish.

**Translate the screen** (press `Space`): original text, word-by-word glosses, translation and a language note.

![Translating a dialog](docs/translate.png)

**Learning mode**: click any word for its meaning, other senses and example sentences.

![Word details](docs/word-detail.png)

**Menu**: sound, learning mode, speed, theme, text size, save states and files.

![Menu](docs/menu.png)

## Requirements

- [Node.js](https://nodejs.org) 18 or newer (no `npm install` needed, there are no dependencies)
- An internet connection the first time, so `node setup.js` can download EmulatorJS (about 15 MB)
- [Ollama](https://ollama.com)
- About 10 GB of free RAM/VRAM for the default model (`gemma4:e4b`)
- A modern browser (Chrome, Edge or Firefox)
- A game file that you legally own (see [Consoles and game files](#consoles-and-game-files)). Games are
  **not** included. If you don't have one, try a free homebrew GBA game such as
  [Skyland](https://github.com/evanbowman/skyland) or browse [gbadev-org/games](https://github.com/gbadev-org/games).

## 1. Install Ollama

**Windows**: download the installer from <https://ollama.com/download> and run it.
Or with winget:

```powershell
winget install Ollama.Ollama
```

**macOS**: download from <https://ollama.com/download>, or `brew install ollama`.

**Linux**:

```bash
curl -fsSL https://ollama.com/install.sh | sh
```

Check that it works:

```bash
ollama --version
```

Ollama runs a local server at `http://localhost:11434`. On Windows and macOS the app starts it
automatically. On Linux, or if it isn't running, start it with:

```bash
ollama serve
```

## 2. Download the vision model

```bash
ollama pull gemma4:e4b
```

This downloads a few GB the first time. If you are short on memory, use the smaller model
(see [Configuration](#configuration)):

```bash
ollama pull gemma4:e2b
```

## 3. Get the project

```bash
git clone https://github.com/darkxex/OpenEmuLingo.git
cd OpenEmuLingo
```

## 4. Download the emulator (once)

```bash
node setup.js
```

This downloads EmulatorJS 4.2.3 and one "core" (the part that emulates a console) for each console in the
list from the npm registry into `public/ejs/`, after checking each download against a known fingerprint.
After that the emulator works offline and the page does not contact any other website.

Run it again after updating to a version that adds a console: each console needs its own files.

## 5. Run it

```bash
node server.js
```

Open <http://localhost:3000>.

1. Click **Load game** (or the empty screen) and pick your game file. The console is chosen from the file's
   ending (`.gba`, `.z64`, `.chd` ...).
2. Play. When text appears on screen, press **Space** (or the **Translate** button).
3. The first translation is slower because Ollama has to load the model; the next ones are faster.

To use another port: `PORT=8080 node server.js` (PowerShell: `$env:PORT=8080; node server.js`).

## Consoles and game files

| Console | Game files | Notes |
| --- | --- | --- |
| Game Boy Advance | `.gba` | |
| Nintendo 64 | `.z64` `.n64` `.v64` | Needs a reasonably recent computer. Some games have glitches or run slowly in a browser: see [Troubleshooting](#troubleshooting). |
| PlayStation (PS1) | `.chd` `.pbp` `.iso` `.img` `.bin` | One disc at a time. See the PS1 notes below. |

- **Zipped games** (`.zip`) work for every console: the console is found from the file inside the zip.
- For a file whose ending is not in the table, choose the console yourself first: **Menu → Console**.
- The list of consoles is the file `public/consoles.js`. The keyboard layout of each console is in there too.

**PlayStation notes**

- **BIOS (optional).** The BIOS is the console's own start-up program. Without one, a built-in substitute is
  used: many games run with it, some do not. To use your own, copy the BIOS from your own console, then choose
  **Menu → Console → PS1** and **PS1 BIOS → Choose file**. It must be a 512 KB file. It is kept in this
  browser only and used from the next time a PS1 game starts; the status line then says "your BIOS".
  BIOS files are **not** included and this project does not download them.
- **`.bin` + `.cue` games**: load the `.bin` file, not the `.cue`. A disc that is split into several `.bin`
  files (the extra ones are its music) needs all of them: put them and the `.cue` into one `.zip`, or convert
  the disc to a single `.chd` file.
- The whole disc is read into memory, so a 700 MB game needs about 2 GB of free RAM while it loads.
- Games on more than one disc: each disc is loaded as its own game. Changing discs in the middle of a game is
  not supported yet.
- The controller is the original digital pad: the analog sticks do nothing in PS1 games for now.

## Alternative: host the page on GitHub Pages

> Not available in this fork yet: the page now needs the EmulatorJS files that `node setup.js` downloads, and
> the Pages workflow does not include them. The section below describes the original project.

The emulator, save states and UI are static files, so they can be hosted on GitHub Pages. The AI
part still runs on **your** machine: the hosted page calls a local `node server.js`, which talks to
your local Ollama.

1. Start Ollama and the server on your computer (steps 1–4 above). You don't need to open
   `localhost:3000` yourself.
2. Open the hosted page: <https://darkxex.github.io/OpenEmuLingo/>
3. Load a ROM and translate as usual. The page sends requests to `http://localhost:3000`.

Notes:

- Pages can only serve static files, so without `node server.js` running locally the page loads and
  plays games but can't translate (it shows "Can't reach the translation server").
- The server accepts requests only from `localhost` and from `https://darkxex.github.io`. To allow
  another origin (for example your own fork): `ALLOWED_ORIGINS=https://you.github.io node server.js`.
- To point the page at a different server or port, open it once with `?api=`, for example
  `...?api=http://localhost:8080`. It is remembered in your browser; `?api=` (empty) resets it.
- Browsers: Chrome and Edge may ask for permission to access devices on your local network, so
  click Allow. Firefox works. Safari blocks `https` pages from calling `http://localhost`, so use
  the local page there.
- To publish your own copy: fork the repo, then in **Settings → Pages** set **Source** to
  **GitHub Actions**. The workflow in `.github/workflows/pages.yml` deploys the `public/` folder on
  every push to `main`.

## Use it from your phone

The AI runs on your computer, so the phone talks to the server on your PC over your local network:

1. On your computer, start Ollama and `node server.js` (steps 1–5 above).
2. Connect the phone to the **same Wi-Fi** network.
3. Find your computer's local IP address (`ipconfig` on Windows, `ifconfig` or `ip a` on macOS/Linux),
   for example `192.168.1.20`.
4. On the phone, open `http://192.168.1.20:3000`.
5. Load a `.gba` ROM from the phone and play with the on-screen controls. Tap **Translate** to translate.
   (The on-screen controls only cover Game Boy Advance games for now.)

Notes:

- If Windows asks about the firewall the first time Node starts, allow it on **private** networks.
- Use the `http://` address from step 4, not the GitHub Pages one: an `https` page can't call an `http://`
  server on your network, so the hosted page can play games on a phone but can't translate.
- The server has no password. Only use this on a network you trust, and stop it when you're done.

## Controls

The keys for the console you are playing are always shown under the game (Menu → **Keys** hides them).

| Key | Game Boy Advance | Nintendo 64 | PlayStation |
| --- | --- | --- | --- |
| Arrow keys | D-pad | Stick (always a full tilt) | D-pad |
| `Z` | A | A | ○ |
| `X` | B | B | ✕ |
| `A` | L | L | □ |
| `S` | R | R | △ |
| `C` | | Z | |
| `Enter` | Start | Start | Start |
| `Backspace` | Select | | Select |
| `I` `K` `J` `L` | | C up / down / left / right | |
| `T` `G` `F` `H` | | D-pad up / down / left / right | |
| `Q` `W` | | | L1 / R1 |
| `E` `R` | | | L2 / R2 |

These work on every console:

| Key | What it does |
| --- | --- |
| `Alt` (hold) | 2× speed |
| `Space` | Translate |
| `Ctrl+S` / `Ctrl+L` | Save / load state |
| `Esc` | Close menu or help dialog |

**Game controller.** Plug in an Xbox, PlayStation or similar controller and press any button on it: it works
at once, there is nothing to set up. Buttons are matched by where they sit on the controller:

| Controller (PlayStation / Xbox names) | Game Boy Advance | Nintendo 64 | PlayStation |
| --- | --- | --- | --- |
| ✕ / A (bottom) | B | A | ✕ |
| ○ / B (right) | A | | ○ |
| □ / X (left) | | B | □ |
| △ / Y (top) | | | △ |
| L1, R1 | L, R | L, R | L1, R1 |
| L2, R2 | | Z (on L2) | L2, R2 |
| D-pad | D-pad | D-pad | D-pad |
| Left stick | | Stick | |
| Right stick | | C buttons | |
| Options / Menu | Start | Start | Start |
| Share / View | Select | | Select |

To change a keyboard key, edit the `keys` list of that console in `public/consoles.js`. Changing the
controller buttons from the page is not possible yet.

## Saves

- **Save states** (`Ctrl+S` / `Ctrl+L`) are stored in your browser (IndexedDB), per game. Nothing is saved or
  loaded automatically: a game always starts from the beginning until you press *Load*. Save states made
  before the switch to EmulatorJS cannot be read by it. A Nintendo 64 save state is about 16 MB.
- **In-game saves** (when you save inside the game; on PS1 this is the memory card) are also kept in your
  browser, under the game's file name, and are loaded automatically the next time you open that game. They
  are written to the browser every 2 seconds, so wait a moment after the game says it has saved before
  closing the tab. If you rename the game file, download the save first and load it again afterwards.
- **Save files**: load one from the Menu → *Load save* (this resets the game, as on real hardware) and
  download the current one with *Download save*. The file is a `.sav` for Game Boy Advance, a `.mcr` memory
  card for PS1, and a `.srm` for Nintendo 64 (the kind RetroArch uses; other N64 emulators use different files).
- Saves, save states and the PS1 BIOS live in this browser only. Clearing the site's data removes them, so
  use *Download save* for anything you want to keep.

## Configuration

Environment variables, all optional:

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3000` | Web server port |
| `PROVIDER` | `ollama` | `ollama` or `gemini` |
| `OLLAMA_URL` | `http://localhost:11434` | Ollama address |
| `OLLAMA_MODEL` | `gemma4:e4b` | Vision model to use, e.g. `gemma4:e2b` for less memory |
| `GEMINI_API_KEY` | – | Only for `PROVIDER=gemini` |
| `GEMINI_MODEL` | `gemini-2.5-flash` | Only for `PROVIDER=gemini` |
| `ALLOWED_ORIGINS` | `https://darkxex.github.io` | Extra web origins allowed to call the API (comma separated) |

Examples:

```bash
# Lighter model
OLLAMA_MODEL=gemma4:e2b node server.js

# Cloud alternative (optional)
PROVIDER=gemini GEMINI_API_KEY=your_key node server.js
```

On Windows PowerShell: `$env:OLLAMA_MODEL="gemma4:e2b"; node server.js`

## Troubleshooting

- **"The emulator files for ... are missing"**: run `node setup.js` in the project folder, then press *Try again*.
  This also appears after an update that added a console, until you run `node setup.js` again.
- **A game runs slowly or stutters (mostly Nintendo 64)**: play for a few seconds, open the **Menu** and read
  **Speed check**. It shows how many frames per second the game really makes (60 is full speed, 50 for European
  games) and which graphics chip the browser draws with.
  - If it says that no graphics card is in use, switch on graphics acceleration in the browser (Chrome and Edge:
    Settings → System → "Use graphics acceleration when available") and restart the browser.
  - If the number is too low, switch on **N64 speed boost** in the Menu and load the game again. The emulated
    console then does a third less work per picture and skips two copying steps. The price: a few games lose a
    screen effect, and a game that pushes the console hard can get choppier. The settings it uses are the
    `faster` list of the console in `public/consoles.js`.
  - A browser cannot use the fastest emulation technique that emulator programs use, so a demanding N64 game
    may stay below full speed even on a fast computer.
- **A PS1 game shows a black screen or stops early**: add your own BIOS (see the PlayStation notes above); the
  built-in substitute does not run every game.
- **The translation of a Nintendo 64 game reads a black picture**: N64 pictures are copied from what the page
  shows, so the game has to be visible on the page when you press Translate.
- **A "how to fix it" dialog appears when translating**: the app can't reach the translation server, Ollama, or the
  model. Follow the steps in the dialog (they repeat the installation steps above) and press *Try again*.
- **"Could not connect to Ollama"**: Ollama isn't running. Start the app or run `ollama serve`.
- **"Model not installed"**: run `ollama pull gemma4:e4b` (or the model set in `OLLAMA_MODEL`).
- **The hosted page looks outdated**: force a reload with `Ctrl+F5`. Assets are versioned on every deploy, but
  a very old tab can still hold the previous page.
- **Very slow translations**: the model doesn't fit in your GPU/RAM. Try `gemma4:e2b`, close other heavy
  apps, and wait for the first (model loading) request.
- **No sound**: browsers block audio until you interact with the page. Click or press a key once.
- **The same text appears several times, or drawings are read as text** (for example a sign showing `T-T`):
  small models sometimes loop. The server already removes repeated regions and one-letter "emoticons", so
  just press Translate again if you still see it.
- **Text is cut off**: wait for the game to finish drawing the dialog before pressing Space.

## Project layout

```
server.js        Static server + /api/translate and /api/word (Ollama or Gemini)
setup.js         One-time download of EmulatorJS and the console cores into public/ejs/
public/app.js    UI, translation client, learning mode, controls, saves and save states
public/consoles.js   The list of consoles: emulator core, file endings, keyboard layout
public/player.html   The small page that runs the game with EmulatorJS (shown in a frame inside index.html)
public/ejs/      EmulatorJS and its cores, downloaded by setup.js (not part of this repository)
public/index.html, style.css
docs/            Screenshots used in this README
.github/workflows/pages.yml   Deploys public/ to GitHub Pages
```

## Credits and license

- OpenEmuLingo is released under the GPL-3.0 license (see `LICENSE`).
- Original project: [OpenEmuLingo](https://github.com/darkxex/OpenEmuLingo) by darkxex, GPL-3.0.
- Emulator: [EmulatorJS](https://github.com/EmulatorJS/EmulatorJS) (GPL-3.0), a browser front end for
  [RetroArch](https://github.com/libretro/RetroArch) (GPL-3.0). Cores: [mGBA](https://github.com/mgba-emu/mgba)
  by Jeffrey Pfau (MPL-2.0) for Game Boy Advance,
  [Mupen64Plus-Next](https://github.com/libretro/mupen64plus-libretro-nx) (GPL-2.0) for Nintendo 64 and
  [PCSX-ReARMed](https://github.com/libretro/pcsx_rearmed) (GPL-2.0) for PlayStation. These are downloaded by
  `setup.js` and are not included in this repository.
- Not affiliated with Emulingo. This is an independent project with its own code.
- Please only play games you own, and only use a BIOS copied from your own console.
