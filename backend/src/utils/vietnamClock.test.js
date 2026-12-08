const test = require('node:test');
const assert = require('node:assert/strict');
const vietnamClock = require('./vietnamClock');

test('Vietnam midnight advances the calendar date before UTC midnight', () => {
  assert.deepEqual(vietnamClock(new Date('2026-12-08T16:59:59Z')), { displayDate: '2026-12-08', displayTime: '23:59' });
  assert.deepEqual(vietnamClock(new Date('2026-12-08T17:00:00Z')), { displayDate: '2026-12-09', displayTime: '00:00' });
});

test('Vietnam time handles year and leap day boundaries', () => {
  assert.deepEqual(vietnamClock(new Date('2026-12-31T17:00:00Z')), { displayDate: '2027-01-01', displayTime: '00:00' });
  assert.deepEqual(vietnamClock(new Date('2028-02-28T17:00:00Z')), { displayDate: '2028-02-29', displayTime: '00:00' });
});
