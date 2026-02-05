import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { ConnectionStatus } from '../hooks/useTelemetry';

interface StatusBarProps {
  status: ConnectionStatus;
  isRaceOn: boolean;
}

export default function StatusBar({ status, isRaceOn }: StatusBarProps) {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (status === 'connected' && isRaceOn) {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 0.3, duration: 800, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        ]),
      );
      loop.start();
      return () => loop.stop();
    } else {
      pulseAnim.setValue(1);
    }
  }, [status, isRaceOn]);

  const getStatusColor = () => {
    if (status === 'connected' && isRaceOn) return '#00F0FF';
    if (status === 'connected') return '#FFB800';
    if (status === 'connecting') return '#FF8C00';
    return '#FF3D71';
  };

  const getStatusText = () => {
    if (status === 'connected' && isRaceOn) return 'LIVE';
    if (status === 'connected') return 'WAITING';
    if (status === 'connecting') return 'CONNECTING';
    return 'OFFLINE';
  };

  const color = getStatusColor();

  return (
    <View style={styles.container}>
      {/* Dot glow */}
      <View style={styles.dotWrap}>
        <Animated.View
          style={[
            styles.dotGlow,
            { backgroundColor: color, opacity: pulseAnim },
          ]}
        />
        <View style={[styles.dot, { backgroundColor: color }]} />
      </View>
      <Text style={[styles.text, { color }]}>
        {getStatusText()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#0a0b1e',
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#151830',
  },
  dotWrap: {
    width: 10,
    height: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotGlow: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    opacity: 0.3,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  text: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
});
