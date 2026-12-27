import { formatClock, formatNumber, normalize, parseTime, type Reader } from '@lozema/core';

/** Reads `9:30:05`, `9:30`, `9`, `9:30:05 م` and `9:30:05 PM`, in either digits, as `09:30:05`. */
export const readClock = (typed: string): string | null => {
  const [, clock, seconds, half] = /^(\d{1,2}\s*[:.]\s*\d{2})\s*[:.]\s*([0-5]\d)\s*(\D*)$/.exec(normalize(typed).trim()) ?? [];
  const time = parseTime(clock ? `${clock} ${half}`.trim() : typed);
  return time && `${time}:${seconds ?? '00'}`;
};
/** `09:30:05`, or `9:30:05 ص` and `9:30:05 AM` on 12 hours. */
export const writeClock = (time: string, reader: Reader, hour12: boolean, withSeconds: boolean): string => {
  const [clock, half] = formatClock(time, reader, hour12).split(' ');
  return `${clock}${withSeconds ? `:${formatNumber(Number(time.slice(6)), reader, { minimumIntegerDigits: 2 })}` : ''}${half ? ` ${half}` : ''}`;
};
const DAY = 86_400;
/** So many seconds later, over midnight too. */
export const addSeconds = (time: string, seconds: number): string => {
  const [hour = 0, minute = 0, second = 0] = time.split(':').map(Number);
  const all = (((hour * 3600 + minute * 60 + second + seconds) % DAY) + DAY) % DAY;
  return [Math.floor(all / 3600), Math.floor(all / 60) % 60, all % 60].map(part => String(part).padStart(2, '0')).join(':');
};
