// ═══════════════════════════════════════════════════════════════
// FaceGuard EBMS — Background Service Worker (Manifest V3)
// Captures REAL webcam frames & verifies with backend /api/face/verify-face
// ═══════════════════════════════════════════════════════════════

// ── Config ──────────────────────────────────────────────────────
const CONFIG = {
  API_BASE: "http://localhost:5000/api",
  CAPTURE_INTERVAL_MS: 10000, // Every 10 seconds
  MAX_FAILED_ATTEMPTS: 3,
  DASHBOARD_URL: "http://localhost:5173/dashboard",
  // DASHBOARD_URL: "https://faceguard.site/dashboard", // Production
};

// ── State ────────────────────────────────────────────────────────
let monitoringActive = false;
let failedAttempts = 0;
let token = null;
let userId = null;
let username = null;
let soundEnabled = true;
let lastVerification = { status: "—", confidence: 0, time: "—" };
let verifiedToday = 0;
let failedToday = 0;
let creatingOffscreenPromise = null;

// ── On Extension Start ───────────────────────────────────────────
chrome.runtime.onInstalled.addListener(() => {
  console.log("🛡️ FaceGuard EBMS Extension installed");
  loadStoredState();
});

chrome.runtime.onStartup.addListener(() => {
  loadStoredState();
});

// Load saved login state
async function loadStoredState() {
  const data = await chrome.storage.local.get(["token", "userId", "username", "monitoringActive", "soundEnabled"]);
  token = data.token || null;
  userId = data.userId || null;
  username = data.username || null;
  soundEnabled = data.soundEnabled !== false;

  if (token && userId && data.monitoringActive) {
    startMonitoring();
  }
}

// ── Message Handler ─────────────────────────────────────────────
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  // Ignore messages destined for offscreen
  if (msg.target === "offscreen") return;

  (async () => {
    switch (msg.type) {
      case "LOGIN":
        await handleLogin(msg.username, msg.password, sendResponse);
        break;
      case "LOGOUT":
        await handleLogout(sendResponse);
        break;
      case "START_MONITORING":
        startMonitoring();
        sendResponse({ success: true });
        break;
      case "STOP_MONITORING":
        stopMonitoring();
        sendResponse({ success: true });
        break;
      case "GET_STATUS":
        sendResponse({
          monitoringActive,
          token: !!token,
          userId,
          username,
          lastVerification,
          verifiedToday,
          failedToday,
          failedAttempts,
          soundEnabled,
        });
        break;
      case "TOGGLE_SOUND":
        soundEnabled = !soundEnabled;
        chrome.storage.local.set({ soundEnabled });
        sendResponse({ soundEnabled });
        break;
      case "TRIGGER_VERIFY": {
        let blob = null;
        if (msg.frameDataUrl) {
          const res = await fetch(msg.frameDataUrl);
          blob = await res.blob();
        }
        const result = await captureAndVerify(blob);
        sendResponse(result || { status: "ERROR", confidence: 0 });
        break;
      }
      case "OPEN_DASHBOARD":
        chrome.tabs.create({ url: CONFIG.DASHBOARD_URL });
        sendResponse({ success: true });
        break;
    }
  })();
  return true; // Keep message channel open for async
});

// ── LOGIN ────────────────────────────────────────────────────────
async function handleLogin(usernameInput, password, sendResponse) {
  try {
    const res = await fetch(`${CONFIG.API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: usernameInput, password }),
    });
    const data = await res.json();

    if (res.ok && data.token) {
      token = data.token;
      userId = data.user?.id || data.user?._id;
      username = data.user?.username || usernameInput;

      await chrome.storage.local.set({ token, userId, username, monitoringActive: true });

      failedAttempts = 0;
      verifiedToday = 0;
      failedToday = 0;

      startMonitoring();
      sendResponse({ success: true, username });
    } else {
      sendResponse({ success: false, error: data.message || "Invalid credentials" });
    }
  } catch (err) {
    console.error("Login error:", err);
    sendResponse({ success: false, error: "Cannot connect to backend server. Make sure backend is running." });
  }
}

// ── LOGOUT ───────────────────────────────────────────────────────
async function handleLogout(sendResponse) {
  stopMonitoring();
  token = null;
  userId = null;
  username = null;
  failedAttempts = 0;
  verifiedToday = 0;
  failedToday = 0;
  lastVerification = { status: "—", confidence: 0, time: "—" };

  await chrome.storage.local.clear();
  sendResponse({ success: true });
}

// ── START MONITORING ─────────────────────────────────────────────
async function startMonitoring() {
  if (monitoringActive) return;
  monitoringActive = true;
  chrome.storage.local.set({ monitoringActive: true });
  updateBadge("ON", "#10b981");

  // Ensure offscreen document is ready for webcam capture
  await setupOffscreenDocument();

  // Set recurring alarm for periodic capture
  chrome.alarms.create("captureAlarm", {
    periodInMinutes: CONFIG.CAPTURE_INTERVAL_MS / 60000,
  });

  console.log("🟢 FaceGuard monitoring started");
}

// ── STOP MONITORING ──────────────────────────────────────────────
function stopMonitoring() {
  monitoringActive = false;
  chrome.storage.local.set({ monitoringActive: false });
  chrome.alarms.clear("captureAlarm");
  updateBadge("OFF", "#64748b");
  console.log("🔴 FaceGuard monitoring stopped");
}

// ── ALARM FIRES → Periodic Capture & Verify ──────────────────────
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === "captureAlarm" && monitoringActive && token) {
    await captureAndVerify();
  }
});

// ── SETUP OFFSCREEN DOCUMENT FOR WEBCAM ACCESS ───────────────────
async function setupOffscreenDocument() {
  if (await hasOffscreenDocument()) return;

  if (creatingOffscreenPromise) {
    await creatingOffscreenPromise;
    return;
  }

  creatingOffscreenPromise = chrome.offscreen.createDocument({
    url: "offscreen.html",
    reasons: ["USER_MEDIA"],
    justification: "Access webcam for background face verification",
  });

  try {
    await creatingOffscreenPromise;
  } catch (err) {
    console.warn("Offscreen creation notice:", err.message);
  } finally {
    creatingOffscreenPromise = null;
  }
}

async function hasOffscreenDocument() {
  if ("getContexts" in chrome.runtime) {
    const contexts = await chrome.runtime.getContexts({
      contextTypes: ["OFFSCREEN_DOCUMENT"],
    });
    return contexts.length > 0;
  }
  return false;
}

// ── CAPTURE WEBCAM FRAME ─────────────────────────────────────────
async function captureWebcamFrame() {
  try {
    await setupOffscreenDocument();
    const response = await chrome.runtime.sendMessage({
      type: "CAPTURE_FRAME",
      target: "offscreen",
    });

    if (response?.dataUrl) {
      const res = await fetch(response.dataUrl);
      return await res.blob();
    }
  } catch (err) {
    console.warn("Could not capture frame from offscreen:", err.message);
  }
  return null;
}

// ── CAPTURE FRAME & VERIFY ───────────────────────────────────────
async function captureAndVerify(directBlob = null) {
  if (!token) return null;

  try {
    const imageBlob = directBlob || (await captureWebcamFrame());
    if (!imageBlob) {
      console.warn("⚠️ No webcam frame available for verification");
      return null;
    }

    // Call Node backend /api/face/verify-face
    const formData = new FormData();
    formData.append("image", imageBlob, "frame.jpg");
    if (userId) {
      formData.append("userId", userId);
    }

    console.log("📤 Sending frame to:", `${CONFIG.API_BASE}/verify-face`);
    const verifyRes = await fetch(`${CONFIG.API_BASE}/verify-face`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    const verifyData = await verifyRes.json();
    console.log("📥 Verify response:", verifyData);

    let status = "INVALID";
    let confidence = 0;

    if (verifyRes.ok && verifyData.success) {
      status = verifyData.status || "VALID";
      confidence = verifyData.confidence || 0;
    } else if (verifyData.status === "NO_FACE") {
      status = "NO_FACE";
      confidence = 0;
    } else {
      status = verifyData.status || "INVALID";
      confidence = verifyData.confidence || 0;
    }

    await handleVerificationResult(status, confidence);
    return { status, confidence };
  } catch (err) {
    console.error("Capture/verify error:", err);
    return null;
  }
}

// ── HANDLE RESULT ─────────────────────────────────────────────────
async function handleVerificationResult(status, confidence) {
  const now = new Date().toLocaleTimeString();
  lastVerification = { status, confidence: Math.round(confidence), time: now };

  // Notify popup to update UI in real-time
  chrome.runtime.sendMessage({ type: "VERIFICATION_UPDATE", status, confidence, time: now }).catch(() => {});

  if (status === "VALID") {
    failedAttempts = 0;
    verifiedToday++;
    updateBadge("✓", "#10b981");
  } else if (status === "INVALID") {
    failedAttempts++;
    failedToday++;
    updateBadge("!", "#ef4444");

    if (soundEnabled) playAlarmInTab("invalid");

    chrome.notifications.create({
      type: "basic",
      iconUrl: "icons/icon48.png",
      title: "⚠️ FaceGuard — Unauthorized Face Detected!",
      message: `Unknown person detected at ${now}. Attempt ${failedAttempts}/${CONFIG.MAX_FAILED_ATTEMPTS}`,
      priority: 2,
    });

    injectWarningOverlay("unauthorized");

    if (failedAttempts >= CONFIG.MAX_FAILED_ATTEMPTS) {
      await lockSession();
    }
  } else if (status === "NO_FACE") {
    failedAttempts++;
    failedToday++;
    updateBadge("!", "#f59e0b");

    if (soundEnabled) playAlarmInTab("noface");

    chrome.notifications.create({
      type: "basic",
      iconUrl: "icons/icon48.png",
      title: "⚠️ FaceGuard — No Face Detected!",
      message: `No authorized user at screen (${now}). Please face your camera.`,
      priority: 2,
    });

    injectWarningOverlay("noface");

    if (failedAttempts >= CONFIG.MAX_FAILED_ATTEMPTS) {
      await lockSession();
    }
  }
}

// ── SESSION LOCK ─────────────────────────────────────────────────
async function lockSession() {
  console.warn("🔒 Session locked — max failed attempts reached");
  stopMonitoring();

  chrome.notifications.create({
    type: "basic",
    iconUrl: "icons/icon48.png",
    title: "🔒 FaceGuard — Session Locked",
    message: "Too many failed verifications. Session has been locked.",
    priority: 2,
  });

  injectWarningOverlay("locked");
  updateBadge("🔒", "#dc2626");
}

// ── INJECT WARNING OVERLAY INTO ACTIVE TAB ───────────────────────
async function injectWarningOverlay(type) {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id) {
      chrome.tabs.sendMessage(tab.id, {
        type: "SHOW_SECURITY_ALERT",
        alertType: type,
        detail: type === "unauthorized" ? "An unrecognized person is looking at this screen." : "No face detected in front of workstation."
      }).catch(() => {
        // Fallback injection if content script not already active on this tab
        chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: (t) => {
            if (document.getElementById("faceguard-warning-overlay")) return;
            const overlay = document.createElement("div");
            overlay.id = "faceguard-warning-overlay";
            overlay.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;z-index:2147483647;background:rgba(0,0,0,0.85);display:flex;align-items:center;justify-content:center;color:white;font-family:sans-serif;";
            overlay.innerHTML = `<div style="text-align:center;padding:30px;background:#1e293b;border:2px solid #ef4444;border-radius:16px;max-width:400px;"><h2 style="margin:0 0 10px;">⚠️ Security Alert</h2><p style="color:#94a3b8;font-size:14px;margin-bottom:20px;">${t === 'unauthorized' ? 'Unauthorized face detected!' : 'No face detected!'}</p><button onclick="this.closest('#faceguard-warning-overlay').remove()" style="background:#ef4444;color:white;border:none;padding:10px 24px;border-radius:8px;cursor:pointer;font-weight:bold;">Dismiss</button></div>`;
            document.body.appendChild(overlay);
          },
          args: [type]
        }).catch(() => {});
      });
    }
  } catch (err) {
    console.warn("Could not inject overlay:", err);
  }
}

// ── PLAY ALARM SOUND IN ACTIVE TAB ──────────────────────────────
async function playAlarmInTab(type) {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id) {
      chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: (alarmType) => {
          try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            if (ctx.state === "suspended") ctx.resume();

            const compressor = ctx.createDynamicsCompressor();
            compressor.threshold.value = -3;
            compressor.ratio.value = 12;
            compressor.connect(ctx.destination);

            const burst = (freq, t, dur, vol = 0.55) => {
              const osc = ctx.createOscillator();
              const g = ctx.createGain();
              osc.type = "square";
              osc.frequency.value = freq;
              g.gain.setValueAtTime(0, t);
              g.gain.linearRampToValueAtTime(vol, t + 0.005);
              g.gain.setValueAtTime(vol, t + dur - 0.005);
              g.gain.linearRampToValueAtTime(0, t + dur);
              osc.connect(g);
              g.connect(compressor);
              osc.start(t);
              osc.stop(t + dur);
            };

            const group = (freq, t, n, on, off, vol) => {
              for (let i = 0; i < n; i++) burst(freq, t + i * (on + off), on, vol);
              return t + n * (on + off);
            };

            const now = ctx.currentTime;
            if (alarmType === "noface") {
              const end = group(960, now, 4, 0.1, 0.07, 0.6);
              group(960, end + 0.15, 4, 0.1, 0.07, 0.6);
            } else if (alarmType === "invalid") {
              const end = group(800, now, 3, 0.12, 0.08, 0.58);
              group(800, end + 0.2, 3, 0.12, 0.08, 0.58);
            } else {
              let t = group(1000, now, 4, 0.11, 0.07, 0.65);
              t = group(1000, t + 0.18, 4, 0.11, 0.07, 0.65);
              group(1000, t + 0.18, 4, 0.11, 0.07, 0.65);
            }
          } catch (e) {}
        },
        args: [type],
      });
    }
  } catch (err) {}
}

// ── BADGE HELPER ─────────────────────────────────────────────────
function updateBadge(text, color) {
  chrome.action.setBadgeText({ text: text.slice(0, 4) });
  chrome.action.setBadgeBackgroundColor({ color });
}
