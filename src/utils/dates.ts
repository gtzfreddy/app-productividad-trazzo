const SHORT_DAYS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const SHORT_MONTHS = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

/**
 * Formatea una fecha a YYYY-MM-DD respetando la zona horaria local del dispositivo
 * (evita el salto de día a medianoche UTC).
 */
export function formatLocalDate(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0);
}

export function getRecentDates(daysCount: number, endDate: Date = new Date()): string[] {
  const result: string[] = [];
  for (let i = daysCount - 1; i >= 0; i--) {
    const d = new Date(
      endDate.getFullYear(),
      endDate.getMonth(),
      endDate.getDate() - i,
      12,
      0,
      0
    );
    result.push(formatLocalDate(d));
  }
  return result;
}

export function getDayChipParts(dateStr: string, todayStr: string): {
  weekday: string;
  dayNumber: string;
  isToday: boolean;
} {
  const d = parseLocalDate(dateStr);
  return {
    weekday: SHORT_DAYS[d.getDay()],
    dayNumber: String(d.getDate()),
    isToday: dateStr === todayStr,
  };
}

export function formatHeaderDate(dateStr: string, todayStr: string): string {
  const d = parseLocalDate(dateStr);
  const dayNum = d.getDate();
  const monthName = SHORT_MONTHS[d.getMonth()];
  if (dateStr === todayStr) {
    return `Hoy · ${dayNum} ${monthName}`;
  }
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (dateStr === formatLocalDate(yesterday)) {
    return `Ayer · ${dayNum} ${monthName}`;
  }
  return `${SHORT_DAYS[d.getDay()]} · ${dayNum} ${monthName}`;
}

export function formatShortTick(dateStr: string): string {
  const d = parseLocalDate(dateStr);
  return `${d.getDate()} ${SHORT_MONTHS[d.getMonth()]}`;
}
