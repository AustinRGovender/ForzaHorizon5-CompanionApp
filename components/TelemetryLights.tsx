import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface IndicatorLightProps {
  label: string;
  active: boolean;
  activeColor: string;
  glowColor: string;
}

function IndicatorLight({ label, active, activeColor, glowColor }: IndicatorLightProps) {
  return (
    <View style={[styles.indicator, active && { borderColor: activeColor + '44' }]}>
      {/* Background glow */}
      {active && (
        <View style={[styles.glowBg, { backgroundColor: glowColor, opacity: 0.06 }]} />
      )}

      {/* Light ring */}
      <View style={[styles.ringOuter, { borderColor: active ? activeColor + '33' : '#151830' }]}>
        <View style={[styles.ringInner, {
          backgroundColor: active ? activeColor : '#0a0c1e',
          shadowColor: active ? activeColor : 'transparent',
          shadowOpacity: active ? 0.8 : 0,
          shadowRadius: active ? 12 : 0,
          shadowOffset: { width: 0, height: 0 },
        }]}>
          {active && <View style={[styles.ringHighlight, { backgroundColor: '#fff' }]} />}
        </View>
      </View>

      <Text style={[styles.label, { color: active ? activeColor : '#2a2d55' }]}>
        {label}
      </Text>
    </View>
  );
}

interface TelemetryLightsProps {
  absActive: boolean;
  espActive: boolean;
}

export default function TelemetryLights({ absActive, espActive }: TelemetryLightsProps) {
  return (
    <View style={styles.container}>
      <IndicatorLight
        label="ABS"
        active={absActive}
        activeColor="#FFB800"
        glowColor="#FFB800"
      />
      <IndicatorLight
        label="ESP"
        active={espActive}
        activeColor="#00F0FF"
        glowColor="#00F0FF"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 6,
  },
  indicator: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#08091a',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#151830',
    paddingHorizontal: 28,
    paddingVertical: 14,
    minWidth: 100,
    overflow: 'hidden',
  },
  glowBg: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 16,
  },
  ringOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  ringInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  ringHighlight: {
    width: 6,
    height: 3,
    borderRadius: 1.5,
    opacity: 0.35,
    marginTop: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 4,
  },
});
