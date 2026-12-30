import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { DailyPulseCard } from '../components/DailyPulseCard';
import { ElasticHabitCard } from '../components/ElasticHabitCard';
import { TrazzoPalette } from '../theme/colors';
import { DailyPulse, Habit, HabitLevel, HabitLog } from '../types/trazzo';
import {
  formatHeaderDate,
  getDayChipParts,
} from '../utils/dates';

interface TodayScreenProps {
  todayStr: string;
  selectedDate: string;
  weekDates: string[];
  habits: Habit[];
  logs: HabitLog[];
  pulses: DailyPulse[];
  palette: TrazzoPalette;
  onSelectDate: (dateStr: string) => void;
  onChangeHabitLevel: (habitId: string, nextLevel: HabitLevel) => void;
  onUpdatePulse: (energy: number, clarity: number, note?: string) => void;
  onToggleTheme: () => void;
}

export function TodayScreen({
  todayStr,
  selectedDate,
  weekDates,
  habits,
  logs,
  pulses,
  palette,
  onSelectDate,
  onChangeHabitLevel,
  onUpdatePulse,
  onToggleTheme,
}: TodayScreenProps) {
  const dayLogs = logs.filter((l) => l.date === selectedDate);
  const levelByHabit = new Map<string, HabitLevel>();
  for (const l of dayLogs) {
    levelByHabit.set(l.habitId, l.level);
  }

  const metaCount = habits.filter((h) => levelByHabit.get(h.id) === 2).length;
  const baseCount = habits.filter((h) => levelByHabit.get(h.id) === 1).length;
  const activeCount = metaCount + baseCount;

  const selectedPulse = pulses.find((p) => p.date === selectedDate);

  let statusSummary = 'Empieza con tu nivel Base si el día está pesado.';
  if (habits.length > 0 && metaCount === habits.length) {
    statusSummary = 'Día pleno: cumpliste la Meta en todos tus hábitos.';
  } else if (activeCount === habits.length && habits.length > 0) {
    statusSummary = 'Constancia total hoy combinando Base y Meta.';
  } else if (activeCount > 0) {
    statusSummary = `${metaCount} en Meta · ${baseCount} en Base — trazo en marcha.`;
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Cabecera editorial */}
      <View style={styles.topHeader}>
        <View style={styles.headerTextCol}>
          <Text style={[styles.brandKicker, { color: palette.inkMuted }]}>
            TRAZZO · {formatHeaderDate(selectedDate, todayStr).toUpperCase()}
          </Text>
          <Text style={[styles.heroTitle, { color: palette.ink }]}>
            Tu trazo diario
          </Text>
          <Text style={[styles.heroSub, { color: palette.inkSecondary }]}>
            {statusSummary}
          </Text>
        </View>

        <Pressable
          onPress={onToggleTheme}
          style={({ pressed }) => [
            styles.themeBtn,
            {
              backgroundColor: palette.surface,
              borderColor: palette.border,
            },
            pressed && { opacity: 0.7 },
          ]}
        >
          <Text style={[styles.themeBtnText, { color: palette.inkSecondary }]}>
            {palette.mode === 'light' ? 'Oscuro' : 'Claro'}
          </Text>
        </Pressable>
      </View>

      {/* Tira de 7 días para navegar sin fricción */}
      <View style={styles.weekStrip}>
        {weekDates.map((dStr) => {
          const { weekday, dayNumber, isToday } = getDayChipParts(
            dStr,
            todayStr
          );
          const isSelected = dStr === selectedDate;
          const logsForDay = logs.filter((l) => l.date === dStr);
          const hasMeta = logsForDay.some((l) => l.level === 2);
          const hasBase = logsForDay.some((l) => l.level === 1);
          const hasPulse = pulses.some((p) => p.date === dStr);

          return (
            <Pressable
              key={dStr}
              onPress={() => onSelectDate(dStr)}
              style={[
                styles.dayChip,
                {
                  backgroundColor: isSelected
                    ? palette.ink
                    : palette.surface,
                  borderColor: isSelected
                    ? palette.ink
                    : isToday
                      ? palette.borderStrong
                      : palette.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.dayChipWeekday,
                  {
                    color: isSelected ? palette.bg : palette.inkMuted,
                  },
                ]}
              >
                {weekday}
              </Text>
              <Text
                style={[
                  styles.dayChipNum,
                  {
                    color: isSelected ? palette.bg : palette.ink,
                  },
                ]}
              >
                {dayNumber}
              </Text>

              {/* Mini indicador del trazo del día */}
              <View style={styles.dayChipIndicators}>
                <View
                  style={[
                    styles.dayMiniBar,
                    {
                      height: hasMeta ? 4 : 2,
                      backgroundColor: hasMeta
                        ? isSelected
                          ? palette.metaSoft
                          : palette.meta
                        : hasBase
                          ? palette.base
                          : 'transparent',
                    },
                  ]}
                />
                {hasPulse && (
                  <View
                    style={[
                      styles.dayMiniPulseDot,
                      { backgroundColor: palette.energy },
                    ]}
                  />
                )}
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* Contador minimalista de progreso elástico */}
      <View
        style={[
          styles.summaryBar,
          {
            backgroundColor: palette.surface,
            borderColor: palette.border,
          },
        ]}
      >
        <View style={styles.summaryMetric}>
          <Text style={[styles.summaryValue, { color: palette.ink }]}>
            {activeCount}/{habits.length}
          </Text>
          <Text style={[styles.summaryLabel, { color: palette.inkMuted }]}>
            Hábitos activos
          </Text>
        </View>
        <View
          style={[styles.summaryDivider, { backgroundColor: palette.border }]}
        />
        <View style={styles.summaryMetric}>
          <Text style={[styles.summaryValue, { color: palette.base }]}>
            {baseCount}
          </Text>
          <Text style={[styles.summaryLabel, { color: palette.inkMuted }]}>
            En Base
          </Text>
        </View>
        <View
          style={[styles.summaryDivider, { backgroundColor: palette.border }]}
        />
        <View style={styles.summaryMetric}>
          <Text style={[styles.summaryValue, { color: palette.meta }]}>
            {metaCount}
          </Text>
          <Text style={[styles.summaryLabel, { color: palette.inkMuted }]}>
            En Meta
          </Text>
        </View>
      </View>

      {/* Lista de Hábitos Elásticos */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: palette.ink }]}>
          Hábitos elásticos
        </Text>
        <Text style={[styles.sectionHint, { color: palette.inkMuted }]}>
          Base = línea fina · Meta = línea llena
        </Text>
      </View>

      {habits.map((habit) => (
        <ElasticHabitCard
          key={habit.id}
          habit={habit}
          level={levelByHabit.get(habit.id) ?? 0}
          palette={palette}
          onChangeLevel={(nextLevel) => onChangeHabitLevel(habit.id, nextLevel)}
        />
      ))}

      {/* Pulso diario de Energía y Claridad Mental */}
      <DailyPulseCard
        pulse={selectedPulse}
        palette={palette}
        onUpdatePulse={onUpdatePulse}
      />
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
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 18,
  },
  headerTextCol: {
    flex: 1,
    paddingRight: 12,
  },
  brandKicker: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.1,
    marginBottom: 4,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.7,
  },
  heroSub: {
    fontSize: 14,
    marginTop: 4,
    lineHeight: 20,
  },
  themeBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    marginTop: 4,
  },
  themeBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  weekStrip: {
    flexDirection: 'row',
    gap: 7,
    marginBottom: 16,
  },
  dayChip: {
    flex: 1,
    borderRadius: 15,
    borderWidth: 1,
    paddingVertical: 9,
    alignItems: 'center',
  },
  dayChipWeekday: {
    fontSize: 10,
    fontWeight: '600',
    marginBottom: 3,
  },
  dayChipNum: {
    fontSize: 15,
    fontWeight: '700',
  },
  dayChipIndicators: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 5,
    height: 5,
  },
  dayMiniBar: {
    width: 12,
    borderRadius: 2,
  },
  dayMiniPulseDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  summaryBar: {
    flexDirection: 'row',
    borderRadius: 18,
    borderWidth: 1,
    paddingVertical: 13,
    marginBottom: 20,
  },
  summaryMetric: {
    flex: 1,
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 19,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  summaryLabel: {
    fontSize: 11,
    marginTop: 2,
    fontWeight: '500',
  },
  summaryDivider: {
    width: 1,
    marginVertical: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  sectionHint: {
    fontSize: 11,
    fontWeight: '500',
  },
});
