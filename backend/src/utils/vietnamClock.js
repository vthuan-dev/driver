// Keep notification dates consistent regardless of the server timezone.
module.exports = function vietnamClock(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit',
    day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  }).formatToParts(now);
  const part = type => parts.find(p => p.type === type).value;
  return {
    displayDate: `${part('year')}-${part('month')}-${part('day')}`,
    displayTime: `${part('hour')}:${part('minute')}`
  };
};
