import { motion } from 'framer-motion';
import { useVietnamClock } from '../../../hooks/useVietnamClock';
import type { FakeNotification } from './FakeNotificationsTab';

type Props = {
  template: FakeNotification;
  onEdit: () => void;
  onDelete: () => void;
  onToggle: () => void;
};

const FakeNotificationCard = ({ template, onEdit, onDelete, onToggle }: Props) => {
  const clock = useVietnamClock(1);
  return (
    <motion.div 
      className={`fake-notification-card ${template.isActive ? 'active' : 'inactive'}`}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -4 }}
    >
      <div className="card-header">
        <span className="time">🕐 {template.displayTime} · {clock.dateLabel}</span>
        <span className={`status-indicator ${template.isActive ? 'active' : 'inactive'}`}>
          {template.isActive ? '●' : '○'}
        </span>
      </div>

      <div className="card-body">
        <div className="route">
          <span className="start-point">{template.startPoint}</span>
          <span className="arrow">→</span>
          <span className="end-point">{template.endPoint}</span>
        </div>

        {(template.startDetail || template.endDetail || template.startArea || template.endArea) && (
          <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px', lineHeight: 1.5 }}>
            {(template.startDetail || template.startArea) && (
              <div>📍 Đón: {template.startDetail || template.startPoint}{template.startArea ? ` — ${template.startArea}` : ''}</div>
            )}
            {(template.endDetail || template.endArea) && (
              <div>📍 Đến: {template.endDetail || template.endPoint}{template.endArea ? ` — ${template.endArea}` : ''}</div>
            )}
          </div>
        )}
        
        <div className="details">
          <span className="car-type">🚗 {template.carType} chỗ</span>
          <span className="price">{template.price.toLocaleString('vi-VN')}đ</span>
        </div>

        {template.note && (
          <div className="note" style={{
            marginTop: '8px',
            padding: '6px 10px',
            background: '#fffbea',
            borderLeft: '3px solid #f39c12',
            borderRadius: '4px',
            fontSize: '13px',
            color: '#7d6608'
          }}>
            📝 {template.note}
          </div>
        )}
      </div>

      <div className="card-actions">
        <button 
          className={`toggle-btn ${template.isActive ? 'active' : 'inactive'}`}
          onClick={onToggle}
          title={template.isActive ? 'Tắt' : 'Bật'}
        >
          {template.isActive ? '🟢 Bật' : '⚪ Tắt'}
        </button>
        <button className="edit-btn" onClick={onEdit} title="Sửa">
          ✏️
        </button>
        <button className="delete-btn" onClick={onDelete} title="Xóa">
          🗑️
        </button>
      </div>
    </motion.div>
  );
};

export default FakeNotificationCard;
