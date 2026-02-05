/**
 * Forza Horizon 5 Telemetry Data Parser
 *
 * FH5 "Car Dash" format sends 324 bytes via UDP.
 * FH5 has a 12-byte offset in the dash extension compared to the FM7 spec,
 * so all dash fields start at 244 instead of 232.
 *
 * Reference: https://support.forzamotorsport.net/hc/en-us/articles/21420906466579-Data-Out-Documentation
 */

// FH5 dash extension starts 12 bytes later than the FM7 spec
const DASH_OFFSET = 244;

function parseTelemetry(buffer) {
  if (buffer.length < 324) {
    return null;
  }

  const data = {
    // --- Sled format (bytes 0–243) ---
    isRaceOn: buffer.readInt32LE(0),
    timestampMs: buffer.readUInt32LE(4),

    // Engine
    engineMaxRpm: buffer.readFloatLE(8),
    engineIdleRpm: buffer.readFloatLE(12),
    currentEngineRpm: buffer.readFloatLE(16),

    // Acceleration (car local space)
    accelerationX: buffer.readFloatLE(20),
    accelerationY: buffer.readFloatLE(24),
    accelerationZ: buffer.readFloatLE(28),

    // Velocity (car local space)
    velocityX: buffer.readFloatLE(32),
    velocityY: buffer.readFloatLE(36),
    velocityZ: buffer.readFloatLE(40),

    // Angular velocity
    angularVelocityX: buffer.readFloatLE(44),
    angularVelocityY: buffer.readFloatLE(48),
    angularVelocityZ: buffer.readFloatLE(52),

    // Orientation
    yaw: buffer.readFloatLE(56),
    pitch: buffer.readFloatLE(60),
    roll: buffer.readFloatLE(64),

    // Normalized suspension travel (0.0 = fully extended, 1.0 = fully compressed)
    suspensionTravelFL: buffer.readFloatLE(68),
    suspensionTravelFR: buffer.readFloatLE(72),
    suspensionTravelRL: buffer.readFloatLE(76),
    suspensionTravelRR: buffer.readFloatLE(80),

    // Tire slip ratios (0 = full grip, |ratio| > 1 = loss of grip)
    tireSlipRatioFL: buffer.readFloatLE(84),
    tireSlipRatioFR: buffer.readFloatLE(88),
    tireSlipRatioRL: buffer.readFloatLE(92),
    tireSlipRatioRR: buffer.readFloatLE(96),

    // Wheel rotation speed (radians/sec)
    wheelSpeedFL: buffer.readFloatLE(100),
    wheelSpeedFR: buffer.readFloatLE(104),
    wheelSpeedRL: buffer.readFloatLE(108),
    wheelSpeedRR: buffer.readFloatLE(112),

    // Tire slip angles (0 = full grip, |angle| > 1 = loss of grip)
    tireSlipAngleFL: buffer.readFloatLE(164),
    tireSlipAngleFR: buffer.readFloatLE(168),
    tireSlipAngleRL: buffer.readFloatLE(172),
    tireSlipAngleRR: buffer.readFloatLE(176),

    // Tire combined slip
    tireCombinedSlipFL: buffer.readFloatLE(180),
    tireCombinedSlipFR: buffer.readFloatLE(184),
    tireCombinedSlipRL: buffer.readFloatLE(188),
    tireCombinedSlipRR: buffer.readFloatLE(192),

    // Car info
    carOrdinal: buffer.readInt32LE(212),
    carClass: buffer.readInt32LE(216),
    carPerformanceIndex: buffer.readInt32LE(220),
    drivetrainType: buffer.readInt32LE(224),
    numCylinders: buffer.readInt32LE(228),

    // --- Dash extension (FH5: bytes 244–323, shifted +12 from FM7 spec) ---
    positionX: buffer.readFloatLE(DASH_OFFSET),          // 244
    positionY: buffer.readFloatLE(DASH_OFFSET + 4),      // 248
    positionZ: buffer.readFloatLE(DASH_OFFSET + 8),      // 252

    speed: buffer.readFloatLE(DASH_OFFSET + 12),         // 256, m/s
    power: buffer.readFloatLE(DASH_OFFSET + 16),         // 260, watts
    torque: buffer.readFloatLE(DASH_OFFSET + 20),        // 264, Nm

    // Tire temperatures
    tireTempFL: buffer.readFloatLE(DASH_OFFSET + 24),    // 268
    tireTempFR: buffer.readFloatLE(DASH_OFFSET + 28),    // 272
    tireTempRL: buffer.readFloatLE(DASH_OFFSET + 32),    // 276
    tireTempRR: buffer.readFloatLE(DASH_OFFSET + 36),    // 280

    boost: buffer.readFloatLE(DASH_OFFSET + 40),         // 284
    fuel: buffer.readFloatLE(DASH_OFFSET + 44),          // 288
    distanceTraveled: buffer.readFloatLE(DASH_OFFSET + 48), // 292

    bestLap: buffer.readFloatLE(DASH_OFFSET + 52),       // 296
    lastLap: buffer.readFloatLE(DASH_OFFSET + 56),       // 300
    currentLap: buffer.readFloatLE(DASH_OFFSET + 60),    // 304
    currentRaceTime: buffer.readFloatLE(DASH_OFFSET + 64), // 308

    lapNumber: buffer.readUInt16LE(DASH_OFFSET + 68),    // 312
    racePosition: buffer.readUInt8(DASH_OFFSET + 70),    // 314

    accel: buffer.readUInt8(DASH_OFFSET + 71),           // 315, 0–255
    brake: buffer.readUInt8(DASH_OFFSET + 72),           // 316, 0–255
    clutch: buffer.readUInt8(DASH_OFFSET + 73),          // 317, 0–255
    handBrake: buffer.readUInt8(DASH_OFFSET + 74),       // 318, 0–255
    gear: buffer.readUInt8(DASH_OFFSET + 75),            // 319, 0=reverse, 1–10=forward
    steer: buffer.readInt8(DASH_OFFSET + 76),            // 320, -127 to 127

    normalizedDrivingLine: buffer.readInt8(DASH_OFFSET + 77),        // 321
    normalizedAIBrakeDifference: buffer.readInt8(DASH_OFFSET + 78),  // 322
  };

  // Derive HUD-specific values
  const rpmPercent = data.engineMaxRpm > 0
    ? data.currentEngineRpm / data.engineMaxRpm
    : 0;

  // ABS detection: braking + wheel slip ratio indicates ABS intervention
  const absThreshold = 0.15;
  const isBraking = data.brake > 10;
  const absActive = isBraking && (
    Math.abs(data.tireSlipRatioFL) > absThreshold ||
    Math.abs(data.tireSlipRatioFR) > absThreshold ||
    Math.abs(data.tireSlipRatioRL) > absThreshold ||
    Math.abs(data.tireSlipRatioRR) > absThreshold
  );

  // ESP/Stability control detection: lateral tire slip angle indicates stability intervention
  const espThreshold = 0.15;
  const espActive = (
    Math.abs(data.tireSlipAngleFL) > espThreshold ||
    Math.abs(data.tireSlipAngleFR) > espThreshold ||
    Math.abs(data.tireSlipAngleRL) > espThreshold ||
    Math.abs(data.tireSlipAngleRR) > espThreshold
  );

  // Shift light: illuminate when RPM is above 90% of max
  const shiftLightOn = rpmPercent > 0.90;

  // Speed in km/h and mph
  const speedKmh = data.speed * 3.6;
  const speedMph = data.speed * 2.237;

  // Gear display
  const gearDisplay = data.gear === 0 ? 'R' : data.gear === 11 ? 'N' : String(data.gear);

  // Power in HP
  const powerHP = data.power / 745.7;

  return {
    ...data,
    rpmPercent,
    absActive,
    espActive,
    shiftLightOn,
    speedKmh,
    speedMph,
    gearDisplay,
    powerHP,
  };
}

module.exports = { parseTelemetry };
