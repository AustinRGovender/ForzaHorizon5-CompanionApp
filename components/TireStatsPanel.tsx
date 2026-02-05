import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface TireStatsPanelProps {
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
}

function tempColor(t: number): string {
  if (t < 60) return '#00B0FF';
  if (t < 85) return '#00E676';
  if (t < 110) return '#FFB800';
  return '#FF3D71';
}

function slipColor(v: number): string {
  const abs = Math.abs(v);
  if (abs < 0.1) return '#00E676';
  if (abs < 0.3) return '#FFB800';
  return '#FF3D71';
}

function TireCorner({ label, temp, slipR, slipA }: {
  label: string; temp: number; slipR: number; slipA: number;
}) {
  const tc = tempColor(temp);
  return (
    <View style={styles.corner}>
      {/* Accent line top */}
      <View style={[styles.cornerAccent, { backgroundColor: tc }]} />

      <View style={styles.cornerHeader}>
        <Text style={styles.cornerLabel}>{label}</Text>
        <Text style={[styles.temp, { color: tc }]}>{temp}°</Text>
      </View>

      {/* Slip Ratio */}
      <View style={styles.slipRow}>
        <Text style={styles.slipLabel}>SR</Text>
        <View style={styles.slipBarBg}>
          <View style={[styles.slipBar, {
            width: `${Math.min(Math.abs(slipR) * 100, 100)}%`,
            backgroundColor: slipColor(slipR),
          }]} />
          {/* Glow overlay */}
          <View style={[styles.slipBarGlow, {
            width: `${Math.min(Math.abs(slipR) * 100, 100)}%`,
            backgroundColor: slipColor(slipR),
          }]} />
        </View>
        <Text style={[styles.slipVal, { color: slipColor(slipR) }]}>
          {slipR.toFixed(2)}
        </Text>
      </View>

      {/* Slip Angle */}
      <View style={styles.slipRow}>
        <Text style={styles.slipLabel}>SA</Text>
        <View style={styles.slipBarBg}>
          <View style={[styles.slipBar, {
            width: `${Math.min(Math.abs(slipA) * 50, 100)}%`,
            backgroundColor: slipColor(slipA),
          }]} />
          <View style={[styles.slipBarGlow, {
            width: `${Math.min(Math.abs(slipA) * 50, 100)}%`,
            backgroundColor: slipColor(slipA),
          }]} />
        </View>
        <Text style={[styles.slipVal, { color: slipColor(slipA) }]}>
          {slipA.toFixed(2)}
        </Text>
      </View>
    </View>
  );
}

export default function TireStatsPanel(p: TireStatsPanelProps) {
  return (
    <View style={styles.panel}>
      {/* Top accent line */}
      <View style={styles.accentLine} />

      <View style={styles.titleRow}>
        <View style={styles.titleDot} />
        <Text style={styles.title}>TIRES</Text>
      </View>

      <View style={styles.grid}>
        <View style={styles.row}>
          <TireCorner label="FL" temp={p.tireTempFL} slipR={p.tireSlipRatioFL} slipA={p.tireSlipAngleFL} />
          <TireCorner label="FR" temp={p.tireTempFR} slipR={p.tireSlipRatioFR} slipA={p.tireSlipAngleFR} />
        </View>
        <View style={styles.row}>
          <TireCorner label="RL" temp={p.tireTempRL} slipR={p.tireSlipRatioRL} slipA={p.tireSlipAngleRL} />
          <TireCorner label="RR" temp={p.tireTempRR} slipR={p.tireSlipRatioRR} slipA={p.tireSlipAngleRR} />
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
    backgroundColor: '#FFB800',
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
    backgroundColor: '#FFB800',
  },
  title: {
    color: '#6B6B99',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 4,
  },
  grid: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  corner: {
    flex: 1,
    backgroundColor: '#0a0c1e',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#12142a',
    overflow: 'hidden',
  },
  cornerAccent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    opacity: 0.4,
  },
  cornerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  cornerLabel: {
    color: '#4a4d77',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
  },
  temp: {
    fontSize: 20,
    fontWeight: '900',
  },
  slipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 3,
  },
  slipLabel: {
    color: '#3D3D66',
    fontSize: 9,
    fontWeight: '800',
    width: 18,
    letterSpacing: 1,
  },
  slipBarBg: {
    flex: 1,
    height: 5,
    backgroundColor: '#0d1025',
    borderRadius: 3,
    overflow: 'hidden',
  },
  slipBar: {
    height: 5,
    borderRadius: 3,
  },
  slipBarGlow: {
    position: 'absolute',
    top: -2,
    left: 0,
    height: 9,
    borderRadius: 5,
    opacity: 0.12,
  },
  slipVal: {
    fontSize: 9,
    fontWeight: '700',
    width: 34,
    textAlign: 'right',
  },
});
