import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

export interface GaugeVisibility {
  shiftLight: boolean;
  revGauge: boolean;
  absEsp: boolean;
  powerTorque: boolean;
  boost: boolean;
  fuel: boolean;
  drivingInputs: boolean;
  tireStats: boolean;
  suspensionWheels: boolean;
  raceInfo: boolean;
}

const STORAGE_KEY = 'fh5_gauge_visibility';

const DEFAULT_VISIBILITY: GaugeVisibility = {
  shiftLight: true,
  revGauge: true,
  absEsp: true,
  powerTorque: true,
  boost: true,
  fuel: true,
  drivingInputs: true,
  tireStats: true,
  suspensionWheels: true,
  raceInfo: true,
};

export const GAUGE_LABELS: Record<keyof GaugeVisibility, string> = {
  shiftLight: 'Shift Light',
  revGauge: 'Rev Gauge',
  absEsp: 'ABS / ESP Lights',
  powerTorque: 'Power & Torque',
  boost: 'Boost',
  fuel: 'Fuel',
  drivingInputs: 'Driving Inputs',
  tireStats: 'Tire Stats',
  suspensionWheels: 'Suspension & Wheels',
  raceInfo: 'Race & Car Info',
};

export function useGaugeVisibility() {
  const [visibility, setVisibility] = useState<GaugeVisibility>(DEFAULT_VISIBILITY);
  const [loaded, setLoaded] = useState(false);

  // Load from storage on mount
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((json) => {
        if (json) {
          const saved = JSON.parse(json) as Partial<GaugeVisibility>;
          setVisibility((prev) => ({ ...prev, ...saved }));
        }
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  // Persist whenever visibility changes (after initial load)
  useEffect(() => {
    if (loaded) {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(visibility)).catch(() => {});
    }
  }, [visibility, loaded]);

  const toggle = useCallback((key: keyof GaugeVisibility) => {
    setVisibility((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const showAll = useCallback(() => {
    setVisibility(DEFAULT_VISIBILITY);
  }, []);

  const hideAll = useCallback(() => {
    const allOff = Object.fromEntries(
      Object.keys(DEFAULT_VISIBILITY).map((k) => [k, false]),
    ) as unknown as GaugeVisibility;
    setVisibility(allOff);
  }, []);

  return { visibility, toggle, showAll, hideAll, loaded };
}
