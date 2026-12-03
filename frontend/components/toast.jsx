import React, { useEffect } from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";

function Toast({ message, type = "success", onClose }) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => {
      onClose();
    }, 3500);

    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  const isSuccess = type === "success";

  return (
    <>
      <style>{`
        @keyframes notiToastSlideIn {
          0% {
            opacity: 0;
            transform: translateX(40px) scale(0.95);
          }
          100% {
            opacity: 1;
            transform: translateX(0) scale(1);
          }
        }

        @keyframes notiToastProgress {
          0% {
            width: 100%;
          }
          100% {
            width: 0%;
          }
        }

        .noti-toast-wrapper {
          position: fixed;
          bottom: 24px;
          right: 24px;
          z-index: 9999;
          min-width: 280px;
          max-width: 400px;
          background: rgba(15, 23, 42, 0.95);
          backdrop-filter: blur(8px);
          color: #f8fafc;
          border-radius: 14px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.25), 0 8px 10px -6px rgba(0, 0, 0, 0.2);
          overflow: hidden;
          font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          animation: notiToastSlideIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        .noti-toast-content {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px 16px;
        }

        .noti-toast-icon-box {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          border-radius: 10px;
          flex-shrink: 0;
        }

        .noti-toast-icon-success {
          background: rgba(16, 185, 129, 0.15);
          color: #34d399;
        }

        .noti-toast-icon-error {
          background: rgba(245, 158, 11, 0.15);
          color: #fbbf24;
        }

        .noti-toast-message {
          font-size: 14px;
          font-weight: 500;
          line-height: 1.4;
          flex: 1;
          margin: 0;
        }

        .noti-toast-close {
          background: transparent;
          border: none;
          color: #94a3b8;
          cursor: pointer;
          padding: 4px;
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background 0.2s, color 0.2s;
          flex-shrink: 0;
        }

        .noti-toast-close:hover {
          background: rgba(255, 255, 255, 0.1);
          color: #ffffff;
        }

        .noti-toast-progress-track {
          height: 3px;
          width: 100%;
          background: rgba(255, 255, 255, 0.08);
        }

        .noti-toast-progress-bar {
          height: 100%;
          animation: notiToastProgress 3.5s linear forwards;
        }

        .noti-toast-bar-success {
          background: linear-gradient(90deg, #10b981, #34d399);
        }

        .noti-toast-bar-error {
          background: linear-gradient(90deg, #f59e0b, #fbbf24);
        }
      `}</style>

      <div key={message} className="noti-toast-wrapper" role="alert">
        <div className="noti-toast-content">
          <div
            className={`noti-toast-icon-box ${
              isSuccess ? "noti-toast-icon-success" : "noti-toast-icon-error"
            }`}
          >
            {isSuccess ? (
              <CheckCircle2 size={18} />
            ) : (
              <AlertCircle size={18} />
            )}
          </div>

          <p className="noti-toast-message">{message}</p>

          <button
            type="button"
            onClick={onClose}
            className="noti-toast-close"
            aria-label="Cerrar notificación"
          >
            <X size={16} />
          </button>
        </div>

        <div className="noti-toast-progress-track">
          <div
            className={`noti-toast-progress-bar ${
              isSuccess ? "noti-toast-bar-success" : "noti-toast-bar-error"
            }`}
          />
        </div>
      </div>
    </>
  );
}

export default Toast;