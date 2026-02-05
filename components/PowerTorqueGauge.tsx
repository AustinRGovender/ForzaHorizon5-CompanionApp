import React, { useRef } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Svg, {
    Circle,
    Defs,
    G,
    LinearGradient,
    Path,
    Rect,
    Stop,
    Text as SvgText,
} from 'react-native-svg';

interface PowerTorqueGaugeProps {
  powerHP: number;
  torque: number;
}

const HP_TO_KW = 0.7457;
const START_ANGLE = 180;
const END_ANGLE = 360;
const SWEEP = END_ANGLE - START_ANGLE;

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y}`;
}

export default function PowerTorqueGauge({ powerHP, torque }: PowerTorqueGaugeProps) {
  const { width: screenW, height: screenH } = useWindowDimensions();
  const isLandscape = screenW > screenH;

  const GAUGE_W = isLandscape
    ? Math.min(screenH * 0.32, screenW * 0.38, 320)
    : Math.min(screenW * 0.88, 360);
  const ARC_SIZE = GAUGE_W * 0.48;
  const ARC_R = ARC_SIZE * 0.38;
  const ARC_STROKE = ARC_SIZE * 0.065;

  const powerKW = Math.round(powerHP * HP_TO_KW);

  const peakPowerRef = useRef(1);
  const peakTorqueRef = useRef(1);
  if (powerKW > peakPowerRef.current) peakPowerRef.current = powerKW;
  if (torque > peakTorqueRef.current) peakTorqueRef.current = torque;

  const niceMax = (val: number) => {
    if (val <= 0) return 100;
    const mag = Math.pow(10, Math.floor(Math.log10(val)));
    return Math.ceil(val / mag) * mag;
  };

  const maxPower = niceMax(peakPowerRef.current);
  const maxTorque = niceMax(peakTorqueRef.current);
  const powerPct = Math.min(powerKW / maxPower, 1);
  const torquePct = Math.min(torque / maxTorque, 1);

  const renderMiniArc = (
    label: string,
    value: number,
    unit: string,
    pct: number,
    max: number,
    gradId: string,
    color1: string,
    color2: string,
    glowColor: string,
    cx: number,
  ) => {
    const cy = ARC_SIZE * 0.48;
    const endAngle = START_ANGLE + pct * SWEEP;
    const fs = {
      value: Math.max(13, ARC_SIZE * 0.15),
      unit: Math.max(8, ARC_SIZE * 0.06),
      label: Math.max(7, ARC_SIZE * 0.055),
      max: Math.max(6, ARC_SIZE * 0.045),
    };

    return (
      <G>
        <Defs>
          <LinearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <Stop offset="0%" stopColor={color1} />
            <Stop offset="100%" stopColor={color2} />
          </LinearGradient>
        </Defs>

        {/* Decorative outer ring */}
        <Circle cx={cx} cy={cy} r={ARC_R + ARC_STROKE / 2 + 4}
          stroke="#151830" strokeWidth={0.5} fill="none" opacity={0.6} />

        {/* Background arc */}
        <Path
          d={describeArc(cx, cy, ARC_R, START_ANGLE, END_ANGLE)}
          stroke="#0d1025"
          strokeWidth={ARC_STROKE}
          fill="none"
          strokeLinecap="round"
        />

        {/* Glow bloom */}
        {pct > 0.01 && (
          <Path
            d={describeArc(cx, cy, ARC_R, START_ANGLE, endAngle)}
            stroke={glowColor}
            strokeWidth={ARC_STROKE + 12}
            fill="none"
            strokeLinecap="round"
            opacity={0.08}
          />
        )}

        {/* Value arc */}
        {pct > 0.01 && (
          <Path
            d={describeArc(cx, cy, ARC_R, START_ANGLE, endAngle)}
            stroke={`url(#${gradId})`}
            strokeWidth={ARC_STROKE}
            fill="none"
            strokeLinecap="round"
          />
        )}

        {/* Inner bright core */}
        {pct > 0.01 && (
          <Path
            d={describeArc(cx, cy, ARC_R, START_ANGLE, endAngle)}
            stroke="#fff"
            strokeWidth={ARC_STROKE * 0.2}
            fill="none"
            strokeLinecap="round"
            opacity={0.1}
          />
        )}

        {/* Label */}
        <SvgText
          x={cx} y={cy - ARC_R - ARC_STROKE - 6}
          fill="#4a4d77"
          fontSize={fs.label}
          fontWeight="700"
          textAnchor="middle"
          alignmentBaseline="baseline"
          letterSpacing={2}
        >
          {label}
        </SvgText>

        {/* Value */}
        <SvgText
          x={cx} y={cy - ARC_SIZE * 0.02}
          fill="#E8EAFF"
          fontSize={fs.value}
          fontWeight="800"
          textAnchor="middle"
          alignmentBaseline="central"
        >
          {value}
        </SvgText>

        {/* Unit */}
        <SvgText
          x={cx} y={cy + ARC_SIZE * 0.1}
          fill="#4a4d77"
          fontSize={fs.unit}
          fontWeight="600"
          textAnchor="middle"
          alignmentBaseline="central"
        >
          {unit}
        </SvgText>

        {/* Peak */}
        <SvgText
          x={cx} y={cy + ARC_SIZE * 0.22}
          fill="#2a2d55"
          fontSize={fs.max}
          fontWeight="600"
          textAnchor="middle"
          alignmentBaseline="central"
          letterSpacing={1}
        >
          PEAK {max}
        </SvgText>
      </G>
    );
  };

  const svgH = ARC_SIZE * 0.82;

  return (
    <View style={styles.container}>
      <Svg width={GAUGE_W} height={svgH} viewBox={`0 0 ${GAUGE_W} ${svgH}`}>
        {renderMiniArc('POWER', powerKW, 'kW', powerPct, maxPower, 'pwrGrad',
          '#00B0FF', '#00F0FF', '#00B0FF', GAUGE_W * 0.25)}
        {renderMiniArc('TORQUE', Math.round(torque), 'N·m', torquePct, maxTorque, 'trqGrad',
          '#FF8C00', '#FFB800', '#FF8C00', GAUGE_W * 0.75)}

        {/* Center divider */}
        <Rect x={GAUGE_W / 2 - 0.5} y={svgH * 0.1}
          width={1} height={svgH * 0.8}
          fill="#151830" opacity={0.5} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
