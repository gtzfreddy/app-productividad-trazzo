import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import {
  SafeAreaProvider,
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { repository } from './src/db/storage';
import { HabitsScreen } from './src/screens/HabitsScreen';
import { TodayScreen } from './src/screens/TodayScreen';
import { TraceabilityScreen } from './src/screens/TraceabilityScreen';
import { DARK_PALETTE, LIGHT_PALETTE, ThemeMode } from './src/theme/colors';
import {
  DailyPulse,
  Habit,
  HabitInput,
  HabitLevel,
  HabitLog,
} from './src/types/trazzo';
import { formatLocalDate, getRecentDates } from './src/utils/dates';
import {
  triggerHabitHaptic,
  triggerSelectionHaptic,
} from './src/utils/haptics';

type TabKey = 'today' | 'trace' | 'habits';

function TabIcon({
  tab,
  color,
}: {
  tab: TabKey;
  color: string;
}) {
  const sw = 2;
  if (tab === 'today') {
    return (
      <Svg width={19} height={19} viewBox="0 0 24 24" fill="none">
        <Circle cx="12" cy="12" r="8.5" stroke={color} strokeWidth={sw} />
        <Path
          d="M8.5 12.3L10.8 14.6L15.8 9.6"
          stroke={color}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    );
  }
  if (tab === 'trace') {
    return (
      <Svg width={19} height={19} viewBox="0 0 24 24" fill="none">
        <Path
          d="M3.5 16.5C6.5 16.5 7.8 8.5 11.5 8.5C15.2 8.5 16.2 13.5 20.5 6.5"
          stroke={color}
          strokeWidth={sw}
          strokeLinecap="round"
        />
        <Line
          x1="4"
          y1="19.5"
          x2="20"
          y2="19.5"
          stroke={color}
          strokeWidth={1.6}
          strokeLinecap="round"
        />
      </Svg>
    );
  }
  return (
    <Svg width={19} height={19} viewBox="0 0 24 24" fill="none">
      <Line
        x1="5"
        y1="7"
        x2="19"
        y2="7"
        stroke={color}
        strokeWidth={sw}
        strokeLinecap="round"
      />
      <Line
        x1="5"
        y1="12"
        x2="15"
        y2="12"
        stroke={color}
        strokeWidth={sw}
        strokeLinecap="round"
      />
      <Line
        x1="5"
        y1="17"
        x2="19"
        y2="17"
        stroke={color}
        strokeWidth={sw}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function TrazzoMain() {
  const systemScheme = useColorScheme();
  const [themeMode, setThemeMode] = useState<ThemeMode>(
    systemScheme === 'dark' ? 'dark' : 'light'
  );
  const palette = themeMode === 'dark' ? DARK_PALETTE : LIGHT_PALETTE;
  const insets = useSafeAreaInsets();

  const todayStr = useMemo(() => formatLocalDate(new Date()), []);
  const weekDates = useMemo(() => getRecentDates(7), []);
  const historyRange = useMemo(() => getRecentDates(35), []);

  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [activeTab, setActiveTab] = useState<TabKey>('today');
  const [ready, setReady] = useState<boolean>(false);

  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<HabitLog[]>([]);
  const [pulses, setPulses] = useState<DailyPulse[]>([]);

  const reloadData = useCallback(async () => {
    const start = historyRange[0];
    const end = historyRange[historyRange.length - 1];
    const snap = await repository.loadSnapshot(start, end);
    setHabits(snap.habits);
    setLogs(snap.logs);
    setPulses(snap.pulses);
  }, [historyRange]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      await repository.init();
      await reloadData();
      if (mounted) setReady(true);
    })();
    return () => {
      mounted = false;
    };
  }, [reloadData]);

  const handleChangeHabitLevel = useCallback(
    async (habitId: string, nextLevel: HabitLevel) => {
      triggerHabitHaptic(nextLevel);
      // Actualización optimista inmediata (0 ms)
      setLogs((prev) => {
        const filtered = prev.filter(
          (l) => !(l.date === selectedDate && l.habitId === habitId)
        );
        if (nextLevel === 0) return filtered;
        return [
          ...filtered,
          {
            date: selectedDate,
            habitId,
            level: nextLevel,
            updatedAt: new Date().toISOString(),
          },
        ];
      });
      await repository.setHabitLevel(selectedDate, habitId, nextLevel);
    },
    [selectedDate]
  );

  const handleUpdatePulse = useCallback(
    async (energy: number, clarity: number, note?: string) => {
      triggerSelectionHaptic();
      const updated: DailyPulse = {
        date: selectedDate,
        energy,
        clarity,
        note,
        updatedAt: new Date().toISOString(),
      };
      setPulses((prev) => {
        const filtered = prev.filter((p) => p.date !== selectedDate);
        return [...filtered, updated].sort((a, b) =>
          a.date.localeCompare(b.date)
        );
      });
      await repository.saveDailyPulse(selectedDate, energy, clarity, note);
    },
    [selectedDate]
  );

  const handleCreateHabit = useCallback(
    async (input: HabitInput) => {
      await repository.createHabit(input);
      await reloadData();
    },
    [reloadData]
  );

  const handleUpdateHabit = useCallback(
    async (id: string, input: HabitInput) => {
      await repository.updateHabit(id, input);
      await reloadData();
    },
    [reloadData]
  );

  const handleArchiveHabit = useCallback(
    async (id: string) => {
      await repository.archiveHabit(id);
      await reloadData();
    },
    [reloadData]
  );

  const handleSwitchTab = (tab: TabKey) => {
    if (tab !== activeTab) {
      triggerSelectionHaptic();
      setActiveTab(tab);
    }
  };

  if (!ready) {
    return (
      <View
        style={[
          styles.loadingWrap,
          { backgroundColor: palette.bg },
        ]}
      >
        <ActivityIndicator color={palette.meta} />
      </View>
    );
  }

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeRoot, { backgroundColor: palette.bg }]}
    >
      <StatusBar style={palette.mode === 'dark' ? 'light' : 'dark'} />

      <View style={styles.screenBody}>
        {activeTab === 'today' && (
          <TodayScreen
            todayStr={todayStr}
            selectedDate={selectedDate}
            weekDates={weekDates}
            habits={habits}
            logs={logs}
            pulses={pulses}
            palette={palette}
            onSelectDate={(d) => {
              triggerSelectionHaptic();
              setSelectedDate(d);
            }}
            onChangeHabitLevel={handleChangeHabitLevel}
            onUpdatePulse={handleUpdatePulse}
            onToggleTheme={() => {
              triggerSelectionHaptic();
              setThemeMode((m) => (m === 'light' ? 'dark' : 'light'));
            }}
          />
        )}

        {activeTab === 'trace' && (
          <TraceabilityScreen
            habits={habits}
            logs={logs}
            pulses={pulses}
            palette={palette}
          />
        )}

        {activeTab === 'habits' && (
          <HabitsScreen
            habits={habits}
            palette={palette}
            onCreateHabit={handleCreateHabit}
            onUpdateHabit={handleUpdateHabit}
            onArchiveHabit={handleArchiveHabit}
          />
        )}
      </View>

      {/* Barra flotante inferior estilo Apple minimalista */}
      <View
        pointerEvents="box-none"
        style={[
          styles.tabBarOuter,
          { bottom: Math.max(14, insets.bottom + 6) },
        ]}
      >
        <View
          style={[
            styles.tabBarPill,
            {
              backgroundColor: palette.tabBarBg,
              borderColor: palette.border,
            },
          ]}
        >
          {(
            [
              { key: 'today', label: 'Hoy' },
              { key: 'trace', label: 'Trazabilidad' },
              { key: 'habits', label: 'Hábitos' },
            ] as Array<{ key: TabKey; label: string }>
          ).map((item) => {
            const active = activeTab === item.key;
            return (
              <Pressable
                key={item.key}
                onPress={() => handleSwitchTab(item.key)}
                style={[
                  styles.tabBtn,
                  active && {
                    backgroundColor: palette.surfaceSubtle,
                  },
                ]}
              >
                <TabIcon
                  tab={item.key}
                  color={active ? palette.ink : palette.inkMuted}
                />
                <Text
                  style={[
                    styles.tabLabel,
                    {
                      color: active ? palette.ink : palette.inkMuted,
                      fontWeight: active ? '700' : '500',
                    },
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <TrazzoMain />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeRoot: {
    flex: 1,
  },
  screenBody: {
    flex: 1,
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBarOuter: {
    position: 'absolute',
    left: 22,
    right: 22,
    alignItems: 'center',
  },
  tabBarPill: {
    flexDirection: 'row',
    borderRadius: 999,
    borderWidth: 1,
    padding: 5,
    width: '100%',
    maxWidth: 380,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 6,
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 999,
  },
  tabLabel: {
    fontSize: 13,
    letterSpacing: -0.2,
  },
});
