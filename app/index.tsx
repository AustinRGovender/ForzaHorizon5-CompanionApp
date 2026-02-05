import BoostGauge from '@/components/BoostGauge';
import DrivingInputsPanel from '@/components/DrivingInputsPanel';
import FuelGauge from '@/components/FuelGauge';
import PowerTorqueGauge from '@/components/PowerTorqueGauge';
import RaceInfoPanel from '@/components/RaceInfoPanel';
import RevGauge from '@/components/RevGauge';
import SettingsModal from '@/components/SettingsModal';
import ShiftLight from '@/components/ShiftLight';
import ConnectionStatus from '@/components/StatusBar';
import SuspensionWheelPanel from '@/components/SuspensionWheelPanel';
import TelemetryLights from '@/components/TelemetryLights';
import TireStatsPanel from '@/components/TireStatsPanel';
import { useGaugeVisibility } from '@/hooks/useGaugeVisibility';
import { useTelemetry } from '@/hooks/useTelemetry';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Index() {
  const { telemetry, status } = useTelemetry();
  const { visibility, toggle, showAll, hideAll } = useGaugeVisibility();
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Force re-render for shift light flash animation
  const flashInterval = useRef<ReturnType<typeof setInterval>>();
  const [, forceUpdate] = React.useReducer((x: number) => x + 1, 0);

  useEffect(() => {
    if (telemetry.shiftLightOn) {
      flashInterval.current = setInterval(forceUpdate, 150);
    } else {
      clearInterval(flashInterval.current);
    }
    return () => clearInterval(flashInterval.current);
  }, [telemetry.shiftLightOn]);

  // Rev limiter red screen flash
  const atRevLimiter = telemetry.rpmPercent >= 0.95;
  const revFlashOpacity = useRef(new Animated.Value(0)).current;
  const revFlashLoop = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (atRevLimiter) {
      revFlashLoop.current = Animated.sequence([
        Animated.timing(revFlashOpacity, { toValue: 1, duration: 60, useNativeDriver: true }),
        Animated.timing(revFlashOpacity, { toValue: 0, duration: 60, useNativeDriver: true }),
        Animated.loop(
          Animated.sequence([
            Animated.timing(revFlashOpacity, { toValue: 0.6, duration: 80, useNativeDriver: true }),
            Animated.timing(revFlashOpacity, { toValue: 0, duration: 80, useNativeDriver: true }),
          ]),
        ),
      ]);
      revFlashLoop.current.start();
    } else {
      revFlashLoop.current?.stop();
      revFlashOpacity.setValue(0);
    }
    return () => revFlashLoop.current?.stop();
  }, [atRevLimiter]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#050510" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top bar: status + settings */}
        <View style={styles.topBar}>
          <ConnectionStatus
            status={status}
            isRaceOn={telemetry.isRaceOn === 1}
          />
          <Pressable
            onPress={() => setSettingsOpen(true)}
            style={styles.settingsBtn}
          >
            <Text style={styles.settingsIcon}>⚙</Text>
          </Pressable>
        </View>

        {/* Shift light LEDs */}
        {visibility.shiftLight && (
          <View style={styles.section}>
            <ShiftLight
              rpmPercent={telemetry.rpmPercent}
              shiftLightOn={telemetry.shiftLightOn}
            />
          </View>
        )}

        {/* Main rev gauge */}
        {visibility.revGauge && (
          <View style={styles.gaugeCenter}>
            <RevGauge
              currentRpm={telemetry.currentEngineRpm}
              maxRpm={telemetry.engineMaxRpm}
              idleRpm={telemetry.engineIdleRpm}
              rpmPercent={telemetry.rpmPercent}
              gearDisplay={telemetry.gearDisplay}
              speedKmh={telemetry.speedKmh}
              powerHP={telemetry.powerHP}
              torque={telemetry.torque}
              boost={telemetry.boost}
            />
          </View>
        )}

        {/* ABS / ESP indicator lights */}
        {visibility.absEsp && (
          <View style={styles.section}>
            <TelemetryLights
              absActive={telemetry.absActive}
              espActive={telemetry.espActive}
            />
          </View>
        )}

        {/* Power, Torque, Boost & Fuel gauges */}
        {(visibility.powerTorque || visibility.boost || visibility.fuel) && (
          <View style={styles.miniGaugeCard}>
            <View style={styles.miniGaugeRow}>
              {visibility.powerTorque && (
                <PowerTorqueGauge
                  powerHP={telemetry.powerHP}
                  torque={telemetry.torque}
                />
              )}
              {visibility.boost && telemetry.boost > 0 && (
                <BoostGauge boost={telemetry.boost} />
              )}
              {visibility.fuel && (
                <FuelGauge fuel={telemetry.fuel} />
              )}
            </View>
          </View>
        )}

        {/* Driving Inputs */}
        {visibility.drivingInputs && (
          <View style={styles.panelWrap}>
            <DrivingInputsPanel
              accel={telemetry.accel}
              brake={telemetry.brake}
              clutch={telemetry.clutch}
              steer={telemetry.steer}
              handBrake={telemetry.handBrake}
            />
          </View>
        )}

        {/* Tire Stats */}
        {visibility.tireStats && (
          <View style={styles.panelWrap}>
            <TireStatsPanel
              tireTempFL={telemetry.tireTempFL}
              tireTempFR={telemetry.tireTempFR}
              tireTempRL={telemetry.tireTempRL}
              tireTempRR={telemetry.tireTempRR}
              tireSlipRatioFL={telemetry.tireSlipRatioFL}
              tireSlipRatioFR={telemetry.tireSlipRatioFR}
              tireSlipRatioRL={telemetry.tireSlipRatioRL}
              tireSlipRatioRR={telemetry.tireSlipRatioRR}
              tireSlipAngleFL={telemetry.tireSlipAngleFL}
              tireSlipAngleFR={telemetry.tireSlipAngleFR}
              tireSlipAngleRL={telemetry.tireSlipAngleRL}
              tireSlipAngleRR={telemetry.tireSlipAngleRR}
            />
          </View>
        )}

        {/* Suspension & Wheels */}
        {visibility.suspensionWheels && (
          <View style={styles.panelWrap}>
            <SuspensionWheelPanel
              suspensionTravelFL={telemetry.suspensionTravelFL}
              suspensionTravelFR={telemetry.suspensionTravelFR}
              suspensionTravelRL={telemetry.suspensionTravelRL}
              suspensionTravelRR={telemetry.suspensionTravelRR}
              wheelSpeedFL={telemetry.wheelSpeedFL}
              wheelSpeedFR={telemetry.wheelSpeedFR}
              wheelSpeedRL={telemetry.wheelSpeedRL}
              wheelSpeedRR={telemetry.wheelSpeedRR}
            />
          </View>
        )}

        {/* Race & Car Info */}
        {visibility.raceInfo && (
          <View style={styles.panelWrap}>
            <RaceInfoPanel
              isRaceOn={telemetry.isRaceOn}
              currentLap={telemetry.currentLap}
              bestLap={telemetry.bestLap}
              lastLap={telemetry.lastLap}
              currentRaceTime={telemetry.currentRaceTime}
              lapNumber={telemetry.lapNumber}
              racePosition={telemetry.racePosition}
              carOrdinal={telemetry.carOrdinal}
              carClass={telemetry.carClass}
              carPerformanceIndex={telemetry.carPerformanceIndex}
              drivetrainType={telemetry.drivetrainType}
            />
          </View>
        )}

        {/* Bottom spacer */}
        <View style={{ height: 20 }} />
      </ScrollView>

      {/* Rev limiter red flash overlay */}
      <Animated.View
        pointerEvents="none"
        style={[styles.revFlash, { opacity: revFlashOpacity }]}
      />

      {/* Settings modal */}
      <SettingsModal
        visible={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        visibility={visibility}
        onToggle={toggle}
        onShowAll={showAll}
        onHideAll={hideAll}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#050510',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  topBar: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  settingsBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#0a0b1e',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#151830',
  },
  settingsIcon: {
    color: '#6B6B99',
    fontSize: 18,
  },
  section: {
    flexShrink: 0,
    marginVertical: 4,
  },
  gaugeCenter: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 2,
  },
  miniGaugeCard: {
    width: '100%',
    backgroundColor: '#08091a',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#151830',
    paddingVertical: 8,
    paddingHorizontal: 4,
    marginVertical: 6,
    overflow: 'hidden',
  },
  miniGaugeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    flexWrap: 'wrap',
  },
  panelWrap: {
    width: '100%',
  },
  revFlash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#FF0040',
  },
});
