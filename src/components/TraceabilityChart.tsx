import React, { useState } from 'react';
import { LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import { DailyTracePoint } from '../engine/traceability';
import { TrazzoPalette } from '../theme/colors';
import { formatShortTick } from '../utils/dates';

interface TraceabilityChartProps {
  points: DailyTracePoint[];
  palette: TrazzoPalette;
}

function buildSmoothSvgPath(coords: Array<{ x: number; y: number }>): string {
  if (coords.length === 0) return '';
  if (coords.length === 1) {
    return `M ${coords[0].x} ${coords[0].y}`;
  }
  let d = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const curr = coords[i];
    const next = coords[i + 1];
    const cpx = ((curr.x + next.x) / 2).toFixed(1);
    d += ` C ${cpx} ${curr.y.toFixed(1)}, ${cpx} ${next.y.toFixed(1)}, ${next.x.toFixed(1)} ${next.y.toFixed(1)}`;
  }
  return d;
}

export function TraceabilityChart({
  points,
  palette,
}: TraceabilityChartProps) {
  const [width, setWidth] = useState(320);

  const handleLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0 && Math.abs(w - width) > 2) {
      setWidth(w);
    }
  };

  const chartHeight = 140;
  const barsTop = 156;
  const barsMaxHeight = 32;
  const svgHeight = barsTop + barsMaxHeight + 8;

  const padLeft = 24;
  const padRight = 14;
  const padTop = 16;
  const padBottom = 16;

  const usableW = Math.max(100, width - padLeft - padRight);
  const usableH = chartHeight - padTop - padBottom;

  const getX = (index: number) => {
    if (points.length <= 1) return padLeft + usableW / 2;
    return padLeft + (index / (points.length - 1)) * usableW;
  };

  const getY = (score1to5: number) => {
    const clamped = Math.max(1, Math.min(5, score1to5));
    const ratio = (clamped - 1) / 4; // 0..1
    return padTop + usableH * (1 - ratio);
  };

  const energyCoords: Array<{ x: number; y: number }> = [];
  const clarityCoords: Array<{ x: number; y: number }> = [];

  points.forEach((pt, idx) => {
    const x = getX(idx);
    if (pt.energy !== null) {
      energyCoords.push({ x, y: getY(pt.energy) });
    }
    if (pt.clarity !== null) {
      clarityCoords.push({ x, y: getY(pt.clarity) });
    }
  });

  const energyPath = buildSmoothSvgPath(energyCoords);
  const clarityPath = buildSmoothSvgPath(clarityCoords);

  const barWidth = Math.max(
    5,
    Math.min(14, usableW / Math.max(points.length * 1.7, 7))
  );

  const firstLabel = points.length > 0 ? formatShortTick(points[0].date) : '';
  const midLabel =
    points.length > 2
      ? formatShortTick(points[Math.floor(points.length / 2)].date)
      : '';
  const lastLabel =
    points.length > 1
      ? formatShortTick(points[points.length - 1].date)
      : '';

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: palette.surface, borderColor: palette.border },
      ]}
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.cardKicker, { color: palette.inkMuted }]}>
            CURVA DE CALIDAD DE VIDA vs. HÁBITOS
          </Text>
          <Text style={[styles.cardTitle, { color: palette.ink }]}>
            Energía, Claridad y Trazos
          </Text>
        </View>
      </View>

      {/* Leyenda minimalista */}
      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View
            style={[styles.legendDot, { backgroundColor: palette.energy }]}
          />
          <Text style={[styles.legendText, { color: palette.inkSecondary }]}>
            Energía
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View
            style={[styles.legendDot, { backgroundColor: palette.clarity }]}
          />
          <Text style={[styles.legendText, { color: palette.inkSecondary }]}>
            Claridad
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View
            style={[styles.legendBar, { backgroundColor: palette.base }]}
          />
          <Text style={[styles.legendText, { color: palette.inkSecondary }]}>
            Base
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View
            style={[styles.legendBarThick, { backgroundColor: palette.meta }]}
          />
          <Text style={[styles.legendText, { color: palette.inkSecondary }]}>
            Meta
          </Text>
        </View>
      </View>

      <View onLayout={handleLayout} style={styles.svgWrap}>
        <Svg width={width} height={svgHeight}>
          {/* Líneas guía horizontales para niveles 5, 3 y 1 */}
          {[5, 3, 1].map((lvl) => {
            const y = getY(lvl);
            return (
              <Line
                key={`grid-${lvl}`}
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke={palette.border}
                strokeWidth={1}
                strokeDasharray="3 4"
              />
            );
          })}

          {/* Curva suave de Energía */}
          {energyPath.length > 0 && (
            <Path
              d={energyPath}
              stroke={palette.energy}
              strokeWidth={2.5}
              fill="none"
              strokeLinecap="round"
            />
          )}

          {/* Curva suave de Claridad Mental */}
          {clarityPath.length > 0 && (
            <Path
              d={clarityPath}
              stroke={palette.clarity}
              strokeWidth={2.5}
              fill="none"
              strokeLinecap="round"
            />
          )}

          {/* Puntos de pulso */}
          {energyCoords.map((pt, i) => (
            <Circle
              key={`e-dot-${i}`}
              cx={pt.x}
              cy={pt.y}
              r={3.5}
              fill={palette.energy}
            />
          ))}
          {clarityCoords.map((pt, i) => (
            <Circle
              key={`c-dot-${i}`}
              cx={pt.x}
              cy={pt.y}
              r={3.5}
              fill={palette.clarity}
            />
          ))}

          {/* Matriz inferior alineada: densidad diaria de hábitos (Base + Meta) */}
          {points.map((pt, idx) => {
            const cx = getX(idx);
            const x = cx - barWidth / 2;
            const totalH = barsMaxHeight;
            const activeH = Math.max(3, pt.activeRatio * totalH);
            const metaH = pt.metaRatio * totalH;

            return (
              <React.Fragment key={`bar-${pt.date}`}>
                {/* Pista fondo */}
                <Rect
                  x={x}
                  y={barsTop}
                  width={barWidth}
                  height={totalH}
                  rx={barWidth / 2}
                  fill={palette.surfaceSubtle}
                />
                {/* Relleno Base + Meta */}
                {pt.activeRatio > 0 && (
                  <Rect
                    x={x}
                    y={barsTop + (totalH - activeH)}
                    width={barWidth}
                    height={activeH}
                    rx={barWidth / 2}
                    fill={palette.base}
                  />
                )}
                {/* Relleno Meta sólido */}
                {pt.metaRatio > 0 && (
                  <Rect
                    x={x}
                    y={barsTop + (totalH - metaH)}
                    width={barWidth}
                    height={Math.max(4, metaH)}
                    rx={barWidth / 2}
                    fill={palette.meta}
                  />
                )}
              </React.Fragment>
            );
          })}
        </Svg>

        {/* Etiquetas Y sutiles */}
        <Text
          style={[
            styles.yAxisLabel,
            { top: getY(5) - 7, color: palette.inkMuted },
          ]}
        >
          5
        </Text>
        <Text
          style={[
            styles.yAxisLabel,
            { top: getY(3) - 7, color: palette.inkMuted },
          ]}
        >
          3
        </Text>
        <Text
          style={[
            styles.yAxisLabel,
            { top: getY(1) - 7, color: palette.inkMuted },
          ]}
        >
          1
        </Text>
      </View>

      {/* Eje de fechas inferior */}
      <View style={styles.xAxisRow}>
        <Text style={[styles.xAxisText, { color: palette.inkMuted }]}>
          {firstLabel}
        </Text>
        <Text style={[styles.xAxisText, { color: palette.inkMuted }]}>
          {midLabel}
        </Text>
        <Text style={[styles.xAxisText, { color: palette.inkMuted }]}>
          {lastLabel}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 18,
    marginBottom: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardKicker: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.9,
    marginBottom: 3,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    marginBottom: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 5,
  },
  legendBar: {
    width: 10,
    height: 3,
    borderRadius: 2,
    marginRight: 5,
  },
  legendBarThick: {
    width: 10,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
  },
  legendText: {
    fontSize: 11,
    fontWeight: '600',
  },
  svgWrap: {
    width: '100%',
    position: 'relative',
  },
  yAxisLabel: {
    position: 'absolute',
    left: 2,
    fontSize: 10,
    fontWeight: '600',
  },
  xAxisRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingLeft: 22,
    paddingRight: 10,
    marginTop: 4,
  },
  xAxisText: {
    fontSize: 11,
    fontWeight: '500',
  },
});
