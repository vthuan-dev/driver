import { useEffect, useId, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './AppDownloadGuide.css';

type AppDownloadGuideProps = {
  isOpen: boolean;
  onClose: () => void;
  onDownload: () => void;
};

const AppDownloadGuide = ({ isOpen, onClose, onDownload }: AppDownloadGuideProps) => {
  const downloadButtonRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const stepsId = useId();

  useEffect(() => {
    if (!isOpen) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    downloadButtonRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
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
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="app-download-guide-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => onClose()}
        >
          <motion.div
            className="app-download-guide"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={stepsId}
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            onClick={event => event.stopPropagation()}
          >
            <button type="button" className="app-download-guide-close"
              aria-label="Đóng hướng dẫn tải app" onClick={() => onClose()}>×</button>
            <img className="app-download-guide-icon" src="/images/driver-app-icon.png" alt="" />
            <h3 id={titleId}>Tải ứng dụng <strong>DRIVER APP</strong></h3>
            <div className="app-download-guide-highlight">để nhận cuốc xe ngay!</div>
            <ol id={stepsId} className="app-download-guide-steps">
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
              onClick={onDownload}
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
  );
};

export default AppDownloadGuide;
