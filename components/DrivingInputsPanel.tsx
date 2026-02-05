import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface DrivingInputsPanelProps {
  accel: number;
  brake: number;
  clutch: number;
  steer: number;
  handBrake: number;
}

function InputBar({ label, pct, color, icon }: {
  label: string; pct: number; color: string; icon: string;
}) {
  return (
    <View style={styles.inputRow}>
      <View style={styles.labelGroup}>
        <Text style={[styles.inputIcon, { color }]}>{icon}</Text>
        <Text style={styles.inputLabel}>{label}</Text>
      </View>
      <View style={styles.barBg}>
        <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: color }]} />
        <View style={[styles.barGlow, { width: `${pct}%`, backgroundColor: color }]} />
      </View>
      <Text style={[styles.inputVal, { color: pct > 0 ? color : '#2a2d55' }]}>
        {Math.round(pct)}%
      </Text>
    </View>
  );
}

export default function DrivingInputsPanel({
  accel, brake, clutch, steer, handBrake,
}: DrivingInputsPanelProps) {
  const accelPct = (accel / 255) * 100;
  const brakePct = (brake / 255) * 100;
  const clutchPct = (clutch / 255) * 100;
  const handBrakePct = (handBrake / 255) * 100;
  const steerPct = (steer / 127) * 100;

  return (
    <View style={styles.panel}>
      {/* Top accent */}
      <View style={styles.accentLine} />

      <View style={styles.titleRow}>
        <View style={styles.titleDot} />
        <Text style={styles.title}>DRIVING INPUTS</Text>
      </View>

      <View style={styles.inputs}>
        <InputBar label="THR" pct={accelPct} color="#00E676" icon="▸" />
        <InputBar label="BRK" pct={brakePct} color="#FF3D71" icon="■" />
        <InputBar label="CLT" pct={clutchPct} color="#00B0FF" icon="◐" />
        <InputBar label="HBR" pct={handBrakePct} color="#FF8C00" icon="◈" />
      </View>

      {/* Divider */}
      <View style={styles.divider} />

      {/* Steering */}
      <View style={styles.steerSection}>
        <View style={styles.steerHeader}>
          <Text style={styles.steerLabel}>STEERING</Text>
          <Text style={[styles.steerVal, {
            color: Math.abs(steerPct) > 50 ? '#FFB800' : '#6B6B99',
          }]}>
            {steerPct > 1 ? 'R' : steerPct < -1 ? 'L' : '·'} {Math.abs(Math.round(steerPct))}%
          </Text>
        </View>
        <View style={styles.steerBarBg}>
          {/* Center mark */}
          <View style={styles.steerCenter} />
          {/* Quarter marks */}
          <View style={[styles.steerQuarter, { left: '25%' }]} />
          <View style={[styles.steerQuarter, { left: '75%' }]} />
          {/* Fill */}
          <View style={[
            styles.steerFill,
            steerPct >= 0
              ? { left: '50%', width: `${Math.min(Math.abs(steerPct), 100) / 2}%` }
              : { right: '50%', width: `${Math.min(Math.abs(steerPct), 100) / 2}%` },
          ]} />
          {/* Glow */}
          <View style={[
            styles.steerGlow,
            steerPct >= 0
              ? { left: '50%', width: `${Math.min(Math.abs(steerPct), 100) / 2}%` }
              : { right: '50%', width: `${Math.min(Math.abs(steerPct), 100) / 2}%` },
          ]} />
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
    backgroundColor: '#00F0FF',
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
    backgroundColor: '#00F0FF',
  },
  title: {
    color: '#6B6B99',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 4,
  },
  inputs: {
    gap: 8,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  labelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    width: 44,
  },
  inputIcon: {
    fontSize: 8,
    fontWeight: '800',
  },
  inputLabel: {
    color: '#4a4d77',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  barBg: {
    flex: 1,
    height: 10,
    backgroundColor: '#0d1025',
    borderRadius: 5,
    overflow: 'hidden',
  },
  barFill: {
    height: 10,
    borderRadius: 5,
  },
  barGlow: {
    position: 'absolute',
    top: -3,
    left: 0,
    height: 16,
    borderRadius: 8,
    opacity: 0.1,
  },
  inputVal: {
    fontSize: 10,
    fontWeight: '700',
    width: 38,
    textAlign: 'right',
  },
  divider: {
    height: 1,
    backgroundColor: '#151830',
    marginVertical: 10,
    marginHorizontal: 4,
  },
  steerSection: {
    gap: 6,
  },
  steerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  steerLabel: {
    color: '#3D3D66',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 2,
  },
  steerVal: {
    fontSize: 11,
    fontWeight: '700',
  },
  steerBarBg: {
    height: 10,
    backgroundColor: '#0d1025',
    borderRadius: 5,
    overflow: 'hidden',
    position: 'relative',
  },
  steerCenter: {
    position: 'absolute',
    left: '50%',
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: '#2a2d55',
    marginLeft: -1,
  },
  steerQuarter: {
    position: 'absolute',
    top: 2,
    bottom: 2,
    width: 1,
    backgroundColor: '#151830',
  },
  steerFill: {
    position: 'absolute',
    top: 0,
    height: 10,
    backgroundColor: '#FFB800',
    borderRadius: 5,
  },
  steerGlow: {
    position: 'absolute',
    top: -3,
    height: 16,
    backgroundColor: '#FFB800',
    borderRadius: 8,
    opacity: 0.1,
  },
});
