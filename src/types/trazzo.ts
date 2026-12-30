export type HabitLevel = 0 | 1 | 2; // 0 = Pendiente, 1 = Base, 2 = Meta

export type HabitIconName =
  | 'moon'
  | 'lotus'
  | 'droplet'
  | 'globe'
  | 'book'
  | 'spark';

export interface Habit {
  id: string;
  title: string;
  baseLabel: string;
  metaLabel: string;
  icon: HabitIconName;
  sortOrder: number;
  archived: boolean;
  createdAt: string;
}

export interface HabitLog {
  date: string; // YYYY-MM-DD en hora local
  habitId: string;
  level: HabitLevel;
  updatedAt: string;
}

export interface DailyPulse {
  date: string; // YYYY-MM-DD en hora local
  energy: number; // 1 a 5
  clarity: number; // 1 a 5
  note?: string;
  updatedAt: string;
}

export interface HabitInput {
  title: string;
  baseLabel: string;
  metaLabel: string;
  icon: HabitIconName;
}
