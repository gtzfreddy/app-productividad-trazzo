import AsyncStorage from '@react-native-async-storage/async-storage';
import { DailyPulse, Habit, HabitInput, HabitLevel, HabitLog } from '../types/trazzo';
import { SEED_HABITS } from './seedHabits';
import { TrazzoRepository, TrazzoSnapshot } from './storageTypes';

const KEYS = {
  HABITS: '@trazzo/habits_v1',
  LOGS: '@trazzo/logs_v1',
  PULSES: '@trazzo/pulses_v1',
};

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

async function writeJson<T>(key: string, value: T): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

class WebAsyncRepository implements TrazzoRepository {
  async init(): Promise<void> {
    const existing = await readJson<Habit[] | null>(KEYS.HABITS, null);
    if (!existing || existing.length === 0) {
      await writeJson(KEYS.HABITS, SEED_HABITS);
    }
  }

  async loadSnapshot(startDate: string, endDate: string): Promise<TrazzoSnapshot> {
    const [habits, allLogs, allPulses] = await Promise.all([
      readJson<Habit[]>(KEYS.HABITS, SEED_HABITS),
      readJson<HabitLog[]>(KEYS.LOGS, []),
      readJson<DailyPulse[]>(KEYS.PULSES, []),
    ]);

    return {
      habits: habits
        .filter((h) => !h.archived)
        .sort((a, b) => a.sortOrder - b.sortOrder),
      logs: allLogs.filter((l) => l.date >= startDate && l.date <= endDate),
      pulses: allPulses
        .filter((p) => p.date >= startDate && p.date <= endDate)
        .sort((a, b) => a.date.localeCompare(b.date)),
    };
  }

  async setHabitLevel(date: string, habitId: string, level: HabitLevel): Promise<void> {
    const logs = await readJson<HabitLog[]>(KEYS.LOGS, []);
    const idx = logs.findIndex((l) => l.date === date && l.habitId === habitId);
    const now = new Date().toISOString();

    if (level === 0) {
      if (idx >= 0) logs.splice(idx, 1);
    } else if (idx >= 0) {
      logs[idx] = { date, habitId, level, updatedAt: now };
    } else {
      logs.push({ date, habitId, level, updatedAt: now });
    }
    await writeJson(KEYS.LOGS, logs);
  }

  async saveDailyPulse(
    date: string,
    energy: number,
    clarity: number,
    note?: string
  ): Promise<void> {
    const pulses = await readJson<DailyPulse[]>(KEYS.PULSES, []);
    const idx = pulses.findIndex((p) => p.date === date);
    const entry: DailyPulse = {
      date,
      energy,
      clarity,
      note,
      updatedAt: new Date().toISOString(),
    };
    if (idx >= 0) {
      pulses[idx] = entry;
    } else {
      pulses.push(entry);
    }
    await writeJson(KEYS.PULSES, pulses);
  }

  async createHabit(input: HabitInput): Promise<Habit> {
    const habits = await readJson<Habit[]>(KEYS.HABITS, SEED_HABITS);
    const maxOrder = habits.reduce((acc, h) => Math.max(acc, h.sortOrder), 0);
    const created: Habit = {
      id: `habit-${Date.now()}`,
      title: input.title.trim(),
      baseLabel: input.baseLabel.trim(),
      metaLabel: input.metaLabel.trim(),
      icon: input.icon,
      sortOrder: maxOrder + 1,
      archived: false,
      createdAt: new Date().toISOString(),
    };
    habits.push(created);
    await writeJson(KEYS.HABITS, habits);
    return created;
  }

  async updateHabit(id: string, input: HabitInput): Promise<void> {
    const habits = await readJson<Habit[]>(KEYS.HABITS, SEED_HABITS);
    const idx = habits.findIndex((h) => h.id === id);
    if (idx >= 0) {
      habits[idx] = {
        ...habits[idx],
        title: input.title.trim(),
        baseLabel: input.baseLabel.trim(),
        metaLabel: input.metaLabel.trim(),
        icon: input.icon,
      };
      await writeJson(KEYS.HABITS, habits);
    }
  }

  async archiveHabit(id: string): Promise<void> {
    const habits = await readJson<Habit[]>(KEYS.HABITS, SEED_HABITS);
    const idx = habits.findIndex((h) => h.id === id);
    if (idx >= 0) {
      habits[idx] = { ...habits[idx], archived: true };
      await writeJson(KEYS.HABITS, habits);
    }
  }
}

export const repository: TrazzoRepository = new WebAsyncRepository();
