const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function setup(filename = 'fakeNotificationController.js') {
  const stored = { id: 1, displayTime: '20:32', displayDate: '2026-01-01' };
  const template = {
    toJSON: () => ({ ...stored }),
    update: async data => Object.assign(stored, data),
  };
  const models = {
    FakeNotification: {
      create: async data => { Object.assign(stored, data); return template; },
      findByPk: async () => template,
      findAll: async () => [template],
    },
    AppSetting: { findOne: async () => ({}) },
  };
  let date = '2026-12-12';
  const controller = {};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, filename), 'utf8'), {
    exports: controller,
    require: name => {
      if (name === '../models') return models;
      if (name === '../utils/vietnamClock') return (_, dayOffset) => {
        assert.equal(dayOffset, 1);
        return { displayDate: date, displayTime: '09:10' };
      };
      throw new Error(`Unexpected import: ${name}`);
    },
    console,
  });
  const res = { status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } };
  return { controller, stored, res, nextDay: () => { date = '2026-12-13'; } };
}

test('create saves the chosen hour and uses tomorrow in Vietnam', async () => {
  const { controller, stored, res } = setup();
  await controller.createTemplate({ user: { id: 1 }, body: { displayTime: '05:45', displayDate: '2000-01-01' } }, res);
  assert.equal(res.code, 201);
  assert.equal(stored.displayTime, '05:45');
  assert.equal(stored.displayDate, '2026-12-12');
  assert.equal(res.body.data.displayTime, '05:45');
});

test('editing changes the chosen hour; editing other fields preserves it', async () => {
  const { controller, stored, res } = setup();
  await controller.updateTemplate({ params: { id: 1 }, body: { displayTime: '23:59' } }, res);
  assert.equal(res.code, 200);
  assert.equal(stored.displayTime, '23:59');
  await controller.updateTemplate({ params: { id: 1 }, body: { note: 'Updated' } }, res);
  assert.equal(stored.displayTime, '23:59');
  assert.equal(res.body.data.displayTime, '23:59');
});

test('admin reads and toggles preserve the stored hour while tomorrow advances', async () => {
  const { controller, res, nextDay } = setup();
  await controller.getAllTemplates({}, res);
  assert.equal(res.body.data.templates[0].displayTime, '20:32');
  nextDay();
  await controller.getTemplateById({ params: { id: 1 } }, res);
  assert.equal(res.body.data.displayTime, '20:32');
  assert.equal(res.body.data.displayDate, '2026-12-13');
  await controller.toggleTemplate({ params: { id: 1 } }, res);
  assert.equal(res.body.data.displayTime, '20:32');
});

test('driver reads keep the chosen hour across Vietnam midnight', async () => {
  const { controller, res, nextDay } = setup('driverFakeNotificationController.js');
  const req = { query: { region: 'north', all: 'true' } };
  await controller.getFakeNotifications(req, res);
  assert.equal(res.body.data[0].displayTime, '20:32');
  assert.equal(res.body.data[0].displayDate, '2026-12-12');
  nextDay();
  await controller.getFakeNotifications(req, res);
  assert.equal(res.body.data[0].displayTime, '20:32');
  assert.equal(res.body.data[0].displayDate, '2026-12-13');
});
