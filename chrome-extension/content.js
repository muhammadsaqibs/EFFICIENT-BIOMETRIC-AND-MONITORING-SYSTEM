// ═══════════════════════════════════════════════════════════════
// FaceGuard EBMS — Content Script
// Injected into web pages to show security overlays & audio alerts
// ═══════════════════════════════════════════════════════════════

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "SHOW_SECURITY_ALERT") {
    showOverlay(message.alertType, message.detail);
    sendResponse({ received: true });
  } else if (message.type === "REMOVE_SECURITY_ALERT") {
    removeOverlay();
    sendResponse({ received: true });
  }
  return true;
});

function showOverlay(alertType = "unauthorized", detail = "") {
  if (document.getElementById("faceguard-warning-overlay")) return;

  const configs = {
    unauthorized: {
      color: "#ef4444",
      bgGradient: "linear-gradient(135deg, #450a0a 0%, #1e1b4b 100%)",
      title: "SECURITY ALERT: Unauthorized Face Detected",
      msg: detail || "A face has been detected that does not match the active authenticated session.",
      badge: "UNAUTHORIZED",
      icon: "⚠️"
    },
    noface: {
      color: "#f59e0b",
      bgGradient: "linear-gradient(135deg, #451a03 0%, #1e1b4b 100%)",
      title: "MONITORING NOTICE: User Absent",
      msg: detail || "No authorized user face detected at this workstation. Please face your camera.",
      badge: "USER ABSENT",
      icon: "👁️"
    },
    locked: {
      color: "#dc2626",
      bgGradient: "linear-gradient(135deg, #450a0a 0%, #000000 100%)",
      title: "WORKSTATION LOCKED",
      msg: detail || "Maximum security violations exceeded. Session access has been suspended.",
      badge: "LOCKED",
      icon: "🔒"
    }
  };

  const cfg = configs[alertType] || configs.unauthorized;

  const overlay = document.createElement("div");
  overlay.id = "faceguard-warning-overlay";
  overlay.innerHTML = `
    <div style="
      background: ${cfg.bgGradient};
      border: 2px solid ${cfg.color};
      border-radius: 16px;
      padding: 32px;
      max-width: 480px;
      width: 90%;
      text-align: center;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.7), 0 0 30px ${cfg.color}40;
      color: #ffffff;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    ">
      <div style="font-size: 54px; margin-bottom: 12px; filter: drop-shadow(0 0 10px ${cfg.color});">${cfg.icon}</div>
      <div style="display: inline-block; background: ${cfg.color}25; color: ${cfg.color}; border: 1px solid ${cfg.color}80; font-size: 11px; font-weight: 800; padding: 4px 12px; border-radius: 9999px; letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 12px;">
        ${cfg.badge}
      </div>
      <h2 style="font-size: 20px; font-weight: 700; margin: 0 0 10px 0; color: #ffffff;">
        ${cfg.title}
      </h2>
      <p style="font-size: 14px; line-height: 1.5; color: #cbd5e1; margin: 0 0 24px 0;">
        ${cfg.msg}
      </p>
      <div style="display: flex; gap: 12px; justify-content: center;">
        <button id="faceguard-dismiss-btn" style="
          background: ${cfg.color};
          color: #ffffff;
          border: none;
          padding: 10px 24px;
          border-radius: 8px;
          font-weight: 600;
          font-size: 14px;
          cursor: pointer;
          transition: opacity 0.2s;
        ">
          Acknowledge
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  const btn = document.getElementById("faceguard-dismiss-btn");
  if (btn) {
    btn.addEventListener("click", () => {
      removeOverlay();
    });
  }

  // Auto dismiss after 10 seconds if not locked
  if (alertType !== "locked") {
    setTimeout(() => {
      removeOverlay();
    }, 10000);
  }
}

function removeOverlay() {
  const el = document.getElementById("faceguard-warning-overlay");
  if (el) {
    el.remove();
  }
}
