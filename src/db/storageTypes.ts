import { DailyPulse, Habit, HabitInput, HabitLevel, HabitLog } from '../types/trazzo';

export interface TrazzoSnapshot {
  habits: Habit[];
  logs: HabitLog[];
  pulses: DailyPulse[];
}

export interface TrazzoRepository {
  init(): Promise<void>;
  loadSnapshot(startDate: string, endDate: string): Promise<TrazzoSnapshot>;
  setHabitLevel(date: string, habitId: string, level: HabitLevel): Promise<void>;
  saveDailyPulse(date: string, energy: number, clarity: number, note?: string): Promise<void>;
  createHabit(input: HabitInput): Promise<Habit>;
  updateHabit(id: string, input: HabitInput): Promise<void>;
  archiveHabit(id: string): Promise<void>;
}
