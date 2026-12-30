import * as SQLite from 'expo-sqlite';
import {
  DailyPulse,
  Habit,
  HabitIconName,
  HabitInput,
  HabitLevel,
  HabitLog,
} from '../types/trazzo';
import { SEED_HABITS } from './seedHabits';
import { TrazzoRepository, TrazzoSnapshot } from './storageTypes';

interface HabitRow {
  id: string;
  title: string;
  base_label: string;
  meta_label: string;
  icon: string;
  sort_order: number;
  archived: number;
  created_at: string;
}

interface LogRow {
  date: string;
  habit_id: string;
  level: number;
  updated_at: string;
}

interface PulseRow {
  date: string;
  energy: number;
  clarity: number;
  note: string | null;
  updated_at: string;
}

class NativeSQLiteRepository implements TrazzoRepository {
  private dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

  private getDb(): Promise<SQLite.SQLiteDatabase> {
    if (!this.dbPromise) {
      this.dbPromise = SQLite.openDatabaseAsync('trazzo_v1.db');
    }
    return this.dbPromise;
  }

  async init(): Promise<void> {
    const db = await this.getDb();
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS habits (
        id TEXT PRIMARY KEY NOT NULL,
        title TEXT NOT NULL,
        base_label TEXT NOT NULL,
        meta_label TEXT NOT NULL,
        icon TEXT NOT NULL,
        sort_order INTEGER NOT NULL,
        archived INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS habit_logs (
        date TEXT NOT NULL,
        habit_id TEXT NOT NULL,
        level INTEGER NOT NULL,
        updated_at TEXT NOT NULL,
        PRIMARY KEY (date, habit_id)
      );
      CREATE TABLE IF NOT EXISTS daily_pulses (
        date TEXT PRIMARY KEY NOT NULL,
        energy INTEGER NOT NULL,
        clarity INTEGER NOT NULL,
        note TEXT,
        updated_at TEXT NOT NULL
      );
    `);

    const countRow = await db.getFirstAsync<{ total: number }>(
      'SELECT COUNT(*) as total FROM habits'
    );
    if (!countRow || countRow.total === 0) {
      for (const h of SEED_HABITS) {
        await db.runAsync(
          `INSERT OR IGNORE INTO habits (id, title, base_label, meta_label, icon, sort_order, archived, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            h.id,
            h.title,
            h.baseLabel,
            h.metaLabel,
            h.icon,
            h.sortOrder,
            h.archived ? 1 : 0,
            h.createdAt,
          ]
        );
      }
    }
  }

  async loadSnapshot(startDate: string, endDate: string): Promise<TrazzoSnapshot> {
    const db = await this.getDb();
    const [habitRows, logRows, pulseRows] = await Promise.all([
      db.getAllAsync<HabitRow>(
        'SELECT * FROM habits WHERE archived = 0 ORDER BY sort_order ASC'
      ),
      db.getAllAsync<LogRow>(
        'SELECT * FROM habit_logs WHERE date >= ? AND date <= ?',
        [startDate, endDate]
      ),
      db.getAllAsync<PulseRow>(
        'SELECT * FROM daily_pulses WHERE date >= ? AND date <= ? ORDER BY date ASC',
        [startDate, endDate]
      ),
    ]);

    return {
      habits: habitRows.map((r) => ({
        id: r.id,
        title: r.title,
        baseLabel: r.base_label,
        metaLabel: r.meta_label,
        icon: r.icon as HabitIconName,
        sortOrder: r.sort_order,
        archived: r.archived === 1,
        createdAt: r.created_at,
      })),
      logs: logRows.map((r) => ({
        date: r.date,
        habitId: r.habit_id,
        level: r.level as HabitLevel,
        updatedAt: r.updated_at,
      })),
      pulses: pulseRows.map((r) => ({
        date: r.date,
        energy: r.energy,
        clarity: r.clarity,
        note: r.note ?? undefined,
        updatedAt: r.updated_at,
      })),
    };
  }

  async setHabitLevel(date: string, habitId: string, level: HabitLevel): Promise<void> {
    const db = await this.getDb();
    if (level === 0) {
      await db.runAsync(
        'DELETE FROM habit_logs WHERE date = ? AND habit_id = ?',
        [date, habitId]
      );
      return;
    }
    await db.runAsync(
      `INSERT INTO habit_logs (date, habit_id, level, updated_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(date, habit_id) DO UPDATE SET level = excluded.level, updated_at = excluded.updated_at`,
      [date, habitId, level, new Date().toISOString()]
    );
  }

  async saveDailyPulse(
    date: string,
    energy: number,
    clarity: number,
    note?: string
  ): Promise<void> {
    const db = await this.getDb();
    await db.runAsync(
      `INSERT INTO daily_pulses (date, energy, clarity, note, updated_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(date) DO UPDATE SET
         energy = excluded.energy,
         clarity = excluded.clarity,
         note = excluded.note,
         updated_at = excluded.updated_at`,
      [date, energy, clarity, note ?? null, new Date().toISOString()]
    );
  }

  async createHabit(input: HabitInput): Promise<Habit> {
    const db = await this.getDb();
    const maxRow = await db.getFirstAsync<{ maxOrder: number | null }>(
      'SELECT MAX(sort_order) as maxOrder FROM habits'
    );
    const nextOrder = (maxRow?.maxOrder ?? 0) + 1;
    const created: Habit = {
      id: `habit-${Date.now()}`,
      title: input.title.trim(),
      baseLabel: input.baseLabel.trim(),
      metaLabel: input.metaLabel.trim(),
      icon: input.icon,
      sortOrder: nextOrder,
      archived: false,
      createdAt: new Date().toISOString(),
    };
    await db.runAsync(
      `INSERT INTO habits (id, title, base_label, meta_label, icon, sort_order, archived, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 0, ?)`,
      [
        created.id,
        created.title,
        created.baseLabel,
        created.metaLabel,
        created.icon,
        created.sortOrder,
        created.createdAt,
      ]
    );
    return created;
  }

  async updateHabit(id: string, input: HabitInput): Promise<void> {
    const db = await this.getDb();
    await db.runAsync(
      `UPDATE habits SET title = ?, base_label = ?, meta_label = ?, icon = ? WHERE id = ?`,
      [input.title.trim(), input.baseLabel.trim(), input.metaLabel.trim(), input.icon, id]
    );
  }

  async archiveHabit(id: string): Promise<void> {
    const db = await this.getDb();
    await db.runAsync('UPDATE habits SET archived = 1 WHERE id = ?', [id]);
  }
}

export const repository: TrazzoRepository = new NativeSQLiteRepository();
