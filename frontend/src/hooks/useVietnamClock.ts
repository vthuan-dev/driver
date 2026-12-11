import { useEffect, useState } from 'react';

// Refresh on resume as mobile browsers can suspend background timers.
export function useVietnamClock() {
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
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit',
    day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(now);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find(p => p.type === type)!.value;
  const weekday = now.toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', weekday: 'long' });
  const time = `${part('hour')}:${part('minute')}`;
  const date = `${part('year')}-${part('month')}-${part('day')}`;
  const dateLabel = `${weekday.charAt(0).toUpperCase() + weekday.slice(1)}, ${part('day')}/${part('month')}/${part('year')}`;
  const label = `${time} · ${dateLabel}`;
  return { time, date, label, dateLabel };
}
