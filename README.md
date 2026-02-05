# FH5 Telemetry HUD

A real-time telemetry dashboard for **Forza Horizon 5** built with React Native (Expo). Streams live data from the game to your browser or phone and displays it in a premium cockpit-style HUD.

![Stack](https://img.shields.io/badge/React_Native-Expo_54-blue) ![Node](https://img.shields.io/badge/Node.js-Bridge_Server-green) ![License](https://img.shields.io/badge/License-MIT-yellow)

---

## Features

| Category | Details |
|---|---|
| **Rev Gauge** | SVG tachometer with tapered needle, multi-layer neon RPM arc, gear & speed readout |
| **Shift Light** | 15-LED bar (cyan → green → amber → red) with flash at shift point |
| **Rev Limiter** | Full-screen red flash when RPM ≥ 95% |
| **ABS / ESP** | Indicator lights derived from tire slip data |
| **Power & Torque** | Dual arc gauges (kW & N·m) with session peak tracking |
| **Boost** | Cyan arc gauge (PSI), conditionally shown for turbo/SC cars |
| **Fuel** | Color-coded 0–100% arc with low-fuel warning |
| **Driving Inputs** | Throttle, brake, clutch, handbrake bars + bidirectional steering |
| **Tire Stats** | Per-corner temperature, slip ratio & slip angle |
| **Suspension & Wheels** | Suspension travel bars + wheel speed (RPM) |
| **Race Info** | Position, lap times, car class/PI, drivetrain |
| **Settings** | Toggle any gauge on/off; preferences saved to device |
| **Landscape** | Responsive layout in portrait and landscape |
| **Auto-reconnect** | WebSocket client reconnects if the server restarts |

## How It Works

```
Forza Horizon 5  ──UDP (port 30500)──►  Node.js Bridge  ──WebSocket (port 8765)──►  Expo App
```

FH5 sends 324-byte binary telemetry packets over UDP. Since React Native cannot receive UDP directly, a lightweight Node.js bridge server receives the packets, parses them, and broadcasts JSON to all connected clients over WebSocket.

---

## Prerequisites

- **Node.js** v18+
- **Forza Horizon 5** (PC) with Data Out enabled
- A modern browser **or** [Expo Go](https://expo.dev/go) on your phone

---

## Quick Start

### 1. Clone & install

```bash
git clone <repo-url>
cd fh5-shiftinggauge

# Install app dependencies
npm install

# Install bridge server dependencies
cd server && npm install && cd ..
```

### 2. Configure FH5

In Forza Horizon 5, go to **Settings → HUD & Gameplay → DATA OUT**:

| Setting       | Value        |
|---------------|--------------|
| Data Out      | **ON**       |
| IP Address    | `127.0.0.1`  |
| Port          | `30500`      |

### 3. Run the bridge server

Open a terminal and start the bridge:

```bash
npm run server
```

You should see:

```
[UDP] Listening for FH5 telemetry on 127.0.0.1:30500
[WS]  WebSocket server running on ws://localhost:8765
```

### 4. Run the app

Open a **second** terminal:

```bash
# Easiest — runs in your browser on the same PC
npm run web

# Or start Expo and choose a platform
npm start
```

### 5. Drive!

Jump into a car in FH5. The HUD should light up with live data.

---

## Running on a Phone

To use the app on a mobile device over your local network:

1. **Find your PC's local IP** — run `ipconfig` (Windows) or `ifconfig` (macOS/Linux) and look for your IPv4 address on the same network as your phone (e.g. `192.168.1.100`).

2. **Set your IP** in `hooks/useTelemetry.ts`:
   ```ts
   const SERVER_IP = '192.168.1.100'; // ← your PC's local IP
   ```

3. **Allow the connection** — make sure Windows Firewall (or your firewall) allows inbound TCP on port **8765**. You can create a rule:
   ```powershell
   New-NetFirewallRule -DisplayName "FH5 Telemetry Bridge" -Direction Inbound -Protocol TCP -LocalPort 8765 -Action Allow -Profile Any
   ```

4. **Start the server & app** as described above, then scan the QR code with Expo Go.

> **Note:** The bridge server binds to `0.0.0.0` so it automatically accepts connections from any device on your network.

---

## Windows Firewall

If you're running in a browser on the same PC, no firewall changes are needed. For phone access, create an inbound rule for TCP port 8765 (see above). To remove it later:

```powershell
Remove-NetFirewallRule -DisplayName "FH5 Telemetry Bridge"
```

---

## Project Structure

```
fh5-shiftinggauge/
├── app/
│   ├── _layout.tsx                # Root layout (dark theme)
│   └── index.tsx                  # Main HUD screen
├── components/
│   ├── RevGauge.tsx               # SVG tachometer
│   ├── ShiftLight.tsx             # 15-LED shift indicator
│   ├── TelemetryLights.tsx        # ABS & ESP indicators
│   ├── StatusBar.tsx              # Connection status badge
│   ├── PowerTorqueGauge.tsx       # Dual kW / N·m arcs
│   ├── BoostGauge.tsx             # Boost pressure arc
│   ├── FuelGauge.tsx              # Fuel level arc
│   ├── DrivingInputsPanel.tsx     # THR / BRK / CLT / HBR / STR
│   ├── TireStatsPanel.tsx         # Per-tire temp & slip
│   ├── SuspensionWheelPanel.tsx   # Suspension travel & wheel RPM
│   ├── RaceInfoPanel.tsx          # Lap times, position, car info
│   └── SettingsModal.tsx          # Show/hide gauge toggles
├── hooks/
│   ├── useTelemetry.ts            # WebSocket client hook
│   └── useGaugeVisibility.ts      # AsyncStorage gauge visibility
├── types/
│   └── telemetry.ts               # TypeScript interfaces & defaults
├── server/
│   ├── index.js                   # UDP listener + WebSocket server
│   ├── forzaParser.js             # FH5 binary packet parser
│   └── package.json
├── package.json
└── README.md
```

## Telemetry Details

FH5 uses a 324-byte packet format based on the Forza Motorsport 7 "sled" + "dash" spec, but with the dash extension starting at byte offset **244** (instead of 232 in FM7).

### Derived Values

FH5 doesn't send explicit ABS/ESP flags. These are **derived** from raw telemetry:

- **ABS** — Activates when `brake > 10` AND any tire slip ratio exceeds `0.15`
- **ESP** — Activates when any tire slip angle exceeds `0.15`

Thresholds can be adjusted in `server/forzaParser.js`.

---

## Scripts

| Command          | Description                              |
|------------------|------------------------------------------|
| `npm start`      | Start Expo dev server                    |
| `npm run web`    | Start Expo for web                       |
| `npm run server` | Start the UDP → WebSocket bridge server  |
| `npm run android`| Start Expo for Android                   |
| `npm run ios`    | Start Expo for iOS                       |
| `npm run lint`   | Run ESLint                               |

---

## Tech Stack

- **Frontend** — React Native 0.81, Expo SDK 54, React 19, TypeScript 5.9
- **Gauges** — react-native-svg
- **Persistence** — @react-native-async-storage/async-storage
- **Bridge** — Node.js (dgram + ws)

---

## Troubleshooting

| Problem | Solution |
|---|---|
| HUD says OFFLINE | Make sure the bridge server is running (`npm run server`) |
| HUD says WAITING | Server is connected but FH5 isn't sending data — make sure Data Out is ON and you're in a car |
| Phone can't connect | Check your PC's IP in `hooks/useTelemetry.ts` and ensure port 8765 is open in your firewall |
| Data looks wrong | FH5 uses a +12 byte dash offset vs FM7 — this is already handled in `forzaParser.js` |
| Gauges not showing | Open the ⚙ settings panel and make sure gauges are toggled on |

---

## Author

Made by **AustinRG07**
