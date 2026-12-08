import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { driverFakeNotificationsAPI } from '../../services/api';
import './DriverDashboard.css';
import './AppDownloadGuide.css';
import { useVietnamClock } from '../../hooks/useVietnamClock';
import { getPlaceImage } from './FeaturedRidesSection';

type Props = {
  user?: {
    status: string;
    [key: string]: any;
  } | null;
  region?: 'north' | 'central' | 'south';
  limit?: number;
  onRequireAuth?: () => void;
  onDownloadApp: () => void;
  onRegisterClick?: () => void;
  onViewAllClick?: () => void;
};

const FakeNotificationBanner = ({
  user,
  region = 'north',
  limit,
  onDownloadApp,
  onViewAllClick,
}: Props) => {
  const [fakeNotifications, setFakeNotifications] = useState<any[]>([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const clock = useVietnamClock();
  const [showAppGuide, setShowAppGuide] = useState(false);
  const downloadButtonRef = useRef<HTMLButtonElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!showAppGuide) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    downloadButtonRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowAppGuide(false);
      if (event.key === 'Tab') {
        const buttons = document.querySelectorAll<HTMLButtonElement>('.app-download-guide button');
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault(); last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault(); first?.focus();
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      previousFocus?.focus({ preventScroll: true });
    };
  }, [showAppGuide]);

  const fetchFakeNotifications = async (currentRegion: string) => {
    try {
      setLoadingNotifications(true);
      const response = await driverFakeNotificationsAPI.getFakeNotifications(currentRegion, true);
      const newNotifications = response.data?.data || [];
      setFakeNotifications(newNotifications);

      if (newNotifications.length > 0) {
        // Bắn thông báo đẩy ra Desktop / Mobile nếu có quyền
        if ('Notification' in window && Notification.permission === 'granted') {
          const notif = newNotifications[0];
          const systemNotification = new Notification(`🔔 Có cuốc xe ${notif.carType} chỗ mới!`, {
            body: `${notif.startPoint} ➔ ${notif.endPoint}\nGiá: ${Number(notif.price).toLocaleString('vi-VN')}đ`,
            icon: '/vite.svg',
            requireInteraction: true
          });

          systemNotification.onclick = () => {
            window.focus();
            systemNotification.close();
          };
        }
      }

      if (timeoutRef.current) clearTimeout(timeoutRef.current);

      let min = 15;
      let max = 30;
      if (response.data?.settings) {
        min = response.data.settings.minInterval || 15;
        max = response.data.settings.maxInterval || 30;
      }

      const randomMinutes = Math.floor(Math.random() * (max - min + 1)) + min;
      timeoutRef.current = setTimeout(() => {
        fetchFakeNotifications(currentRegion);
      }, randomMinutes * 60 * 1000);
    } catch (error: any) {
      console.error('Error fetching fake notifications:', error);
    } finally {
      setLoadingNotifications(false);
    }
  };

  useEffect(() => {
    if (user?.status === 'approved') {
      if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
      }
    }
    fetchFakeNotifications(region);
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [user?.status, region]);

  // Hiển thị đầy đủ số lượng cuốc xe ảo do admin tạo (render tương ứng số cuốc admin thêm)
  const displayList = limit ? fakeNotifications.slice(0, limit) : fakeNotifications;

  if (displayList.length === 0) {
    return null;
  }

  return (
    <div className="fake-notifications-section">
      {/* Section Header matching user image */}
      <div className="section-header">
        <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>
          🔔 Bạn có cuốc xe có thể nhận
        </h3>
        {onViewAllClick ? (
          <button
            type="button"
            className="featured-view-all-btn"
            onClick={onViewAllClick}
            style={{
              background: 'none',
              border: 'none',
              color: '#00b14f',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <span>Xem tất cả</span>
            <span style={{ fontSize: '14px', fontWeight: 'bold' }}>›</span>
          </button>
        ) : loadingNotifications ? (
          <span className="loading-spinner">⟳</span>
        ) : (
          <span className="ride-latest-badge">Mới nhất</span>
        )}
      </div>

      <AnimatePresence>
        <div className="fake-notifications-list">
          {displayList.map((notification, index) => (
            <motion.div
              key={notification._id || index}
              className="fake-notification-card"
              initial={{ opacity: 0, y: -15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.25, delay: index * 0.08 }}
            >
              {/* Row 1: Time */}
              <div className="ride-card-header">
                <span className="ride-time-wrap">
                  <span className="ride-time-icon">🕐</span>
                  <span className="ride-time-text">{clock.label}</span>
                </span>
                <span className="ride-latest-badge" style={{ fontSize: '11px', padding: '3px 8px', fontWeight: 700 }}>
                  ⚡ Cuốc hot
                </span>
              </div>

              {/* Row 2: Car type + Route on left, Price on right (moved down & shifted left) */}
              <div className="ride-summary-row">
                <div className="ride-summary-container">
                  <div className="ride-cartype">
                    🚗 Có tài xế bắn cuốc {notification.carType} chỗ
                  </div>
                  <div className="ride-summary-route">
                    <span className="ride-pin ride-pin-start">📍</span>
                    <span className="ride-summary-point ride-point-start">{notification.startPoint}</span>
                    <span className="ride-summary-arrow">→</span>
                    <span className="ride-pin ride-pin-end">📍</span>
                    <span className="ride-summary-point ride-point-end">{notification.endPoint}</span>
                  </div>
                </div>

                <span className="ride-price-block">
                  <span className="ride-price">{Number(notification.price).toLocaleString('vi-VN')}đ</span>
                  <span className="ride-price-label">Giá chuyến</span>
                </span>
              </div>

              {/* Dynamic Google Maps Route View */}
              <div
                className="featured-map-view"
                title="Nhấn để mở chỉ đường trên Google Maps"
                onClick={() => {
                  const start = notification.startDetail || notification.startPoint;
                  const end = notification.endDetail || notification.endPoint;
                  const url = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(start + ', Việt Nam')}&destination=${encodeURIComponent(end + ', Việt Nam')}`;
                  window.open(url, '_blank');
                }}
              >
                <div className="featured-map-bg">
                  <iframe
                    title={`Bản đồ ${notification.startPoint} đến ${notification.endPoint}`}
                    src={`https://maps.google.com/maps?saddr=${encodeURIComponent((notification.startDetail || notification.startPoint) + ', Việt Nam')}&daddr=${encodeURIComponent((notification.endDetail || notification.endPoint) + ', Việt Nam')}&output=embed`}
                    className="featured-map-iframe"
                    loading="lazy"
                  />
                </div>

                <div className="featured-map-expand-badge">
                  <span>🗺️ Google Maps</span>
                  <span style={{ fontSize: '11px', fontWeight: 800 }}>↗</span>
                </div>

                {/* Start Point Marker Card */}
                <div className="featured-map-marker featured-map-marker--start">
                  {getPlaceImage(notification.startPoint, notification.startDetail) ? (
                    <img
                      src={getPlaceImage(notification.startPoint, notification.startDetail)!}
                      alt={notification.startDetail || notification.startPoint}
                      className="marker-img"
                      onError={(e: any) => { e.currentTarget.style.display = 'none'; }}
                    />
                  ) : (
                    <div className="marker-img-placeholder marker-img-placeholder--start">
                      <span>📍</span>
                    </div>
                  )}
                  <div className="marker-content">
                    <span className="marker-badge marker-badge--start">Điểm đón</span>
                    <div className="marker-address">{notification.startDetail || notification.startPoint}</div>
                  </div>
                </div>

                {/* End Point Marker Card */}
                <div className="featured-map-marker featured-map-marker--end">
                  {getPlaceImage(notification.endPoint, notification.endDetail) ? (
                    <img
                      src={getPlaceImage(notification.endPoint, notification.endDetail)!}
                      alt={notification.endDetail || notification.endPoint}
                      className="marker-img"
                      onError={(e: any) => { e.currentTarget.style.display = 'none'; }}
                    />
                  ) : (
                    <div className="marker-img-placeholder marker-img-placeholder--end">
                      <span>🏁</span>
                    </div>
                  )}
                  <div className="marker-content">
                    <span className="marker-badge marker-badge--end">Điểm đến</span>
                    <div className="marker-address">{notification.endDetail || notification.endPoint}</div>
                  </div>
                </div>
              </div>

              {/* Row 3: Timeline Route Box (Điểm đón -> Điểm đến) */}
              <div className="ride-timeline">
                <div className="ride-timeline-row">
                  <span className="ride-marker ride-marker-start" />
                  <div className="ride-timeline-content">
                    <div className="ride-point-head">
                      <span className="ride-badge ride-badge-start">📍 Điểm đón</span>
                      <span className="ride-point-name">
                        {notification.startDetail || notification.startPoint}
                      </span>
                    </div>
                    {notification.startArea && (
                      <div className="ride-point-area">Khu vực: {notification.startArea}</div>
                    )}
                  </div>
                </div>

                <div className="ride-timeline-connector" />

                <div className="ride-timeline-row">
                  <span className="ride-marker ride-marker-end" />
                  <div className="ride-timeline-content">
                    <div className="ride-point-head">
                      <span className="ride-badge ride-badge-end">📍 Điểm đến</span>
                      <span className="ride-point-name">
                        {notification.endDetail || notification.endPoint}
                      </span>
                    </div>
                    {notification.endArea && (
                      <div className="ride-point-area">Khu vực: {notification.endArea}</div>
                    )}
                  </div>
                </div>
              </div>

              {/* Row 4: Additional Requirements / Note box */}
              {notification.note && (
                <div className="ride-note-box">
                  <span className="ride-note-icon">📋</span>
                  <span className="ride-note-text">
                    <strong>Yêu cầu phụ:</strong> {notification.note}
                  </span>
                </div>
              )}

              {/* Row 5: Action Button matching user image */}
              <button
                type="button"
                className="accept-ride-btn"
                onClick={() => setShowAppGuide(true)}
              >
                Nhận chuyến ngay ›
              </button>
            </motion.div>
          ))}
        </div>
      </AnimatePresence>

      <AnimatePresence>
        {showAppGuide && (
          <motion.div
            className="app-download-guide-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowAppGuide(false)}
          >
            <motion.div
              className="app-download-guide"
              role="dialog"
              aria-modal="true"
              aria-labelledby="app-download-guide-title"
              aria-describedby="app-download-guide-steps"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={event => event.stopPropagation()}
            >
              <button type="button" className="app-download-guide-close"
                aria-label="Đóng hướng dẫn tải app" onClick={() => setShowAppGuide(false)}>×</button>
              <img className="app-download-guide-icon" src="/images/driver-app-icon.png" alt="" />
              <h3 id="app-download-guide-title">Tải ứng dụng <strong>DRIVER APP</strong></h3>
              <div className="app-download-guide-highlight">để nhận cuốc xe ngay!</div>
              <ol id="app-download-guide-steps" className="app-download-guide-steps">
                <li>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <rect x="6" y="2" width="12" height="20" rx="2" /><path d="M12 6v9m-3-3 3 3 3-3M10 19h4" />
                  </svg>
                  <span>Tải app về điện thoại</span>
                </li>
                <li>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <circle cx="14" cy="6" r="4" /><path d="M6 22v-3a8 8 0 0 1 16 0v3ZM2 8h5m-3-3L1 8l3 3" />
                  </svg>
                  <span>Đăng nhập để xem và nhận cuốc xe</span>
                </li>
              </ol>
              <button
                ref={downloadButtonRef}
                type="button"
                className="app-download-guide-cta"
                onClick={() => { setShowAppGuide(false); onDownloadApp(); }}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M12 2v13m-5-5 5 5 5-5M3 16v5h18v-5" />
                </svg>
                Tải app ngay
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FakeNotificationBanner;
