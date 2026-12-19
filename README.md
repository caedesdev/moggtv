# MoggTV

Schlanker Desktop-Client für [ome.tv](https://ome.tv): eine einzige `.exe` (~1 MB) mit pinkem Mod-Menü im Cheat-Menü-Stil, Dark Mode, Streamer-Modus, Widgets, Geräteauswahl und Bildsteuerung.

## Starten

`dist\MoggTV.exe` doppelklicken, fertig.
Voraussetzung ist die *Microsoft Edge WebView2 Runtime*. Bei Windows 11 ist sie schon dabei.

## Neu in 1.4

- **Partner-Verlauf** (*chat → history*): Jeder Partner kommt automatisch in eine Liste.
  - Pro Partner: Datum und Uhrzeit, wie lange ihr gechattet habt, das Land mit Flagge und der ganze Chat. So gehen z. B. Insta-Namen nicht verloren.
  - Zu jedem Partner eine eigene Notiz und ein Stern. Dazu eine Suche (Land, Notiz, Chat) und ein Filter (alle, nur mit Nachrichten, nur mit Stern).
  - Einzelne Partner löschen oder den ganzen Verlauf leeren. Partner mit Stern bleiben dabei erhalten.
  - Im Streamer-Modus sind Chat, Notizen und Länder im Verlauf unscharf, bis du mit der Maus darüberfährst.
  - Gespeichert wird nur auf deinem PC, in `history.json` im MoggTV-Datenordner. „Abmelden und Seitendaten löschen“ lässt den Verlauf in Ruhe.
  - Bewusst ohne Bilder: MoggTV fotografiert deine Partner nicht.
  - Abschaltbar mit „save partner history“.

## Neu in 1.3.1

- **Neues Overlay**: Das Wasserzeichen ist jetzt eine schlanke Leiste oben in der Mitte, mit Symbolen für Logo, Name, FPS und Uhrzeit.
  - Jedes Teil lässt sich einzeln an- und ausschalten (*widgets → watermark*): Logo (mit eigenem Text), dein Name, FPS und Uhrzeit, dazu optional Partner-Zähler und Sitzungsdauer.
  - Dein Name erscheint, sobald du ihn dort einträgst.
  - Beim Update schaltet MoggTV die anderen Widgets (Sitzung, Uhr, Hotkeys) einmalig aus und setzt das Overlay in die Mitte. Du kannst sie jederzeit wieder einschalten oder die Leiste verschieben.
  - Meldungen erscheinen unter der Leiste statt darüber.
- **Menü-Fußzeile**: zeigt nur noch die Version.

## Neu in 1.3

- **Bildsteuerung der Kamera** (*media → image*): verändert das Bild, das dein Partner sieht. Deine Vorschau zeigt dasselbe.
  - Spiegeln, Drehen (90° links/rechts, auf dem Kopf), Zoom bis 4× und Verschieben.
  - **Auto-Rahmen**: Das Bild folgt deinem Gesicht, mit ruhigem Nachziehen und höchstens 2,5× Zoom.
  - Helligkeit, Kontrast, Wärme und ein **Boost für dunkle Räume**: Er hebt die Schatten an, je dunkler der Raum, desto stärker, und glättet dabei das Rauschen.
  - **Hintergrund**: unscharf (Stärke einstellbar) oder eine Farbe. Du selbst bleibst scharf und sichtbar.
  - Mit Live-Vorschau im Menü, einem Hauptschalter und „reset image“. Klappt auch mitten im Chat und beim Kamerawechsel.
- **So funktioniert es**:
  - ome.tv bekommt weiter deine echte Kamera. MoggTV bearbeitet die Bilder auf der Grafikkarte und schickt das Ergebnis an den Partner.
  - Jedes Bild kommt live aus deiner Kamera, MoggTV fügt nichts Fremdes ein.
  - Stehen alle Regler auf Standard, läuft nichts davon.
  - Für Hintergrund und Auto-Rahmen lädt MoggTV einmalig ein kleines KI-Modell. Es ist Google MediaPipe, dieselbe Bibliothek, die ome.tv selbst nutzt, und es läuft lokal.
- Bewusst nicht dabei: ein eigenes Bild als Hintergrund und Gesicht verstecken (unscharf, verpixelt, Augenbalken). ome.tv prüft dein Gesicht für seine Sicherheits- und Alterskontrollen und sperrt Programme, die fremde Bilder ins Kamerabild setzen.

## Neu in 1.2.1

- **Kamera-Auswahl unter deiner Vorschau**: ome.tv zeigt dort eine Auswahl nur, wenn es von einer Geräteart mindestens zwei gibt. Mit nur einer Webcam fehlte die Kamera also.
  - Jetzt steht sie im gleichen Stil direkt neben dem Mikro.
  - Blendet ome.tv die Leiste ganz aus (nur eine Kamera und ein Mikro), zeigt MoggTV beide.
  - Deine Wahl wird gespeichert und klappt auch mitten im Chat.
- **Mikro-Wechsel behält die Kamera**: Wechselst du das Mikro in ome.tvs Liste, bleibt die in MoggTV gewählte Kamera. Das gilt auch umgekehrt.

## Neu in 1.2

- **Abfrage für Kamera und Mikrofon**: Will ome.tv Kamera oder Mikro benutzen, fragt MoggTV erst in einem pinken Fenster nach. Du siehst dort, welche Geräte angeschlossen sind.
  - **Immer erlauben**: gilt dauerhaft.
  - **Nur diesmal**: gilt, bis du MoggTV schließt.
  - **Ablehnen**: gilt auch nur bis zum Schließen.
  - Ändern kannst du die Wahl unter *media → access*.
- **Hilfe, wenn der Start nicht klappt**: Statt nur „Sie haben den Zugriff auf Ihre Geräte verweigert“ nennt eine Karte den echten Grund, mit passendem Knopf:
  - keine Kamera oder kein Mikro angeschlossen
  - nur virtuelle Kamera (OBS, ManyCam …), die ome.tv ablehnt
  - Gerät von einer anderen App belegt
  - Zugriff abgelehnt
  - Windows sperrt den Zugriff (Knopf öffnet die Windows-Einstellungen)
- **Neuer Tab *media → access***: zeigt deine Wahl, den Status von Kamera und Mikro und das Ergebnis des letzten Starts. Von dort öffnest du auch die Windows-Einstellungen für Kamera und Mikrofon.
- Ältere Versionen haben Kamera und Mikro im Browser-Profil dauerhaft erlaubt. Das räumt 1.2 beim Start auf, damit die Abfrage auch wirklich kommt.

## Neu in 1.1

- **Login klappt in der App**: Der Login über Google, Facebook oder VK (api.ometv.chat) öffnet sich in einem kleinen App-Fenster statt im Browser.
- **Eingeloggt bleiben**: Der Login wird im eigenen Profil gespeichert und übersteht Neustarts. Abschaltbar unter *app → network*.
- **Kamera, Mikrofon und Lautsprecher wählen** (*media*):
  - Du kannst die Geräte auch mitten im Chat wechseln, die Verbindung bleibt bestehen.
  - Für das Mikro gibt es eine Pegelanzeige, Rauschunterdrückung, Echo-Unterdrückung und automatische Lautstärke.
  - Es gilt dieselbe Geräteliste wie bei ome.tv. Virtuelle Kameras (OBS, ManyCam …) blockiert ome.tv, deshalb fehlen sie auch hier.
- **Neues Menü**:
  - Seitenleiste mit Kategorien, Tabs und halbtransparentem Hintergrund (Deckkraft und Unschärfe einstellbar).
  - Pink als Standard, 7 Farben oder eine eigene Farbe, dazu „save theme“.
  - Das Menü lässt sich verschieben und skalieren.
- **Widgets**: Watermark, Session-Statistik, Uhr und Hotkey-Liste. Alle lassen sich verschieben, skalieren und verankern.
- **Recording View** (`F10`): Blendet Menü-Knopf und Einblendungen für Aufnahmen aus.
- **Hotkeys frei belegbar** (*keybinds*). Sie funktionieren auch dann, wenn ein eingebettetes Element der Seite den Fokus hat.

## Menü (`F1`)

| Kategorie | Inhalt |
|---|---|
| visuals | Menü-Theme, Dark Mode, Clean-Modus, Chat-Layout, Partner-Video (Helligkeit, Kontrast, Sättigung, Spiegeln), eigene Vorschau |
| streamer | Streamer-Modus (neue Partner verdecken, automatisch aufdecken, stumm solange verdeckt), Standort verstecken, Chat verpixeln |
| widgets | Widget auswählen und einstellen, Stil und Verhalten |
| media | Kamera, Bild (Spiegeln, Drehen, Zoom, Auto-Rahmen, Licht & Farbe, Boost, Hintergrund), Mikrofon (Push-to-Talk, Pegel, Filter), Lautsprecher, Partner-Lautstärke, Zugriff (Abfrage, Gerätestatus, Windows-Einstellungen) |
| chat | Partner-Verlauf (Land, Dauer, Chat, Notiz, Stern, Suche), Zeitstempel, Textgröße, Taskleisten-Blinken und Ton bei neuem Partner oder neuer Nachricht |
| app | Immer im Vordergrund, Zoom, Vollbild, eingeloggt bleiben, Tracker blocken, Abmelden und Seitendaten löschen |
| keybinds | Alle Hotkeys neu belegen |
| ⚙ config | Theme, Widget-Positionen oder alle Einstellungen zurücksetzen |

## Hotkeys (Standard)

| Taste | Aktion |
|---|---|
| `F1` | Mod-Menü (alternativ Rechtsklick → „MoggTV-Menü“) |
| `F2` | Partner verdecken / aufdecken |
| `F3` | Nächster Partner |
| `F4` | Streamer-Modus |
| `F6` / `F7` / `F8` | Mikro stumm / Kamera pausieren / Partner stumm |
| `F9` | Widgets an/aus |
| `F10` | Recording View |
| `F11` | Vollbild |
| `V` (halten) | Push-to-Talk (wenn eingeschaltet) |
| `F5` / `Strg+R` | Neu laden (fest) |
| `Strg +` / `Strg -` / `Strg 0` | Zoom (fest) |

## Selbst bauen

```powershell
powershell -ExecutionPolicy Bypass -File build.ps1
```

Der Build nutzt den C#-Compiler, der in Windows schon eingebaut ist. Du brauchst also weder Visual Studio noch ein .NET-SDK.
Beim ersten Mal wird das WebView2-SDK von nuget.org geladen (nach `lib\`).

## Aufbau

| Datei | Inhalt |
|---|---|
| `src\App.cs` | Fenster, WebView2, Kamera-/Mikro-Freigabe, Login-Fenster, Cookies, Hotkey-Weiterleitung, Einstellungen |
| `src\mod.js` | die Mod: Menü, Theme, Streamer-Modus, Widgets, Geräteauswahl, Bildsteuerung (WebGL, MediaPipe), Zugriffs-Abfrage und Hilfe-Karten, Hotkeys |
| `assets\` | Icon und Icon-Generator |
| `%LOCALAPPDATA%\MoggTV` | Einstellungen (auch deine Wahl für Kamera und Mikro), Partner-Verlauf (`history.json`), Login und Cookies |

Startoptionen:

- `MoggTV.exe --devtools` schaltet die Entwicklertools (`F12`) frei.
- `MoggTV.exe --data=ORDNER` nutzt einen anderen Datenordner, zum Beispiel für ein zweites Konto oder zum Testen.

> Inoffizieller Client, nicht mit ome.tv verbunden. Wenn ome.tv sein Layout ändert, muss eventuell das CSS in `src\mod.js` angepasst werden.
