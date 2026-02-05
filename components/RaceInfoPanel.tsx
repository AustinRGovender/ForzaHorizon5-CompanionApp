import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface RaceInfoPanelProps {
  isRaceOn: number;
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

function formatTime(seconds: number): string {
  if (seconds <= 0) return '--:--.---';
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toFixed(3).padStart(6, '0')}`;
}

const CLASS_NAMES: Record<number, string> = {
  0: 'D', 1: 'C', 2: 'B', 3: 'A', 4: 'S1', 5: 'S2', 6: 'X',
};

const CLASS_COLORS: Record<number, string> = {
  0: '#6B6B99', 1: '#00B0FF', 2: '#00E676', 3: '#FFB800',
  4: '#FF8C00', 5: '#FF5722', 6: '#FF3D71',
};

const DRIVETRAIN_NAMES: Record<number, string> = {
  0: 'FWD', 1: 'RWD', 2: 'AWD',
};

function InfoRow({ label, value, color, mono }: {
  label: string; value: string; color?: string; mono?: boolean;
}) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={[
        styles.infoValue,
        color ? { color } : undefined,
        mono ? { fontVariant: ['tabular-nums'] as any } : undefined,
      ]}>
        {value}
      </Text>
    </View>
  );
}

export default function RaceInfoPanel(p: RaceInfoPanelProps) {
  const classStr = CLASS_NAMES[p.carClass] ?? `?${p.carClass}`;
  const classColor = CLASS_COLORS[p.carClass] ?? '#6B6B99';
  const dtStr = DRIVETRAIN_NAMES[p.drivetrainType] ?? '?';

  return (
    <View style={styles.panel}>
      {/* Accent line */}
      <View style={styles.accentLine} />

      <View style={styles.titleRow}>
        <View style={styles.titleDot} />
        <Text style={styles.title}>RACE & CAR INFO</Text>
      </View>

      {/* Info grid */}
      <View style={styles.grid}>
        <View style={styles.col}>
          <InfoRow label="STATUS" value={p.isRaceOn ? 'RACE ON' : 'PAUSED'}
            color={p.isRaceOn ? '#00E676' : '#FF8C00'} />
          <InfoRow label="POSITION" value={p.racePosition > 0 ? `P${p.racePosition}` : '--'}
            color="#FFB800" />
          <InfoRow label="LAP" value={p.lapNumber > 0 ? String(p.lapNumber) : '--'} />
          <InfoRow label="CAR ID" value={p.carOrdinal > 0 ? String(p.carOrdinal) : '--'} />
        </View>
        <View style={styles.col}>
          <InfoRow label="CLASS" value={`${classStr} ${p.carPerformanceIndex}`} color={classColor} />
          <InfoRow label="DRIVE" value={dtStr} color="#00B0FF" />
          <InfoRow label="BEST" value={formatTime(p.bestLap)} color="#AA66FF" mono />
          <InfoRow label="LAST" value={formatTime(p.lastLap)} mono />
        </View>
      </View>

      {/* Divider */}
      <View style={styles.divider} />

      {/* Timing section */}
      <View style={styles.timingRow}>
        <View style={styles.timingBlock}>
          <Text style={styles.timingLabel}>CURRENT LAP</Text>
          <Text style={styles.timingValue}>{formatTime(p.currentLap)}</Text>
        </View>
        <View style={styles.timingDivider} />
        <View style={styles.timingBlock}>
          <Text style={styles.timingLabel}>RACE TIME</Text>
          <Text style={styles.timingValue}>{formatTime(p.currentRaceTime)}</Text>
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
    backgroundColor: '#AA66FF',
    opacity: 0.3,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 14,
  },
  titleDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#AA66FF',
  },
  title: {
    color: '#6B6B99',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 4,
  },
  grid: {
    flexDirection: 'row',
    gap: 12,
  },
  col: {
    flex: 1,
    gap: 8,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    color: '#3D3D66',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },
  infoValue: {
    color: '#C8CAE8',
    fontSize: 12,
    fontWeight: '800',
  },
  divider: {
    height: 1,
    backgroundColor: '#151830',
    marginVertical: 12,
    marginHorizontal: 4,
  },
  timingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timingBlock: {
    flex: 1,
    alignItems: 'center',
  },
  timingDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#151830',
  },
  timingLabel: {
    color: '#3D3D66',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 4,
  },
  timingValue: {
    color: '#E8EAFF',
    fontSize: 18,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
    letterSpacing: 0.5,
  },
});
