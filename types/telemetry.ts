/**
 * Telemetry data shape sent from the bridge server
 */
export interface TelemetryData {
  isRaceOn: number;
  currentEngineRpm: number;
  engineMaxRpm: number;
  engineIdleRpm: number;
  rpmPercent: number;
  gear: number;
  gearDisplay: string;
  speedKmh: number;
  speedMph: number;
  absActive: boolean;
  espActive: boolean;
  shiftLightOn: boolean;
  accel: number;
  brake: number;
  powerHP: number;
  torque: number;
  boost: number;
  fuel: number;

  // Tires
  tireTempFL: number;
  tireTempFR: number;
  tireTempRL: number;
  tireTempRR: number;
  tireSlipRatioFL: number;
  tireSlipRatioFR: number;
  tireSlipRatioRL: number;
  tireSlipRatioRR: number;
  tireSlipAngleFL: number;
  tireSlipAngleFR: number;
  tireSlipAngleRL: number;
  tireSlipAngleRR: number;

  // Suspension & Wheels
  suspensionTravelFL: number;
  suspensionTravelFR: number;
  suspensionTravelRL: number;
  suspensionTravelRR: number;
  wheelSpeedFL: number;
  wheelSpeedFR: number;
  wheelSpeedRL: number;
  wheelSpeedRR: number;

  // Driving inputs
  clutch: number;
  handBrake: number;
  steer: number;

  // Race info
  currentLap: number;
  bestLap: number;
  lastLap: number;
  currentRaceTime: number;
  lapNumber: number;
  racePosition: number;
  carOrdinal: number;
  carClass: number;
  carPerformanceIndex: number;
  drivetrainType: number;
}

export const DEFAULT_TELEMETRY: TelemetryData = {
  isRaceOn: 0,
  currentEngineRpm: 0,
  engineMaxRpm: 8000,
  engineIdleRpm: 800,
  rpmPercent: 0,
  gear: 0,
  gearDisplay: 'N',
  speedKmh: 0,
  speedMph: 0,
  absActive: false,
  espActive: false,
  shiftLightOn: false,
  accel: 0,
  brake: 0,
  powerHP: 0,
  torque: 0,
  boost: 0,
  fuel: 0,

  tireTempFL: 0,
  tireTempFR: 0,
  tireTempRL: 0,
  tireTempRR: 0,
  tireSlipRatioFL: 0,
  tireSlipRatioFR: 0,
  tireSlipRatioRL: 0,
  tireSlipRatioRR: 0,
  tireSlipAngleFL: 0,
  tireSlipAngleFR: 0,
  tireSlipAngleRL: 0,
  tireSlipAngleRR: 0,

  suspensionTravelFL: 0,
  suspensionTravelFR: 0,
  suspensionTravelRL: 0,
  suspensionTravelRR: 0,
  wheelSpeedFL: 0,
  wheelSpeedFR: 0,
  wheelSpeedRL: 0,
  wheelSpeedRR: 0,

  clutch: 0,
  handBrake: 0,
  steer: 0,

  currentLap: 0,
  bestLap: 0,
  lastLap: 0,
  currentRaceTime: 0,
  lapNumber: 0,
  racePosition: 0,
  carOrdinal: 0,
  carClass: 0,
  carPerformanceIndex: 0,
  drivetrainType: 0,
};
