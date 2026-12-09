import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { driverAPI, bankConfigAPI } from '../../services/api';
import './DownloadAppPage.css';
import AppDownloadGuide from './AppDownloadGuide';

type User = {
  _id: string;
  name: string;
  phone: string;
  carType: string;
  carYear: string;
  carImage?: string;
  status: 'pending' | 'approved' | 'rejected';
};

type DownloadAppPageProps = {
  user: User;
  plan?: string;
  onBack: () => void;
  onDownloaded?: (plan: string) => void;
};

const SECRET_PASS = '838668';

const DownloadAppPage: React.FC<DownloadAppPageProps> = ({ user, plan = '1y', onBack, onDownloaded }) => {
  const [currentPlan, setCurrentPlan] = useState<string>(plan || '1y');

  useEffect(() => {
    if (plan) {
      setCurrentPlan(plan);
    }
  }, [plan]);

  const isLifetime = currentPlan === 'lifetime';
  const amount = isLifetime ? 1000000 : 400000;
  const planLabel = isLifetime ? 'Vĩnh viễn (Trọn đời)' : '1 năm';

  const message = `Tai App ${user.phone}`;
  const [bankConfig, setBankConfig] = useState<{ bankCode?: string; accountNo?: string; accountName?: string }>({});

  useEffect(() => {
    const loadBankConfig = async () => {
      try {
        const res = await bankConfigAPI.getBankConfig();
        if (res.data?.success && res.data.data) {
          setBankConfig(res.data.data);
        }
      } catch (e) { /* ignore */ }
    };
    loadBankConfig();
  }, []);

  const qrCodeUrl = bankConfig.bankCode && bankConfig.accountNo
    ? `https://img.vietqr.io/image/${bankConfig.bankCode}-${bankConfig.accountNo}-compact2.png?amount=${amount}&addInfo=${encodeURIComponent(message)}&accountName=${encodeURIComponent(bankConfig.accountName || 'TEST')}`
    : `https://img.vietqr.io/image/VIB-092480168-compact2.png?amount=${amount}&addInfo=${encodeURIComponent(message)}&accountName=HOANG%20MANH%20DUY`;

  const [step, setStep] = useState<'qr' | 'guide' | 'showpass' | 'enterpass'>('qr');
  const [countdown, setCountdown] = useState(10);
  const [passInput, setPassInput] = useState('');
  const [passError, setPassError] = useState('');
  const [downloading, setDownloading] = useState(false);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Countdown for showpass step (10s)
  useEffect(() => {
    if (step === 'showpass') {
      setCountdown(10);
      countdownRef.current = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(countdownRef.current!);
            setStep('enterpass');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, [step]);

  const triggerDownload = async () => {
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    const baseUrl = apiUrl.replace('/api', '');
    window.location.href = `${baseUrl}/api/download/app`;

    try {
      await driverAPI.recordDownload(currentPlan);
      if (onDownloaded) onDownloaded(currentPlan);
    } catch (err) {
      console.error('Failed to record download:', err);
    }

    setTimeout(() => onBack(), 1000);
  };

  const handleConfirmPayment = () => {
    setStep('guide');
  };

  const handlePassSubmit = () => {
    if (passInput === SECRET_PASS) {
      setPassError('');
      setDownloading(true);
    } else {
      setPassError('Mật khẩu không đúng. Vui lòng thử lại!');
      setPassInput('');
    }
  };

  if (step === 'guide') {
    return (
      <AppDownloadGuide
        isOpen
        onClose={onBack}
        onDownload={() => setStep('enterpass')}
      />
    );
  }

  return (
    <AnimatePresence>
      <div className="modal" role="dialog" aria-modal="true" style={{ zIndex: 9999 }}>
        <motion.div
          className="modal__backdrop"
          onClick={onBack}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        />

        {/* STEP 1: QR + Payment */}
        {step === 'qr' && (
          <motion.div
            className="modal__panel download-modal-panel"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
          >
            <div className="download-header-modal">
              <h2>Tải Ứng Dụng</h2>
              <button className="modal__close" onClick={onBack} aria-label="Đóng" style={{ color: '#64748b', fontSize: '24px', top: '15px', right: '15px' }}>×</button>
            </div>
            <div className="download-body-modal">
              <p className="greeting-text">Xin chào <strong>{user.name}</strong>, tài khoản của bạn đã được duyệt!</p>
              <p className="subtitle-text">Vui lòng chọn gói và quét mã QR để thanh toán kích hoạt ứng dụng</p>

              {/* 2-Plan Selector (400k - 1 năm & 1.000.000đ - Vĩnh viễn) */}
              <div className="download-plan-selector" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', margin: '14px 0 16px' }}>
                <div
                  className={`plan-option-card ${!isLifetime ? 'active' : ''}`}
                  onClick={() => setCurrentPlan('1y')}
                  style={{
                    padding: '12px 10px',
                    borderRadius: '14px',
                    border: !isLifetime ? '2px solid #00b14f' : '1.5px solid #cbd5e1',
                    background: !isLifetime ? '#f0fdf4' : '#ffffff',
                    cursor: 'pointer',
                    textAlign: 'center',
                    position: 'relative',
                    transition: 'all 0.2s ease',
                    boxShadow: !isLifetime ? '0 4px 12px rgba(0, 177, 79, 0.18)' : '0 1px 3px rgba(0,0,0,0.03)'
                  }}
                >
                  <span style={{
                    position: 'absolute', top: '-10px', right: '8px',
                    background: '#00b14f', color: '#fff', fontSize: '10px', fontWeight: 800,
                    padding: '2px 7px', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,177,79,0.3)'
                  }}>⭐ 1 NĂM</span>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#334155', marginTop: '2px' }}>Gói 1 Năm</div>
                  <div style={{ fontSize: '17px', fontWeight: 900, color: !isLifetime ? '#00b14f' : '#0f172a', marginTop: '4px' }}>400.000đ</div>
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>Dùng 12 tháng</div>
                </div>

                <div
                  className={`plan-option-card ${isLifetime ? 'active' : ''}`}
                  onClick={() => setCurrentPlan('lifetime')}
                  style={{
                    padding: '12px 10px',
                    borderRadius: '14px',
                    border: isLifetime ? '2px solid #f59e0b' : '1.5px solid #cbd5e1',
                    background: isLifetime ? '#fffbeb' : '#ffffff',
                    cursor: 'pointer',
                    textAlign: 'center',
                    position: 'relative',
                    transition: 'all 0.2s ease',
                    boxShadow: isLifetime ? '0 4px 12px rgba(245, 158, 11, 0.22)' : '0 1px 3px rgba(0,0,0,0.03)'
                  }}
                >
                  <span style={{
                    position: 'absolute', top: '-10px', right: '8px',
                    background: '#f59e0b', color: '#fff', fontSize: '10px', fontWeight: 800,
                    padding: '2px 7px', borderRadius: '10px', boxShadow: '0 2px 4px rgba(245,158,11,0.3)'
                  }}>👑 VĨNH VIỄN</span>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#334155', marginTop: '2px' }}>Gói Vĩnh Viễn</div>
                  <div style={{ fontSize: '17px', fontWeight: 900, color: isLifetime ? '#d97706' : '#0f172a', marginTop: '4px' }}>1.000.000đ</div>
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>Dùng trọn đời mãi mãi</div>
                </div>
              </div>

              <div className="qr-section">
                <div className="qr-wrapper">
                  <img src={qrCodeUrl} alt="QR Code tải App" className="qr-image" />
                  <div className="qr-scan-line"></div>
                </div>
                <div className="download-badges">
                  <span className="badge android">Android APK</span>
                </div>
                <div className="payment-info" style={{ marginTop: '16px', background: isLifetime ? '#fffbeb' : '#eff6ff', padding: '12px', borderRadius: '12px', width: '100%', border: isLifetime ? '1px solid #fde68a' : '1px solid #bfdbfe' }}>
                  <div style={{ fontSize: '14px', color: '#475569', marginBottom: '4px' }}>Số tiền thanh toán ({planLabel}):</div>
                  <div style={{ fontSize: '22px', fontWeight: 'bold', color: isLifetime ? '#d97706' : '#2563eb' }}>{amount.toLocaleString('vi-VN')}đ</div>
                  <div style={{ fontSize: '13px', color: '#64748b', marginTop: '6px' }}>
                    Nội dung CK: <strong style={{ color: '#0f172a' }}>{message}</strong>
                  </div>
                </div>
              </div>
              <button
                className="btn-download-primary"
                onClick={handleConfirmPayment}
                style={{ marginTop: '16px' }}
              >
                Tôi đã chuyển khoản
              </button>
              <div className="download-footer">
                <p className="guarantee-note">
                  <span className="icon">🛡️</span>
                  Không dùng app vẫn rút được tiền ký quỹ
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* STEP 2: Show password for 10s */}
        {step === 'showpass' && (
          <motion.div
            className="modal__panel"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            style={{ maxWidth: '360px', width: '90%', padding: '32px 24px', textAlign: 'center', borderRadius: '20px' }}
          >
            <div style={{ fontSize: '48px', marginBottom: '12px' }}>🔐</div>
            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '8px', color: '#1e293b' }}>
              Mật khẩu tải ứng dụng
            </h3>
            <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '20px' }}>
              Ghi nhớ mật khẩu này, sẽ tự ẩn sau <strong style={{ color: '#e74c3c' }}>{countdown}s</strong>
            </p>

            {/* Password display */}
            <div style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              borderRadius: '16px',
              padding: '20px',
              marginBottom: '20px',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <div style={{ fontSize: '36px', fontWeight: 900, letterSpacing: '8px', color: 'white', fontFamily: 'monospace' }}>
                {SECRET_PASS}
              </div>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', marginTop: '8px' }}>
                Mật khẩu xác nhận tải app
              </div>
            </div>

            {/* Countdown ring */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '20px' }}>
              <div style={{
                width: '40px', height: '40px', borderRadius: '50%',
                background: countdown > 5 ? '#22c55e' : '#ef4444',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'white', fontWeight: 700, fontSize: '16px',
                transition: 'background 0.3s'
              }}>
                {countdown}
              </div>
              <span style={{ fontSize: '13px', color: '#64748b' }}>giây còn lại</span>
            </div>

            <button
              onClick={() => {
                if (countdownRef.current) clearInterval(countdownRef.current);
                setStep('enterpass');
              }}
              style={{
                background: '#1e293b', color: 'white', border: 'none',
                borderRadius: '12px', padding: '12px 24px', fontSize: '14px',
                fontWeight: 600, cursor: 'pointer', width: '100%'
              }}
            >
              Đã nhớ, tiếp tục →
            </button>
          </motion.div>
        )}

        {/* STEP 3: Enter password */}
        {step === 'enterpass' && (
          <motion.div
            className="modal__panel"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            style={{ maxWidth: '360px', width: '90%', padding: '32px 24px', textAlign: 'center', borderRadius: '20px' }}
          >
            {!downloading ? (
              <>
                <div style={{ fontSize: '48px', marginBottom: '12px' }}>🔑</div>
                <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '8px', color: '#1e293b' }}>
                  Nhập mật khẩu để tải
                </h3>
                <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '24px' }}>
                  Nhập mật khẩu admin cung cấp để tải app
                </p>

                <input
                  type="password"
                  value={passInput}
                  onChange={(e) => {
                    setPassInput(e.target.value);
                    setPassError('');
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && handlePassSubmit()}
                  placeholder="Nhập mật khẩu..."
                  autoFocus
                  style={{
                    width: '100%', padding: '14px 16px', fontSize: '18px',
                    border: passError ? '2px solid #ef4444' : '2px solid #e2e8f0',
                    borderRadius: '12px', textAlign: 'center', letterSpacing: '4px',
                    outline: 'none', marginBottom: '12px', boxSizing: 'border-box',
                    fontFamily: 'monospace'
                  }}
                />

                {passError && (
                  <motion.p
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{ color: '#ef4444', fontSize: '13px', marginBottom: '12px' }}
                  >
                    ❌ {passError}
                  </motion.p>
                )}

                <button
                  onClick={handlePassSubmit}
                  disabled={!passInput}
                  style={{
                    background: passInput ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : '#e2e8f0',
                    color: passInput ? 'white' : '#94a3b8',
                    border: 'none', borderRadius: '12px', padding: '14px',
                    fontSize: '15px', fontWeight: 700, cursor: passInput ? 'pointer' : 'not-allowed',
                    width: '100%', transition: 'all 0.2s'
                  }}
                >
                  Xác nhận & Tải xuống
                </button>

                <button
                  onClick={onBack}
                  style={{
                    background: 'none', border: 'none', color: '#94a3b8',
                    fontSize: '13px', marginTop: '12px', cursor: 'pointer'
                  }}
                >
                  Hủy
                </button>
              </>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <div style={{ fontSize: '56px', marginBottom: '12px' }}>✅</div>
                <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#22c55e', marginBottom: '6px' }}>
                  Xác nhận thành công!
                </h3>
                <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '24px' }}>
                  Chọn phiên bản để tải về thiết bị của bạn
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', width: '100%' }}>
                  <button
                    className="btn-download-android"
                    onClick={triggerDownload}
                  >
                    <span style={{ fontSize: '20px' }}>📱</span>
                    <div style={{ textAlign: 'left' }}>
                      <div style={{ fontSize: '15px', fontWeight: 700 }}>Tải APK (Android)</div>
                      <div style={{ fontSize: '12px', opacity: 0.85 }}>Cài đặt trực tiếp trên điện thoại Android</div>
                    </div>
                  </button>
                  <button
                    className="btn-download-ios"
                    onClick={() => window.open('https://testflight.apple.com/join/PQhVBMvz', '_blank')}
                  >
                    <span style={{ fontSize: '20px' }}></span>
                    <div style={{ textAlign: 'left' }}>
                      <div style={{ fontSize: '15px', fontWeight: 700 }}>Tải iOS (TestFlight)</div>
                      <div style={{ fontSize: '12px', opacity: 0.85 }}>Cài đặt qua TestFlight trên iPhone / iPad</div>
                    </div>
                  </button>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </div>
    </AnimatePresence>
  );
};

export default DownloadAppPage;
