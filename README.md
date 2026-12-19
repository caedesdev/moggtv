# MoggTV

Lightweight single-binary desktop client for [ome.tv](https://ome.tv) built on Microsoft Edge WebView2 (~1.3 MB standalone `.exe`).

## Quick Start

Run `dist\MoggTV.exe` directly on Windows 10/11 (uses the built-in *Microsoft Edge WebView2 Runtime*).

## Features

- **Mod Menu (`F1`)**: Acrylic dark UI with customizable accent colors, saved custom themes, animations, and full JSON config export/import.
- **Partner IP & Live Map**: Docked `IP | Map` bar element between controls and chat (plus optional floating cards, mini bar, or toast modes), live Geo-IP provider switching (`auto`, `ip-api.com`, `ipwho.is`, `ipinfo.io`), WebRTC candidate selection (`best`, `ipv4`, `ipv6`, `direct`), and a 60fps interactive tile map (`Esri Satellite`, `Carto Voyager`, `OpenTopo`, `OSM`, `Street`, `Dark`).
- **Partner History**: Automatic session log (`history.json`) with partner snapshots, timestamps, country flags, full chat logs, notes, favorites, search, and filters.
- **Streamer Mode**: Instant blur veil on new partners (`F2` / `F4`), auto-reveal timer, mute-while-hidden, location hiding, and chat message blur.
- **Camera & Audio Controls**: Live device switching mid-call, WebGL image pipeline (mirror, rotate, zoom, pan, MediaPipe auto-framing & background blur/color, brightness, contrast, warmth, sharpness, denoise, low-light boost), resolution/FPS/bitrate presets (`1080p` / `60 fps` / `max`), push-to-talk, and mic level meter.
- **Auto-Updater (`app → updates`)**: Checks GitHub Releases on startup and supports automatic or one-click self-updates.

## Menu (`F1`)

| Category | Contents |
|---|---|
| `visuals` | Theme presets & accent color, dark mode, animations, clean layout, IP/map styles, video filters |
| `streamer` | Blur veil protection, auto-reveal, audio mute while veiled, location & chat privacy |
| `widgets` | Draggable overlay widgets (watermark, stats, clock, active binds) |
| `media` | Camera quality/FPS/bitrate, WebGL image FX, microphone, speaker, partner volume, permissions |
| `chat` | Partner history & map log, message timestamps, font scale, alerts & sound |
| `app` | Always-on-top, zoom, fullscreen, trackers, GitHub auto-updater, account & session info |
| `keybinds` | Custom hotkeys for all actions |
| `config` | Export/import full JSON config, reset positions or settings |

## Default Hotkeys

| Key | Action |
|---|---|
| `F1` | Toggle mod menu (or right-click → *MoggTV-Menü*) |
| `F2` | Hide / reveal partner |
| `F3` | Next partner |
| `F4` | Toggle streamer mode |
| `F6` / `F7` / `F8` | Mute mic / pause camera / mute partner |
| `F9` | Toggle widgets |
| `F10` | Recording view (hides overlays & menu button) |
| `F11` | Fullscreen |
| `V` (hold) | Push-to-talk (when enabled) |
| `F5` / `Ctrl+R` | Reload page |
| `Ctrl +` / `Ctrl -` / `Ctrl 0` | Page zoom |

## Building from Source

```powershell
powershell -ExecutionPolicy Bypass -File build.ps1
```

Uses the Windows built-in C# 5 compiler (`csc.exe` from .NET Framework 4) — no Visual Studio or .NET SDK required. On first build, `build.ps1` downloads the WebView2 SDK into `lib\`.

To build, push source changes, and publish a release binary to `caedesdev/moggtv-releases`:

```powershell
powershell -ExecutionPolicy Bypass -File publish.ps1
```

## Structure & Launch Flags

| Path | Purpose |
|---|---|
| `src\App.cs` | WinForms + WebView2 host, permissions, Geo/Tile proxy, cookie store, GitHub updater |
| `src\mod.js` | Embedded userscript: UI, WebRTC IP extraction, 60fps canvas map, WebGL camera FX, history |
| `assets\` | Application icon & generator script |
| `build.ps1` / `publish.ps1` | Standalone build and GitHub release scripts |
| `%LOCALAPPDATA%\MoggTV` | Local settings (`settings.json`), partner log (`history.json`), cookies & WebView2 profile |

Optional CLI flags:
- `MoggTV.exe --devtools` enables Chrome DevTools (`F12`).
- `MoggTV.exe --data=FOLDER` uses a custom profile/data directory.

> Unofficial desktop client, not affiliated with ome.tv.
