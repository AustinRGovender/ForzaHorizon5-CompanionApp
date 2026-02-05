import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface SuspensionWheelPanelProps {
  suspensionTravelFL: number;
  suspensionTravelFR: number;
  suspensionTravelRL: number;
  suspensionTravelRR: number;
  wheelSpeedFL: number;
  wheelSpeedFR: number;
  wheelSpeedRL: number;
  wheelSpeedRR: number;
}

function SuspBar({ label, value }: { label: string; value: number }) {
  const pct = Math.min(Math.max(value, 0), 1) * 100;
  const color =
    pct > 85 ? '#FF3D71' :
    pct > 60 ? '#FFB800' :
    '#00E676';

  return (
    <View style={styles.barRow}>
      <Text style={styles.barLabel}>{label}</Text>
      <View style={styles.barBg}>
        <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: color }]} />
        <View style={[styles.barGlow, { width: `${pct}%`, backgroundColor: color }]} />
      </View>
      <Text style={[styles.barVal, { color }]}>{(value * 100).toFixed(0)}%</Text>
    </View>
  );
}

function WheelSpd({ label, radsPerSec }: { label: string; radsPerSec: number }) {
  const rpm = Math.abs(radsPerSec) * (60 / (2 * Math.PI));
  return (
    <View style={styles.barRow}>
      <Text style={styles.barLabel}>{label}</Text>
      <Text style={styles.wheelVal}>{Math.round(rpm)}</Text>
      <Text style={styles.wheelUnit}>RPM</Text>
    </View>
  );
}

export default function SuspensionWheelPanel(p: SuspensionWheelPanelProps) {
  return (
    <View style={styles.panel}>
      {/* Top accent */}
      <View style={styles.accentLine} />

      <View style={styles.titleRow}>
        <View style={styles.titleDot} />
        <Text style={styles.title}>SUSPENSION & WHEELS</Text>
      </View>

      {/* Suspension Travel */}
      <View style={styles.sectionHeader}>
        <View style={[styles.sectionDot, { backgroundColor: '#00E676' }]} />
        <Text style={styles.subtitle}>TRAVEL</Text>
      </View>
      <View style={styles.grid}>
        <View style={styles.col}>
          <SuspBar label="FL" value={p.suspensionTravelFL} />
          <SuspBar label="RL" value={p.suspensionTravelRL} />
        </View>
        <View style={styles.col}>
          <SuspBar label="FR" value={p.suspensionTravelFR} />
          <SuspBar label="RR" value={p.suspensionTravelRR} />
        </View>
      </View>

      {/* Divider */}
      <View style={styles.divider} />

      {/* Wheel Speed */}
      <View style={styles.sectionHeader}>
        <View style={[styles.sectionDot, { backgroundColor: '#00B0FF' }]} />
        <Text style={styles.subtitle}>WHEEL SPEED</Text>
      </View>
      <View style={styles.grid}>
        <View style={styles.col}>
          <WheelSpd label="FL" radsPerSec={p.wheelSpeedFL} />
          <WheelSpd label="RL" radsPerSec={p.wheelSpeedRL} />
        </View>
        <View style={styles.col}>
          <WheelSpd label="FR" radsPerSec={p.wheelSpeedFR} />
          <WheelSpd label="RR" radsPerSec={p.wheelSpeedRR} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: '#08091a',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#151830',
    padding: 14,
    marginBottom: 10,
    overflow: 'hidden',
  },
  accentLine: {
    position: 'absolute',
    top: 0,
    left: 16,
    right: 16,
    height: 1,
    backgroundColor: '#00E676',
    opacity: 0.3,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 12,
  },
  titleDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#00E676',
  },
  title: {
    color: '#6B6B99',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  sectionDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
  },
  subtitle: {
    color: '#3D3D66',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 2,
  },
  grid: {
    flexDirection: 'row',
    gap: 10,
  },
  col: {
    flex: 1,
    gap: 6,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  barLabel: {
    color: '#4a4d77',
    fontSize: 10,
    fontWeight: '800',
    width: 20,
    letterSpacing: 1,
  },
  barBg: {
    flex: 1,
    height: 7,
    backgroundColor: '#0d1025',
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: {
    height: 7,
    borderRadius: 4,
  },
  barGlow: {
    position: 'absolute',
    top: -2,
    left: 0,
    height: 11,
    borderRadius: 6,
    opacity: 0.1,
  },
  barVal: {
    fontSize: 10,
    fontWeight: '700',
    width: 32,
    textAlign: 'right',
  },
  wheelVal: {
    color: '#00B0FF',
    fontSize: 13,
    fontWeight: '800',
    flex: 1,
  },
  wheelUnit: {
    color: '#3D3D66',
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 1,
  },
  divider: {
    height: 1,
    backgroundColor: '#151830',
    marginVertical: 10,
    marginHorizontal: 4,
  },
});
