// Keep notification dates consistent regardless of the server timezone.
module.exports = function vietnamClock(now = new Date(), dayOffset = 0) {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit',
    day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  });
  const parts = formatter.formatToParts(now);
  const dateParts = formatter.formatToParts(new Date(now.getTime() + dayOffset * 86400000));
  const part = type => parts.find(p => p.type === type).value;
  const datePart = type => dateParts.find(p => p.type === type).value;
  return {
    displayDate: `${datePart('year')}-${datePart('month')}-${datePart('day')}`,
    displayTime: `${part('hour')}:${part('minute')}`
  };
};
