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

test('notification date is tomorrow in Vietnam and advances at Vietnam midnight', () => {
  assert.deepEqual(vietnamClock(new Date('2026-12-16T16:59:59Z'), 1), { displayDate: '2026-12-17', displayTime: '23:59' });
  assert.deepEqual(vietnamClock(new Date('2026-12-16T17:00:00Z'), 1), { displayDate: '2026-12-18', displayTime: '00:00' });
});

test('tomorrow rolls over months, years and leap days', () => {
  for (const [now, tomorrow] of [
    ['2026-12-31T03:00:00Z', '2027-01-01'],
    ['2027-01-31T03:00:00Z', '2027-02-01'],
    ['2028-02-28T03:00:00Z', '2028-02-29'],
    ['2028-02-29T03:00:00Z', '2028-03-01'],
    ['2027-02-28T03:00:00Z', '2027-03-01'],
  ]) {
    assert.equal(vietnamClock(new Date(now), 1).displayDate, tomorrow);
  }
});
