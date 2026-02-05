import React from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Svg, {
    Circle,
    Defs,
    LinearGradient,
    Path,
    Stop,
    Text as SvgText,
} from 'react-native-svg';

interface FuelGaugeProps {
  fuel: number;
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

export default function FuelGauge({ fuel }: FuelGaugeProps) {
  const { width: screenW, height: screenH } = useWindowDimensions();
  const isLandscape = screenW > screenH;

  const GAUGE_W = isLandscape
    ? Math.min(screenH * 0.24, 190)
    : Math.min(screenW * 0.46, 190);
  const CX = GAUGE_W / 2;
  const CY = GAUGE_W * 0.48;
  const ARC_R = GAUGE_W * 0.36;
  const ARC_STROKE = GAUGE_W * 0.07;

  const pct = Math.min(Math.max(fuel, 0), 1);
  const endAngle = START_ANGLE + pct * SWEEP;
  const pctDisplay = Math.round(pct * 100);

  const getColor = () => {
    if (pct < 0.15) return '#FF3D71';
    if (pct < 0.30) return '#FF8C00';
    if (pct < 0.50) return '#FFB800';
    return '#00E676';
  };

  const getGradColors = (): [string, string] => {
    if (pct < 0.15) return ['#FF3D71', '#FF0040'];
    if (pct < 0.30) return ['#FF8C00', '#FF5722'];
    if (pct < 0.50) return ['#FFB800', '#FF8C00'];
    return ['#00E676', '#00CC66'];
  };

  const [gc1, gc2] = getGradColors();

  const fs = {
    value: Math.max(14, GAUGE_W * 0.16),
    unit: Math.max(8, GAUGE_W * 0.06),
    label: Math.max(7, GAUGE_W * 0.055),
    tick: Math.max(6, GAUGE_W * 0.045),
  };

  const ticks = [0, 25, 50, 75, 100].map((v) => ({
    angle: START_ANGLE + (v / 100) * SWEEP,
    label: String(v),
  }));

  const svgH = GAUGE_W * 0.72;

  return (
    <View style={styles.container}>
      <Svg width={GAUGE_W} height={svgH} viewBox={`0 0 ${GAUGE_W} ${svgH}`}>
        <Defs>
          <LinearGradient id="fuelGradDyn" x1="0%" y1="0%" x2="100%" y2="0%">
            <Stop offset="0%" stopColor={gc1} />
            <Stop offset="100%" stopColor={gc2} />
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

        {/* Glow bloom */}
        {pct > 0.01 && (
          <Path
            d={describeArc(CX, CY, ARC_R, START_ANGLE, endAngle)}
            stroke={getColor()}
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
            stroke={getColor()}
            strokeWidth={ARC_STROKE}
            fill="none"
            strokeLinecap="round"
          />
        )}

        {/* Inner bright core */}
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
            <SvgText
              key={i}
              x={pt.x} y={pt.y}
              fill="#3D3D66"
              fontSize={fs.tick}
              fontWeight="600"
              textAnchor="middle"
              alignmentBaseline="central"
            >
              {tick.label}
            </SvgText>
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
          FUEL
        </SvgText>

        {/* Value */}
        <SvgText
          x={CX} y={CY - GAUGE_W * 0.02}
          fill={pct < 0.15 ? '#FF3D71' : '#E8EAFF'}
          fontSize={fs.value}
          fontWeight="800"
          textAnchor="middle"
          alignmentBaseline="central"
        >
          {pctDisplay}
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
          %
        </SvgText>

        {/* Low fuel warning */}
        {pct < 0.15 && (
          <SvgText
            x={CX} y={CY + GAUGE_W * 0.22}
            fill="#FF3D71"
            fontSize={fs.tick}
            fontWeight="800"
            textAnchor="middle"
            alignmentBaseline="central"
            letterSpacing={2}
          >
            LOW
          </SvgText>
        )}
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
