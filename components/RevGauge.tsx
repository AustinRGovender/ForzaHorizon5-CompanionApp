import React from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Svg, {
    Circle,
    Defs,
    G,
    LinearGradient,
    Path,
    Polygon,
    RadialGradient,
    Stop,
    Text as SvgText,
} from 'react-native-svg';

interface RevGaugeProps {
  currentRpm: number;
  maxRpm: number;
  idleRpm: number;
  rpmPercent: number;
  gearDisplay: string;
  speedKmh: number;
  powerHP: number;
  torque: number;
  boost: number;
}

const START_ANGLE = 135;
const END_ANGLE = 405;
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

function generateTicks(maxRpm: number) {
  const ticks: { angle: number; label: string; isRedline: boolean; isMajor: boolean }[] = [];
  const topRpm = Math.ceil(maxRpm / 1000) * 1000;
  const majorStep = topRpm <= 10000 ? 1000 : 2000;
  const minorStep = majorStep / 2;
  const redlineRpm = maxRpm * 0.85;

  for (let rpm = 0; rpm <= topRpm; rpm += minorStep) {
    const pct = rpm / maxRpm;
    const angle = START_ANGLE + pct * SWEEP;
    if (angle <= END_ANGLE + 1) {
      const isMajor = rpm % majorStep === 0;
      ticks.push({
        angle,
        label: isMajor ? String(rpm / 1000) : '',
        isRedline: rpm >= redlineRpm,
        isMajor,
      });
    }
  }
  return ticks;
}

export default function RevGauge({
  currentRpm, maxRpm, idleRpm, rpmPercent, gearDisplay, speedKmh,
}: RevGaugeProps) {
  const { width: screenW, height: screenH } = useWindowDimensions();
  const isLandscape = screenW > screenH;
  const GAUGE_SIZE = isLandscape
    ? Math.min(screenH * 0.62, screenW * 0.48, 420)
    : Math.min(screenW * 0.88, screenH * 0.50, 400);
  const SVG_HEIGHT = GAUGE_SIZE * 0.92;
  const CENTER = GAUGE_SIZE / 2;
  const RADIUS = GAUGE_SIZE * 0.36;
  const STROKE_WIDTH = GAUGE_SIZE * 0.042;

  const clampedPercent = Math.min(Math.max(rpmPercent, 0), 1);
  const currentAngle = START_ANGLE + clampedPercent * SWEEP;
  const redlineAngle = START_ANGLE + 0.85 * SWEEP;
  const ticks = generateTicks(maxRpm || 8000);

  // Needle geometry — tapered triangle
  const needleTip = polarToCartesian(CENTER, CENTER, RADIUS - STROKE_WIDTH * 0.3, currentAngle);
  const needleBaseL = polarToCartesian(CENTER, CENTER, GAUGE_SIZE * 0.04, currentAngle - 90);
  const needleBaseR = polarToCartesian(CENTER, CENTER, GAUGE_SIZE * 0.04, currentAngle + 90);
  const needleTail = polarToCartesian(CENTER, CENTER, GAUGE_SIZE * 0.055, currentAngle + 180);

  const getRpmColor = () => {
    if (rpmPercent > 0.95) return '#FF0040';
    if (rpmPercent > 0.85) return '#FF4400';
    if (rpmPercent > 0.70) return '#FFB800';
    return '#00F0FF';
  };

  const fs = {
    tick: Math.max(8, GAUGE_SIZE * 0.03),
    gear: GAUGE_SIZE * 0.2,
    speed: GAUGE_SIZE * 0.068,
    speedUnit: GAUGE_SIZE * 0.028,
    rpm: GAUGE_SIZE * 0.032,
  };

  return (
    <View style={styles.container}>
      <Svg width={GAUGE_SIZE} height={SVG_HEIGHT} viewBox={`0 0 ${GAUGE_SIZE} ${SVG_HEIGHT}`}>
        <Defs>
          <RadialGradient id="bgGlow" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#0a1428" />
            <Stop offset="70%" stopColor="#060812" />
            <Stop offset="100%" stopColor="#050510" />
          </RadialGradient>
          <LinearGradient id="rpmGradArc" x1="0%" y1="0%" x2="100%" y2="0%">
            <Stop offset="0%" stopColor="#00F0FF" />
            <Stop offset="55%" stopColor="#00E676" />
            <Stop offset="75%" stopColor="#FFB800" />
            <Stop offset="90%" stopColor="#FF6D00" />
            <Stop offset="100%" stopColor="#FF0040" />
          </LinearGradient>
          <LinearGradient id="needleGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor="#FF1744" />
            <Stop offset="100%" stopColor="#D50000" />
          </LinearGradient>
          <RadialGradient id="hubGrad" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#2a2a4a" />
            <Stop offset="100%" stopColor="#0d0d20" />
          </RadialGradient>
        </Defs>

        {/* Background glow */}
        <Circle cx={CENTER} cy={CENTER} r={RADIUS + STROKE_WIDTH + 30} fill="url(#bgGlow)" />

        {/* Outer bezel rings */}
        <Circle cx={CENTER} cy={CENTER} r={RADIUS + STROKE_WIDTH / 2 + 16}
          stroke="#0f1228" strokeWidth={3} fill="none" opacity={0.8} />
        <Circle cx={CENTER} cy={CENTER} r={RADIUS + STROKE_WIDTH / 2 + 10}
          stroke="#151a35" strokeWidth={1} fill="none" />
        <Circle cx={CENTER} cy={CENTER} r={RADIUS + STROKE_WIDTH / 2 + 7}
          stroke="#1a2040" strokeWidth={0.5} fill="none" opacity={0.6} />

        {/* Background arc track */}
        <Path
          d={describeArc(CENTER, CENTER, RADIUS, START_ANGLE, END_ANGLE)}
          stroke="#0d1025"
          strokeWidth={STROKE_WIDTH}
          fill="none"
          strokeLinecap="round"
        />

        {/* Redline zone - multi-layer glow */}
        <Path
          d={describeArc(CENTER, CENTER, RADIUS, redlineAngle, END_ANGLE)}
          stroke="rgba(255, 0, 50, 0.08)"
          strokeWidth={STROKE_WIDTH + 20}
          fill="none"
          strokeLinecap="round"
        />
        <Path
          d={describeArc(CENTER, CENTER, RADIUS, redlineAngle, END_ANGLE)}
          stroke="rgba(255, 0, 50, 0.2)"
          strokeWidth={STROKE_WIDTH}
          fill="none"
          strokeLinecap="round"
        />

        {/* Current RPM — outer bloom glow */}
        {clampedPercent > 0.01 && (
          <Path
            d={describeArc(CENTER, CENTER, RADIUS, START_ANGLE, currentAngle)}
            stroke={getRpmColor()}
            strokeWidth={STROKE_WIDTH + 20}
            fill="none"
            strokeLinecap="round"
            opacity={0.06}
          />
        )}

        {/* Current RPM — mid glow */}
        {clampedPercent > 0.01 && (
          <Path
            d={describeArc(CENTER, CENTER, RADIUS, START_ANGLE, currentAngle)}
            stroke={getRpmColor()}
            strokeWidth={STROKE_WIDTH + 10}
            fill="none"
            strokeLinecap="round"
            opacity={0.15}
          />
        )}

        {/* Current RPM — main arc */}
        {clampedPercent > 0.01 && (
          <Path
            d={describeArc(CENTER, CENTER, RADIUS, START_ANGLE, currentAngle)}
            stroke="url(#rpmGradArc)"
            strokeWidth={STROKE_WIDTH}
            fill="none"
            strokeLinecap="round"
            opacity={0.95}
          />
        )}

        {/* Current RPM — inner bright core */}
        {clampedPercent > 0.01 && (
          <Path
            d={describeArc(CENTER, CENTER, RADIUS, START_ANGLE, currentAngle)}
            stroke="#ffffff"
            strokeWidth={STROKE_WIDTH * 0.25}
            fill="none"
            strokeLinecap="round"
            opacity={0.12}
          />
        )}

        {/* Tick marks */}
        {ticks.map((tick, i) => {
          const outerR = RADIUS + STROKE_WIDTH / 2 + 4;
          const innerR = tick.isMajor
            ? RADIUS + STROKE_WIDTH / 2 - STROKE_WIDTH * 0.5
            : RADIUS + STROKE_WIDTH / 2 - STROKE_WIDTH * 0.25;
          const outer = polarToCartesian(CENTER, CENTER, outerR, tick.angle);
          const inner = polarToCartesian(CENTER, CENTER, innerR, tick.angle);
          const labelPt = polarToCartesian(CENTER, CENTER, outerR + GAUGE_SIZE * 0.05, tick.angle);

          // Dot at outer end of major ticks
          const dotPt = polarToCartesian(CENTER, CENTER, outerR + 2, tick.angle);

          return (
            <G key={i}>
              <Path
                d={`M ${outer.x} ${outer.y} L ${inner.x} ${inner.y}`}
                stroke={tick.isRedline ? '#FF2244' : tick.isMajor ? '#2a2d55' : '#161930'}
                strokeWidth={tick.isMajor ? 2 : 1}
              />
              {tick.isMajor && (
                <>
                  <Circle
                    cx={dotPt.x} cy={dotPt.y}
                    r={tick.isRedline ? 2 : 1.5}
                    fill={tick.isRedline ? '#FF2244' : '#2a2d55'}
                  />
                  <SvgText
                    x={labelPt.x} y={labelPt.y}
                    fill={tick.isRedline ? '#FF4455' : '#4a4d77'}
                    fontSize={fs.tick}
                    fontWeight="700"
                    textAnchor="middle"
                    alignmentBaseline="central"
                  >
                    {tick.label}
                  </SvgText>
                </>
              )}
            </G>
          );
        })}

        {/* Needle shadow */}
        <Polygon
          points={`${needleTip.x + 1},${needleTip.y + 2} ${needleBaseL.x + 1},${needleBaseL.y + 2} ${needleTail.x + 1},${needleTail.y + 2} ${needleBaseR.x + 1},${needleBaseR.y + 2}`}
          fill="rgba(0,0,0,0.5)"
        />

        {/* Needle body */}
        <Polygon
          points={`${needleTip.x},${needleTip.y} ${needleBaseL.x},${needleBaseL.y} ${needleTail.x},${needleTail.y} ${needleBaseR.x},${needleBaseR.y}`}
          fill="url(#needleGrad)"
        />

        {/* Needle bright edge */}
        <Path
          d={`M ${needleBaseL.x} ${needleBaseL.y} L ${needleTip.x} ${needleTip.y}`}
          stroke="#FF6666"
          strokeWidth={0.5}
          opacity={0.5}
        />

        {/* Center hub — multi layer */}
        <Circle cx={CENTER} cy={CENTER} r={GAUGE_SIZE * 0.045} fill="url(#hubGrad)"
          stroke="#1a1e3a" strokeWidth={1} />
        <Circle cx={CENTER} cy={CENTER} r={GAUGE_SIZE * 0.028} fill="#FF1744" />
        <Circle cx={CENTER} cy={CENTER} r={GAUGE_SIZE * 0.016} fill="#0d0d20" />
        <Circle cx={CENTER} cy={CENTER} r={GAUGE_SIZE * 0.006} fill="#FF1744" opacity={0.6} />

        {/* Gear number */}
        <SvgText
          x={CENTER} y={CENTER + GAUGE_SIZE * 0.1}
          fill="#FFFFFF"
          fontSize={fs.gear}
          fontWeight="900"
          textAnchor="middle"
          alignmentBaseline="central"
          letterSpacing={-2}
        >
          {gearDisplay}
        </SvgText>

        {/* Gear label */}
        <SvgText
          x={CENTER} y={CENTER + GAUGE_SIZE * 0.155}
          fill="#3D3D66"
          fontSize={GAUGE_SIZE * 0.022}
          fontWeight="700"
          textAnchor="middle"
          alignmentBaseline="central"
          letterSpacing={3}
        >
          GEAR
        </SvgText>

        {/* Speed */}
        <SvgText
          x={CENTER} y={CENTER + GAUGE_SIZE * 0.215}
          fill="#E8EAFF"
          fontSize={fs.speed}
          fontWeight="800"
          textAnchor="middle"
          alignmentBaseline="central"
        >
          {speedKmh}
        </SvgText>
        <SvgText
          x={CENTER} y={CENTER + GAUGE_SIZE * 0.26}
          fill="#3D3D66"
          fontSize={fs.speedUnit}
          fontWeight="700"
          textAnchor="middle"
          alignmentBaseline="central"
          letterSpacing={2}
        >
          KM/H
        </SvgText>

        {/* RPM readout */}
        <SvgText
          x={CENTER} y={CENTER + GAUGE_SIZE * 0.31}
          fill="#3D3D66"
          fontSize={fs.rpm}
          fontWeight="600"
          textAnchor="middle"
          alignmentBaseline="central"
          letterSpacing={1}
        >
          {currentRpm} RPM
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
