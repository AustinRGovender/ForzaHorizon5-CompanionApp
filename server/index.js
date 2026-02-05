const dgram = require('dgram');
const { WebSocketServer } = require('ws');
const { parseTelemetry } = require('./forzaParser');

// --- Configuration ---
const UDP_PORT = 30500;
const UDP_HOST = '127.0.0.1';
const WS_PORT = 8765;

// --- UDP Server (receives from FH5) ---
const udpServer = dgram.createSocket('udp4');

// --- WebSocket Server (sends to Expo app) ---
// Bind to 0.0.0.0 so phones on the local network can connect
const wss = new WebSocketServer({ host: '0.0.0.0', port: WS_PORT });

const clients = new Set();

wss.on('connection', (ws) => {
  console.log('[WS] Client connected');
  clients.add(ws);

  ws.on('close', () => {
    console.log('[WS] Client disconnected');
    clients.delete(ws);
  });

  ws.on('error', (err) => {
    console.error('[WS] Error:', err.message);
    clients.delete(ws);
  });
});

// Throttle: send at ~60fps max to clients
let lastSendTime = 0;
const MIN_INTERVAL_MS = 16; // ~60fps

udpServer.on('message', (msg) => {
  const now = Date.now();
  if (now - lastSendTime < MIN_INTERVAL_MS) return;
  lastSendTime = now;

  const telemetry = parseTelemetry(msg);
  if (!telemetry) return;

  // Only send the fields the HUD needs (minimize payload)
  const hudData = {
    isRaceOn: telemetry.isRaceOn,
    currentEngineRpm: Math.round(telemetry.currentEngineRpm),
    engineMaxRpm: Math.round(telemetry.engineMaxRpm),
    engineIdleRpm: Math.round(telemetry.engineIdleRpm),
    rpmPercent: telemetry.rpmPercent,
    gear: telemetry.gear,
    gearDisplay: telemetry.gearDisplay,
    speedKmh: Math.round(telemetry.speedKmh),
    speedMph: Math.round(telemetry.speedMph),
    absActive: telemetry.absActive,
    espActive: telemetry.espActive,
    shiftLightOn: telemetry.shiftLightOn,
    accel: telemetry.accel,
    brake: telemetry.brake,
    powerHP: Math.round(telemetry.powerHP),
    torque: Math.round(telemetry.torque),
    boost: telemetry.boost,
    fuel: telemetry.fuel,

    // Tires
    tireTempFL: Math.round(telemetry.tireTempFL),
    tireTempFR: Math.round(telemetry.tireTempFR),
    tireTempRL: Math.round(telemetry.tireTempRL),
    tireTempRR: Math.round(telemetry.tireTempRR),
    tireSlipRatioFL: telemetry.tireSlipRatioFL,
    tireSlipRatioFR: telemetry.tireSlipRatioFR,
    tireSlipRatioRL: telemetry.tireSlipRatioRL,
    tireSlipRatioRR: telemetry.tireSlipRatioRR,
    tireSlipAngleFL: telemetry.tireSlipAngleFL,
    tireSlipAngleFR: telemetry.tireSlipAngleFR,
    tireSlipAngleRL: telemetry.tireSlipAngleRL,
    tireSlipAngleRR: telemetry.tireSlipAngleRR,

    // Suspension & Wheels
    suspensionTravelFL: telemetry.suspensionTravelFL,
    suspensionTravelFR: telemetry.suspensionTravelFR,
    suspensionTravelRL: telemetry.suspensionTravelRL,
    suspensionTravelRR: telemetry.suspensionTravelRR,
    wheelSpeedFL: telemetry.wheelSpeedFL,
    wheelSpeedFR: telemetry.wheelSpeedFR,
    wheelSpeedRL: telemetry.wheelSpeedRL,
    wheelSpeedRR: telemetry.wheelSpeedRR,

    // Driving inputs
    clutch: telemetry.clutch,
    handBrake: telemetry.handBrake,
    steer: telemetry.steer,

    // Race info
    currentLap: telemetry.currentLap,
    bestLap: telemetry.bestLap,
    lastLap: telemetry.lastLap,
    currentRaceTime: telemetry.currentRaceTime,
    lapNumber: telemetry.lapNumber,
    racePosition: telemetry.racePosition,
    carOrdinal: telemetry.carOrdinal,
    carClass: telemetry.carClass,
    carPerformanceIndex: telemetry.carPerformanceIndex,
    drivetrainType: telemetry.drivetrainType,
  };

  const json = JSON.stringify(hudData);

  for (const client of clients) {
    if (client.readyState === 1) { // WebSocket.OPEN
      client.send(json);
    }
  }
});

udpServer.on('listening', () => {
  const addr = udpServer.address();
  console.log(`[UDP] Listening for FH5 telemetry on ${addr.address}:${addr.port}`);
  console.log(`[WS]  WebSocket server running on ws://localhost:${WS_PORT}`);
  console.log('');
  console.log('Make sure Forza Horizon 5 DATA OUT is set to:');
  console.log(`  IP: ${UDP_HOST}  Port: ${UDP_PORT}`);
  console.log('');
  console.log('Waiting for telemetry data...');
});

udpServer.on('error', (err) => {
  console.error('[UDP] Server error:', err.message);
  udpServer.close();
});

udpServer.bind(UDP_PORT, UDP_HOST);
