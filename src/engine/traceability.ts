import { DailyPulse, Habit, HabitLevel, HabitLog } from '../types/trazzo';

export interface DailyTracePoint {
  date: string;
  energy: number | null;
  clarity: number | null;
  baseCount: number;
  metaCount: number;
  totalHabits: number;
  activeRatio: number; // 0..1 (Base o Meta)
  metaRatio: number; // 0..1 (solo Meta)
}

export interface HabitImpactInsight {
  habit: Habit;
  baseDays: number;
  metaDays: number;
  activeDays: number;
  totalDays: number;
  consistencyPct: number;
  clarityWhenActive: number | null;
  clarityWhenMissed: number | null;
  energyWhenActive: number | null;
  energyWhenMissed: number | null;
  clarityDelta: number;
  energyDelta: number;
  headline: string;
}

export interface TraceabilityReport {
  points: DailyTracePoint[];
  elasticConsistencyPct: number;
  savedByBaseCount: number;
  metaCompletionsCount: number;
  avgEnergy: number | null;
  avgClarity: number | null;
  loggedPulseDays: number;
  topSummaryInsight: string;
  habitImpacts: HabitImpactInsight[];
}

function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

function avg(nums: number[]): number | null {
  if (nums.length === 0) return null;
  const sum = nums.reduce((a, b) => a + b, 0);
  return round1(sum / nums.length);
}

export function buildTraceabilityReport(
  dates: string[],
  habits: Habit[],
  logs: HabitLog[],
  pulses: DailyPulse[]
): TraceabilityReport {
  const pulseByDate = new Map<string, DailyPulse>();
  for (const p of pulses) {
    pulseByDate.set(p.date, p);
  }

  const logMap = new Map<string, HabitLevel>();
  for (const l of logs) {
    logMap.set(`${l.date}::${l.habitId}`, l.level);
  }

  const totalHabits = habits.length;
  let savedByBaseCount = 0;
  let metaCompletionsCount = 0;
  let activeDaysWithAnyData = 0;
  let possibleSlotsInTrackedDays = 0;

  const points: DailyTracePoint[] = dates.map((date) => {
    let baseCount = 0;
    let metaCount = 0;

    for (const h of habits) {
      const lv = logMap.get(`${date}::${h.id}`) ?? 0;
      if (lv === 1) baseCount++;
      if (lv === 2) metaCount++;
    }

    savedByBaseCount += baseCount;
    metaCompletionsCount += metaCount;

    const pulse = pulseByDate.get(date);
    const hasActivity = baseCount + metaCount > 0 || Boolean(pulse);
    if (hasActivity && totalHabits > 0) {
      activeDaysWithAnyData++;
      possibleSlotsInTrackedDays += totalHabits;
    }

    return {
      date,
      energy: pulse?.energy ?? null,
      clarity: pulse?.clarity ?? null,
      baseCount,
      metaCount,
      totalHabits,
      activeRatio: totalHabits > 0 ? (baseCount + metaCount) / totalHabits : 0,
      metaRatio: totalHabits > 0 ? metaCount / totalHabits : 0,
    };
  });

  const totalActiveCompletions = savedByBaseCount + metaCompletionsCount;
  const denominator =
    possibleSlotsInTrackedDays > 0
      ? possibleSlotsInTrackedDays
      : Math.max(1, dates.length * Math.max(1, totalHabits));

  const elasticConsistencyPct =
    activeDaysWithAnyData === 0
      ? 0
      : Math.round((totalActiveCompletions / denominator) * 100);

  const energyValues = points
    .map((p) => p.energy)
    .filter((v): v is number => v !== null);
  const clarityValues = points
    .map((p) => p.clarity)
    .filter((v): v is number => v !== null);

  const avgEnergy = avg(energyValues);
  const avgClarity = avg(clarityValues);

  // Calcular correlación de cada hábito contra Energía y Claridad
  const trackedDates = dates.filter((d) => {
    const hasLog = habits.some((h) => (logMap.get(`${d}::${h.id}`) ?? 0) > 0);
    return hasLog || pulseByDate.has(d);
  });
  const effectiveTotalDays = Math.max(1, trackedDates.length);

  const habitImpacts: HabitImpactInsight[] = habits.map((habit) => {
    let baseDays = 0;
    let metaDays = 0;
    const clarityActive: number[] = [];
    const clarityMissed: number[] = [];
    const energyActive: number[] = [];
    const energyMissed: number[] = [];

    for (const d of dates) {
      const lv = logMap.get(`${d}::${habit.id}`) ?? 0;
      if (lv === 1) baseDays++;
      if (lv === 2) metaDays++;

      const pulse = pulseByDate.get(d);
      if (pulse) {
        if (lv >= 1) {
          clarityActive.push(pulse.clarity);
          energyActive.push(pulse.energy);
        } else {
          clarityMissed.push(pulse.clarity);
          energyMissed.push(pulse.energy);
        }
      }
    }

    const activeDays = baseDays + metaDays;
    const consistencyPct =
      trackedDates.length === 0
        ? 0
        : Math.round((activeDays / effectiveTotalDays) * 100);

    const cAct = avg(clarityActive);
    const cMis = avg(clarityMissed);
    const eAct = avg(energyActive);
    const eMis = avg(energyMissed);

    const clarityDelta =
      cAct !== null && cMis !== null ? round1(cAct - cMis) : 0;
    const energyDelta =
      eAct !== null && eMis !== null ? round1(eAct - eMis) : 0;

    let headline = 'Registra algunos días más para medir su impacto personal.';
    if (cAct !== null && cMis !== null && clarityActive.length >= 2) {
      if (clarityDelta >= 0.4 || energyDelta >= 0.4) {
        const bestMetric =
          clarityDelta >= energyDelta ? 'Claridad mental' : 'Energía física';
        const hi = clarityDelta >= energyDelta ? cAct : eAct;
        const lo = clarityDelta >= energyDelta ? cMis : eMis;
        headline = `Al cumplir al menos Base (${habit.baseLabel}), tu ${bestMetric.toLowerCase()} sube de ${lo} a ${hi}/5.`;
      } else {
        headline = `Mantienes un promedio estable de ${cAct}/5 en claridad cuando cumples ${habit.title.toLowerCase()}.`;
      }
    } else if (cAct !== null && eAct !== null) {
      headline = `Días cumplidos promedian ${eAct}/5 en energía y ${cAct}/5 en claridad mental.`;
    }

    return {
      habit,
      baseDays,
      metaDays,
      activeDays,
      totalDays: trackedDates.length,
      consistencyPct,
      clarityWhenActive: cAct,
      clarityWhenMissed: cMis,
      energyWhenActive: eAct,
      energyWhenMissed: eMis,
      clarityDelta,
      energyDelta,
      headline,
    };
  });

  habitImpacts.sort(
    (a, b) =>
      b.clarityDelta + b.energyDelta - (a.clarityDelta + a.energyDelta) ||
      b.consistencyPct - a.consistencyPct
  );

  let topSummaryInsight =
    'Marca tus hábitos hoy y registra tu pulso de 5 segundos para empezar a trazar tu curva de calidad de vida.';

  if (clarityValues.length >= 3 && habitImpacts.length > 0) {
    const leader = habitImpacts[0];
    if (leader.clarityDelta > 0 || leader.energyDelta > 0) {
      topSummaryInsight = `${leader.habit.title} es hoy tu hábito ancla: cumplir al menos su Base (${leader.habit.baseLabel}) impulsa tu claridad (${leader.clarityWhenActive}/5) y salvaste ${savedByBaseCount} trazos en días exigentes.`;
    } else {
      topSummaryInsight = `Llevas ${elasticConsistencyPct}% de constancia elástica con ${savedByBaseCount} hábitos sostenidos gracias a tu nivel Base.`;
    }
  } else if (totalActiveCompletions > 0) {
    topSummaryInsight = `Ya iniciaste tu historial real (${totalActiveCompletions} trazos registrados). Con 3+ días de Pulso verás correlaciones automáticas aquí.`;
  }

  return {
    points,
    elasticConsistencyPct,
    savedByBaseCount,
    metaCompletionsCount,
    avgEnergy,
    avgClarity,
    loggedPulseDays: clarityValues.length,
    topSummaryInsight,
    habitImpacts,
  };
}

/**
 * Genera una simulación realista de 14 días en memoria (sin tocar SQLite)
 * para que el usuario pueda explorar la gráfica y correlaciones desde el día 1.
 */
export function buildPreviewDataset(
  dates14: string[],
  habits: Habit[]
): { logs: HabitLog[]; pulses: DailyPulse[] } {
  // Patrón realista: días altos, un par de días difíciles salvados por Base, y un día de caída
  const dayProfiles: Array<{
    levels: HabitLevel[];
    energy: number;
    clarity: number;
  }> = [
    { levels: [2, 1, 2, 1, 1], energy: 4, clarity: 4 },
    { levels: [2, 2, 2, 2, 2], energy: 5, clarity: 5 },
    { levels: [1, 1, 2, 1, 0], energy: 3, clarity: 4 },
    { levels: [0, 0, 1, 0, 0], energy: 2, clarity: 2 }, // Día difícil sin dormir bien ni meditar
    { levels: [1, 1, 1, 1, 1], energy: 3, clarity: 4 }, // Día salvado 100% con Base
    { levels: [2, 1, 2, 2, 1], energy: 4, clarity: 4 },
    { levels: [2, 2, 2, 1, 2], energy: 5, clarity: 5 },
    { levels: [1, 0, 1, 1, 1], energy: 3, clarity: 3 },
    { levels: [0, 1, 1, 0, 1], energy: 2, clarity: 3 },
    { levels: [2, 1, 2, 2, 2], energy: 4, clarity: 5 },
    { levels: [2, 2, 2, 2, 1], energy: 5, clarity: 5 },
    { levels: [1, 1, 2, 1, 1], energy: 4, clarity: 4 }, // Salvado con Base
    { levels: [2, 1, 2, 2, 2], energy: 4, clarity: 5 },
    { levels: [2, 2, 2, 2, 2], energy: 5, clarity: 5 },
  ];

  const logs: HabitLog[] = [];
  const pulses: DailyPulse[] = [];

  dates14.forEach((date, idx) => {
    const profile = dayProfiles[idx % dayProfiles.length];
    habits.forEach((h, hIdx) => {
      const level = profile.levels[hIdx % profile.levels.length];
      if (level > 0) {
        logs.push({
          date,
          habitId: h.id,
          level,
          updatedAt: date,
        });
      }
    });
    pulses.push({
      date,
      energy: profile.energy,
      clarity: profile.clarity,
      updatedAt: date,
    });
  });

  return { logs, pulses };
}
