const test = require('node:test');
const assert = require('node:assert/strict');
const models = require('../models');
const controller = require('./driverFakeNotificationController');

test('acceptFakeNotification returns 409 already-claimed message for existing notification', async (t) => {
  const originalFindByPk = models.FakeNotification.findByPk;
  t.after(() => {
    models.FakeNotification.findByPk = originalFindByPk;
  });
  models.FakeNotification.findByPk = async () => ({ id: 42 });

  const res = {
    statusCode: 0,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };

  await controller.acceptFakeNotification({ params: { id: '42' } }, res);

  assert.equal(res.statusCode, 409);
  assert.deepEqual(res.body, {
    success: false,
    message: 'Đã có tài xế nhận cuốc, vui lòng đợi cuốc tiếp theo',
  });
});

test('acceptFakeNotification returns 404 when notification is missing', async (t) => {
  const originalFindByPk = models.FakeNotification.findByPk;
  t.after(() => {
    models.FakeNotification.findByPk = originalFindByPk;
  });
  models.FakeNotification.findByPk = async () => null;

  const res = {
    statusCode: 0,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };

  await controller.acceptFakeNotification({ params: { id: '9999' } }, res);

  assert.equal(res.statusCode, 404);
  assert.deepEqual(res.body, {
    success: false,
    message: 'Không tìm thấy thông báo',
  });
});
