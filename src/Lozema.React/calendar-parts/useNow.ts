import { fromMoment } from '@lozema/core';
import { useEffect, useState } from 'react';
import { useDateSettings } from '../index';

/** The day and time of the page. Renewed every minute, so that a page left open over midnight is right. */
export const useNow = (): { date: string; time: string; zone: string } => {
  const { now, timeZone } = useDateSettings();
  const [present, setPresent] = useState(() => new Date().toISOString());
  useEffect(() => {
    if (now) return undefined;
    const timer = setInterval(() => setPresent(new Date().toISOString()), 60_000);
    return () => clearInterval(timer);
  }, [now]);
  const zone = timeZone ?? new Intl.DateTimeFormat().resolvedOptions().timeZone;
  return { ...fromMoment(now ?? present, zone), zone };
};
