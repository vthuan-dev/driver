const vietnamClock = require('../utils/vietnamClock');
const { User, FakeNotification, AppSetting } = require('../models');

// @desc    Get fake notifications for driver/customer
// @route   GET /api/driver/fake-notifications
// @access  Private (Driver/Customer)
exports.getFakeNotifications = async (req, res) => {
  try {
    // Get region from query or default to 'north'
    const region = req.query.region || 'north';

    // Validate region
    if (!['north', 'central', 'south'].includes(region)) {
      return res.status(400).json({
        success: false,
        message: 'Vùng miền không hợp lệ'
      });
    }

    // Get all active templates for this region
    const templatesList = await FakeNotification.findAll({
      where: {
        region,
        isActive: true
      },
      order: [['createdAt', 'DESC']],
      attributes: { exclude: ['createdById'] }
    });

    const templates = templatesList.map(t => {
      const data = t.toJSON();
      data._id = data.id;
      Object.assign(data, vietnamClock());
      return data;
    });

    // Lấy cài đặt từ database
    let settings = await AppSetting.findOne();
    if (!settings) {
      settings = {
        minFakeCount: 3,
        maxFakeCount: 4,
        minFakeInterval: 15,
        maxFakeInterval: 30
      };
    }

    // Random số lượng theo cấu hình hoặc lấy tất cả nếu có query param
    const returnAll = req.query.all === 'true';
    const limitQuery = req.query.limit ? parseInt(req.query.limit) : null;

    let selected;
    if (returnAll) {
      selected = templates;
    } else if (limitQuery) {
      selected = templates.slice(0, limitQuery);
    } else {
      const minCount = settings.minFakeCount || 10;
      const maxCount = settings.maxFakeCount || 10;
      const count = Math.min(
        templates.length,
        Math.floor(Math.random() * (maxCount - minCount + 1)) + minCount
      );

      const shuffled = [...templates].sort(() => 0.5 - Math.random());
      selected = shuffled.slice(0, count);
    }

    res.status(200).json({
      success: true,
      data: selected,
      settings: {
        minInterval: settings.minFakeInterval,
        maxInterval: settings.maxFakeInterval
      }
    });
  } catch (error) {
    console.error('Error getting fake notifications:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy thông báo'
    });
  }
};

// @desc    Direct notification viewers to the app download flow
// @route   POST /api/driver/fake-notifications/:id/accept
// @access  Private (Driver/Customer)
exports.acceptFakeNotification = async (req, res) => {
  try {
    // Check if template exists
    const template = await FakeNotification.findByPk(req.params.id);

    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thông báo'
      });
    }

    // This website directs viewers to the app; it does not assign a ride.
    return res.status(403).json({
      success: false,
      code: 'APP_DOWNLOAD_REQUIRED',
      message: 'Bạn vui lòng tải app để nhận thông tin cuốc này.',
      plans: [{ id: '1y', price: 400000 }, { id: 'lifetime', price: 1000000 }]
    });
  } catch (error) {
    console.error('Error accepting fake notification:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi nhận cuốc'
    });
  }
};
