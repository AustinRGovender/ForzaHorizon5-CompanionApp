import React, { useRef } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Svg, {
    Circle,
    Defs,
    G,
    LinearGradient,
    Path,
    Stop,
    Text as SvgText,
} from 'react-native-svg';

interface BoostGaugeProps {
  boost: number;
}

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

export default function BoostGauge({ boost }: BoostGaugeProps) {
  const { width: screenW, height: screenH } = useWindowDimensions();
  const isLandscape = screenW > screenH;

  const GAUGE_W = isLandscape
    ? Math.min(screenH * 0.24, 190)
    : Math.min(screenW * 0.46, 190);
  const CX = GAUGE_W / 2;
  const CY = GAUGE_W * 0.48;
  const ARC_R = GAUGE_W * 0.36;
  const ARC_STROKE = GAUGE_W * 0.07;

  const boostPSI = Math.max(0, boost);

  const peakRef = useRef(1);
  if (boostPSI > peakRef.current) peakRef.current = boostPSI;

  const niceMax = (val: number) => {
    if (val <= 1) return 5;
    if (val <= 5) return Math.ceil(val);
    const step = val <= 20 ? 5 : 10;
    return Math.ceil(val / step) * step;
  };

  const maxBoost = niceMax(peakRef.current);
  const pct = Math.min(boostPSI / maxBoost, 1);
  const endAngle = START_ANGLE + pct * SWEEP;

  const fs = {
    value: Math.max(14, GAUGE_W * 0.16),
    unit: Math.max(8, GAUGE_W * 0.06),
    label: Math.max(7, GAUGE_W * 0.055),
    peak: Math.max(6, GAUGE_W * 0.045),
    tick: Math.max(6, GAUGE_W * 0.045),
  };

  const ticks: { angle: number; label: string }[] = [];
  const tickCount = maxBoost <= 5 ? maxBoost : Math.min(5, Math.ceil(maxBoost / 5));
  const tickStep = maxBoost / tickCount;
  for (let i = 0; i <= tickCount; i++) {
    const val = Math.round(i * tickStep);
    const a = START_ANGLE + (val / maxBoost) * SWEEP;
    ticks.push({ angle: a, label: String(val) });
  }

  const svgH = GAUGE_W * 0.72;

  return (
    <View style={styles.container}>
      <Svg width={GAUGE_W} height={svgH} viewBox={`0 0 ${GAUGE_W} ${svgH}`}>
        <Defs>
          <LinearGradient id="boostGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <Stop offset="0%" stopColor="#0077CC" />
            <Stop offset="50%" stopColor="#00B0FF" />
            <Stop offset="100%" stopColor="#00F0FF" />
          </LinearGradient>
        </Defs>

        {/* Decorative ring */}
        <Circle cx={CX} cy={CY} r={ARC_R + ARC_STROKE / 2 + 4}
          stroke="#151830" strokeWidth={0.5} fill="none" opacity={0.6} />

        {/* Background arc */}
        <Path
          d={describeArc(CX, CY, ARC_R, START_ANGLE, END_ANGLE)}
          stroke="#0d1025"
          strokeWidth={ARC_STROKE}
          fill="none"
          strokeLinecap="round"
        />

        {/* Bloom glow */}
        {pct > 0.01 && (
          <Path
            d={describeArc(CX, CY, ARC_R, START_ANGLE, endAngle)}
            stroke="#00B0FF"
            strokeWidth={ARC_STROKE + 12}
            fill="none"
            strokeLinecap="round"
            opacity={0.08}
          />
        )}

        {/* Value arc */}
        {pct > 0.01 && (
          <Path
            d={describeArc(CX, CY, ARC_R, START_ANGLE, endAngle)}
            stroke="url(#boostGrad)"
            strokeWidth={ARC_STROKE}
            fill="none"
            strokeLinecap="round"
          />
        )}

        {/* Inner bright */}
        {pct > 0.01 && (
          <Path
            d={describeArc(CX, CY, ARC_R, START_ANGLE, endAngle)}
            stroke="#fff"
            strokeWidth={ARC_STROKE * 0.2}
            fill="none"
            strokeLinecap="round"
            opacity={0.1}
          />
        )}

        {/* Tick labels */}
        {ticks.map((tick, i) => {
          const pt = polarToCartesian(CX, CY, ARC_R + ARC_STROKE / 2 + GAUGE_W * 0.06, tick.angle);
          return (
            <G key={i}>
              <SvgText
                x={pt.x} y={pt.y}
                fill="#3D3D66"
                fontSize={fs.tick}
                fontWeight="600"
                textAnchor="middle"
                alignmentBaseline="central"
              >
                {tick.label}
              </SvgText>
            </G>
          );
        })}

        {/* Label */}
        <SvgText
          x={CX} y={CY - ARC_R - ARC_STROKE - 4}
          fill="#4a4d77"
          fontSize={fs.label}
          fontWeight="700"
          textAnchor="middle"
          alignmentBaseline="baseline"
          letterSpacing={2}
        >
          BOOST
        </SvgText>

        {/* Value */}
        <SvgText
          x={CX} y={CY - GAUGE_W * 0.02}
          fill="#E8EAFF"
          fontSize={fs.value}
          fontWeight="800"
          textAnchor="middle"
          alignmentBaseline="central"
        >
          {boostPSI.toFixed(1)}
        </SvgText>

        {/* Unit */}
        <SvgText
          x={CX} y={CY + GAUGE_W * 0.1}
          fill="#4a4d77"
          fontSize={fs.unit}
          fontWeight="600"
          textAnchor="middle"
          alignmentBaseline="central"
        >
          PSI
        </SvgText>

        {/* Peak */}
        <SvgText
          x={CX} y={CY + GAUGE_W * 0.22}
          fill="#2a2d55"
          fontSize={fs.peak}
          fontWeight="600"
          textAnchor="middle"
          alignmentBaseline="central"
          letterSpacing={1}
        >
          PEAK {peakRef.current.toFixed(1)}
        </SvgText>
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
