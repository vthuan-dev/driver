import { useEffect, useState } from 'react';

// Refresh on resume as mobile browsers can suspend background timers.
export function useVietnamClock(dayOffset = 0) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const refresh = () => setNow(previous => {
      const current = new Date();
      return Math.floor(previous.getTime() / 60000) === Math.floor(current.getTime() / 60000) ? previous : current;
    });
    const timer = window.setInterval(refresh, 1000);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  const displayDay = new Date(now.getTime() + dayOffset * 86400000);
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit',
    day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  });
  const parts = formatter.formatToParts(now);
  const dateParts = formatter.formatToParts(displayDay);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find(p => p.type === type)!.value;
  const datePart = (type: Intl.DateTimeFormatPartTypes) => dateParts.find(p => p.type === type)!.value;
  const weekday = displayDay.toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', weekday: 'long' });
  const time = `${part('hour')}:${part('minute')}`;
  const date = `${datePart('year')}-${datePart('month')}-${datePart('day')}`;
  const dateLabel = `${weekday.charAt(0).toUpperCase() + weekday.slice(1)}, ${datePart('day')}/${datePart('month')}/${datePart('year')}`;
  const label = `${time} · ${dateLabel}`;
  return { time, date, label, dateLabel };
}
