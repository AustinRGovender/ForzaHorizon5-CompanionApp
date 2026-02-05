import React from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

interface ShiftLightProps {
  rpmPercent: number;
  shiftLightOn: boolean;
}

const LED_COUNT = 15;

const LED_COLORS = [
  '#00F0FF', '#00F0FF', '#00F0FF', '#00E676',
  '#00E676', '#00E676', '#FFB800', '#FFB800',
  '#FF8C00', '#FF8C00', '#FF5722',
  '#FF3D71', '#FF3D71', '#FF0040', '#FF0040',
];

/**
 * Premium horizontal LED shift indicator bar.
 * Rounded-rect LEDs with multi-layer neon glow.
 */
export default function ShiftLight({ rpmPercent, shiftLightOn }: ShiftLightProps) {
  const { width: screenW } = useWindowDimensions();
  const maxBarW = Math.min(screenW - 40, 600);
  const LED_W = Math.min(Math.floor((maxBarW - (LED_COUNT - 1) * 5) / LED_COUNT), 28);
  const LED_H = Math.round(LED_W * 0.55);
  const activeLeds = Math.round(rpmPercent * LED_COUNT);

  return (
    <View style={styles.housing}>
      <View style={styles.container}>
        {Array.from({ length: LED_COUNT }).map((_, i) => {
          const isActive = shiftLightOn || i < activeLeds;
          const color = shiftLightOn ? '#FF0040' : LED_COLORS[i];
          const flashOff = shiftLightOn && Date.now() % 350 < 175;

          return (
            <View key={i} style={styles.ledSlot}>
              {/* Outer glow bloom */}
              {isActive && !flashOff && (
                <View
                  style={[
                    styles.ledBloom,
                    {
                      backgroundColor: color,
                      width: LED_W + 16,
                      height: LED_H + 16,
                      borderRadius: (LED_H + 16) / 2,
                      opacity: 0.2,
                    },
                  ]}
                />
              )}
              {/* Mid glow */}
              {isActive && !flashOff && (
                <View
                  style={[
                    styles.ledBloom,
                    {
                      backgroundColor: color,
                      width: LED_W + 8,
                      height: LED_H + 8,
                      borderRadius: (LED_H + 8) / 2,
                      opacity: 0.35,
                    },
                  ]}
                />
              )}
              {/* LED body */}
              <View
                style={[
                  styles.led,
                  {
                    width: LED_W,
                    height: LED_H,
                    borderRadius: LED_H / 2,
                    backgroundColor: isActive && !flashOff ? color : '#080a18',
                    borderColor: isActive && !flashOff ? color : '#151830',
                    opacity: isActive && !flashOff ? 1 : 0.4,
                  },
                ]}
              >
                {/* Inner highlight */}
                {isActive && !flashOff && (
                  <View
                    style={[
                      styles.ledHighlight,
                      {
                        width: LED_W * 0.6,
                        height: LED_H * 0.3,
                        borderRadius: LED_H * 0.15,
                        backgroundColor: '#fff',
                      },
                    ]}
                  />
                )}
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  housing: {
    backgroundColor: '#08091a',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#151830',
    paddingVertical: 10,
    paddingHorizontal: 8,
    marginHorizontal: 4,
  },
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 5,
  },
  ledSlot: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ledBloom: {
    position: 'absolute',
  },
  led: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 2,
    overflow: 'hidden',
  },
  ledHighlight: {
    opacity: 0.25,
  },
});
