import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { HabitIcon } from '../components/HabitIcon';
import { TraceabilityChart } from '../components/TraceabilityChart';
import {
  buildPreviewDataset,
  buildTraceabilityReport,
} from '../engine/traceability';
import { TrazzoPalette } from '../theme/colors';
import { DailyPulse, Habit, HabitLog } from '../types/trazzo';
import { getRecentDates } from '../utils/dates';
import { triggerSelectionHaptic } from '../utils/haptics';

interface TraceabilityScreenProps {
  habits: Habit[];
  logs: HabitLog[];
  pulses: DailyPulse[];
  palette: TrazzoPalette;
}

type RangeWindow = 7 | 14 | 30;

export function TraceabilityScreen({
  habits,
  logs,
  pulses,
  palette,
}: TraceabilityScreenProps) {
  const [windowDays, setWindowDays] = useState<RangeWindow>(14);
  const [previewMode, setPreviewMode] = useState<boolean>(false);

  const dates = useMemo(() => getRecentDates(windowDays), [windowDays]);

  const effectiveDataset = useMemo(() => {
    if (!previewMode) {
      return { logs, pulses };
    }
    return buildPreviewDataset(dates, habits);
  }, [previewMode, dates, habits, logs, pulses]);

  const report = useMemo(
    () =>
      buildTraceabilityReport(
        dates,
        habits,
        effectiveDataset.logs,
        effectiveDataset.pulses
      ),
    [dates, habits, effectiveDataset]
  );

  const handleSelectWindow = (w: RangeWindow) => {
    triggerSelectionHaptic();
    setWindowDays(w);
  };

  const handleTogglePreview = () => {
    triggerSelectionHaptic();
    setPreviewMode((prev) => !prev);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Cabecera */}
      <View style={styles.headerRow}>
        <View style={styles.headerCol}>
          <Text style={[styles.kicker, { color: palette.inkMuted }]}>
            TRAZABILIDAD · CALIDAD DE VIDA
          </Text>
          <Text style={[styles.title, { color: palette.ink }]}>
            Causa y efecto
          </Text>
        </View>

        <Pressable
          onPress={handleTogglePreview}
          style={[
            styles.previewBtn,
            {
              backgroundColor: previewMode
                ? palette.claritySoft
                : palette.surface,
              borderColor: previewMode ? palette.clarity : palette.border,
            },
          ]}
        >
          <Text
            style={[
              styles.previewBtnText,
              { color: previewMode ? palette.clarity : palette.inkSecondary },
            ]}
          >
            {previewMode ? 'Simulación 14d (activa)' : 'Simular 14d'}
          </Text>
        </Pressable>
      </View>

      {previewMode && (
        <View
          style={[
            styles.previewBanner,
            {
              backgroundColor: palette.claritySoft,
              borderColor: palette.clarity,
            },
          ]}
        >
          <Text style={[styles.previewBannerText, { color: palette.ink }]}>
            Vista previa con 14 días simulados sobre tus hábitos para mostrar
            cómo luce el motor. Tus datos reales siguen intactos.
          </Text>
        </View>
      )}

      {/* Selector de horizonte temporal */}
      <View
        style={[
          styles.rangeTabs,
          { backgroundColor: palette.surfaceSubtle },
        ]}
      >
        {([7, 14, 30] as RangeWindow[]).map((w) => {
          const active = windowDays === w;
          return (
            <Pressable
              key={w}
              onPress={() => handleSelectWindow(w)}
              style={[
                styles.rangeTab,
                active && {
                  backgroundColor: palette.surface,
                },
              ]}
            >
              <Text
                style={[
                  styles.rangeTabText,
                  {
                    color: active ? palette.ink : palette.inkMuted,
                    fontWeight: active ? '700' : '500',
                  },
                ]}
              >
                {w} días
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* KPIs principales */}
      <View style={styles.kpiRow}>
        <View
          style={[
            styles.kpiCard,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <Text style={[styles.kpiValue, { color: palette.meta }]}>
            {report.elasticConsistencyPct}%
          </Text>
          <Text style={[styles.kpiLabel, { color: palette.inkMuted }]}>
            Constancia
          </Text>
        </View>

        <View
          style={[
            styles.kpiCard,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <Text style={[styles.kpiValue, { color: palette.energy }]}>
            {report.avgEnergy !== null ? `${report.avgEnergy}` : '—'}
          </Text>
          <Text style={[styles.kpiLabel, { color: palette.inkMuted }]}>
            Energía media
          </Text>
        </View>

        <View
          style={[
            styles.kpiCard,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <Text style={[styles.kpiValue, { color: palette.clarity }]}>
            {report.avgClarity !== null ? `${report.avgClarity}` : '—'}
          </Text>
          <Text style={[styles.kpiLabel, { color: palette.inkMuted }]}>
            Claridad media
          </Text>
        </View>
      </View>

      {/* Hallazgo principal */}
      <View
        style={[
          styles.insightCard,
          {
            backgroundColor: palette.surface,
            borderColor: palette.baseBorder,
          },
        ]}
      >
        <View style={styles.insightHeader}>
          <Text style={[styles.insightTag, { color: palette.base }]}>
            LECTURA DE TRAZABILIDAD
          </Text>
          <Text style={[styles.savedCountTag, { color: palette.inkMuted }]}>
            {report.savedByBaseCount} salvados con Base
          </Text>
        </View>
        <Text style={[styles.insightBody, { color: palette.ink }]}>
          {report.topSummaryInsight}
        </Text>
      </View>

      {/* Gráfica superpuesta SVG */}
      <TraceabilityChart points={report.points} palette={palette} />

      {/* Impacto individual de cada hábito */}
      <Text style={[styles.sectionTitle, { color: palette.ink }]}>
        Impacto por hábito en tu bienestar
      </Text>

      {report.habitImpacts.map((item) => {
        const total = Math.max(1, item.totalDays);
        const metaPct = Math.min(100, Math.round((item.metaDays / total) * 100));
        const basePct = Math.min(
          100 - metaPct,
          Math.round((item.baseDays / total) * 100)
        );

        return (
          <View
            key={item.habit.id}
            style={[
              styles.impactCard,
              {
                backgroundColor: palette.surface,
                borderColor: palette.border,
              },
            ]}
          >
            <View style={styles.impactTopRow}>
              <View
                style={[
                  styles.impactIconWrap,
                  { backgroundColor: palette.surfaceSubtle },
                ]}
              >
                <HabitIcon
                  name={item.habit.icon}
                  color={palette.meta}
                  size={18}
                />
              </View>
              <View style={styles.impactTitleCol}>
                <Text style={[styles.impactTitle, { color: palette.ink }]}>
                  {item.habit.title}
                </Text>
                <Text style={[styles.impactMetaSub, { color: palette.inkMuted }]}>
                  {item.metaDays}d en Meta · {item.baseDays}d en Base
                </Text>
              </View>

              <View style={styles.impactPctCol}>
                <Text style={[styles.impactPctText, { color: palette.ink }]}>
                  {item.consistencyPct}%
                </Text>
              </View>
            </View>

            {/* Barra dividida Meta (sólida) + Base (salvia) */}
            <View
              style={[
                styles.splitTrack,
                { backgroundColor: palette.surfaceSubtle },
              ]}
            >
              {metaPct > 0 && (
                <View
                  style={[
                    styles.splitSegment,
                    {
                      width: `${metaPct}%`,
                      backgroundColor: palette.meta,
                    },
                  ]}
                />
              )}
              {basePct > 0 && (
                <View
                  style={[
                    styles.splitSegment,
                    {
                      width: `${basePct}%`,
                      backgroundColor: palette.base,
                    },
                  ]}
                />
              )}
            </View>

            <Text
              style={[styles.impactHeadline, { color: palette.inkSecondary }]}
            >
              {item.headline}
            </Text>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 120,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  headerCol: {
    flex: 1,
    paddingRight: 10,
  },
  kicker: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.1,
    marginBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.7,
  },
  previewBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    marginTop: 4,
  },
  previewBtnText: {
    fontSize: 11,
    fontWeight: '700',
  },
  previewBanner: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 10,
    marginBottom: 14,
  },
  previewBannerText: {
    fontSize: 12,
    lineHeight: 17,
  },
  rangeTabs: {
    flexDirection: 'row',
    borderRadius: 14,
    padding: 4,
    marginBottom: 16,
  },
  rangeTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 11,
    alignItems: 'center',
  },
  rangeTabText: {
    fontSize: 13,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  kpiCard: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 10,
    alignItems: 'center',
  },
  kpiValue: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  kpiLabel: {
    fontSize: 11,
    marginTop: 3,
    fontWeight: '500',
  },
  insightCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  insightHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  insightTag: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  savedCountTag: {
    fontSize: 11,
    fontWeight: '600',
  },
  insightBody: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.3,
    marginBottom: 12,
  },
  impactCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 15,
    marginBottom: 11,
  },
  impactTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  impactIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },
  impactTitleCol: {
    flex: 1,
  },
  impactTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  impactMetaSub: {
    fontSize: 12,
    marginTop: 1,
  },
  impactPctCol: {
    paddingLeft: 8,
  },
  impactPctText: {
    fontSize: 16,
    fontWeight: '700',
  },
  splitTrack: {
    height: 6,
    borderRadius: 999,
    flexDirection: 'row',
    overflow: 'hidden',
    marginBottom: 10,
  },
  splitSegment: {
    height: '100%',
  },
  impactHeadline: {
    fontSize: 13,
    lineHeight: 18,
  },
});
