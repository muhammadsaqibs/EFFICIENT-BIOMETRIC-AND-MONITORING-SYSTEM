// ═══════════════════════════════════════════════════════════════
// FaceGuard EBMS — Popup Script
// Handles UI interactions, live webcam preview & manual check
// ═══════════════════════════════════════════════════════════════

const $ = (id) => document.getElementById(id);

let isPaused = false;
let isMuted = false;
let popupStream = null;

// ── On Load ──────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", async () => {
  // Get current status from background
  chrome.runtime.sendMessage({ type: "GET_STATUS" }, (res) => {
    if (chrome.runtime.lastError) return;
    if (res?.token) {
      showMainView(res);
    } else {
      showLoginView();
    }
  });

  // Listen for real-time verification updates from background
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type === "VERIFICATION_UPDATE") {
      updateVerificationCard(msg.status, msg.confidence, msg.time);
    } else if (msg.type === "CAMERA_PERMISSION_GRANTED") {
      startCameraPreview();
    }
  });

  // ── Button handlers ──────────────────────────────────────────
  $("login-btn").addEventListener("click", handleLogin);
  $("login-password").addEventListener("keydown", (e) => {
    if (e.key === "Enter") handleLogin();
  });

  $("btn-verify-now").addEventListener("click", handleManualVerify);
  $("btn-pause").addEventListener("click", togglePause);
  $("btn-mute").addEventListener("click", toggleMute);
  $("btn-dashboard").addEventListener("click", openDashboard);
  $("btn-logout").addEventListener("click", handleLogout);
});

// Clean up camera on popup close
window.addEventListener("beforeunload", () => {
  stopCameraPreview();
});

// ── WEBCAM PREVIEW IN POPUP ──────────────────────────────────────
async function startCameraPreview() {
  const video = $("popup-webcam");
  const indicator = $("cam-indicator");
  const grantBtn = $("btn-grant-permission");
  const targetBox = $("target-box");
  if (!video) return;

  try {
    if (popupStream) {
      popupStream.getTracks().forEach((t) => t.stop());
    }

    popupStream = await navigator.mediaDevices.getUserMedia({
      video: {
        width: { ideal: 640 },
        height: { ideal: 480 },
        facingMode: "user"
      },
      audio: false
    });

    video.srcObject = popupStream;
    await video.play();
    if (indicator) {
      indicator.innerHTML = `● Live`;
      indicator.style.color = "#10b981";
    }
    if (grantBtn) grantBtn.style.display = "none";
    if (targetBox) targetBox.style.display = "block";
  } catch (err) {
    console.warn("Popup camera preview error:", err.message);
    if (indicator) {
      indicator.innerHTML = `⚠️ Click Enable`;
      indicator.style.color = "#f59e0b";
    }
    if (grantBtn) {
      grantBtn.style.display = "block";
      grantBtn.onclick = () => {
        chrome.tabs.create({ url: "permission.html" });
      };
    }
    if (targetBox) targetBox.style.display = "none";
  }
}

function stopCameraPreview() {
  if (popupStream) {
    popupStream.getTracks().forEach((track) => track.stop());
    popupStream = null;
  }
}

// ── MANUAL VERIFY NOW ────────────────────────────────────────────
async function handleManualVerify() {
  const btn = $("btn-verify-now");
  btn.disabled = true;
  btn.textContent = "⏳ Analyzing Face...";

  // If popup camera is running, capture directly from it
  const video = $("popup-webcam");
  let frameDataUrl = null;

  if (video && video.readyState >= 2 && video.videoWidth > 0) {
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    frameDataUrl = canvas.toDataURL("image/jpeg", 0.85);
  }

  chrome.runtime.sendMessage({ type: "TRIGGER_VERIFY", frameDataUrl }, (res) => {
    btn.disabled = false;
    btn.textContent = "⚡ Verify My Face Now";
    if (res?.status) {
      updateVerificationCard(res.status, res.confidence, new Date().toLocaleTimeString());
    }
  });
}

// ── LOGIN ────────────────────────────────────────────────────────
async function handleLogin() {
  const username = $("login-username").value.trim();
  const password = $("login-password").value.trim();
  if (!username || !password) {
    $("login-error").textContent = "Please enter username and password.";
    return;
  }

  $("login-btn").disabled = true;
  $("login-btn").textContent = "⏳ Connecting...";
  $("login-error").textContent = "";

  chrome.runtime.sendMessage({ type: "LOGIN", username, password }, (res) => {
    $("login-btn").disabled = false;
    $("login-btn").textContent = "🔐 Access & Start Monitoring";

    if (res?.success) {
      chrome.runtime.sendMessage({ type: "GET_STATUS" }, (status) => {
        showMainView(status);
      });
    } else {
      $("login-error").textContent = res?.error || "Login failed. Please try again.";
    }
  });
}

// ── LOGOUT ───────────────────────────────────────────────────────
function handleLogout() {
  stopCameraPreview();
  chrome.runtime.sendMessage({ type: "LOGOUT" }, () => {
    showLoginView();
  });
}

// ── PAUSE / RESUME ───────────────────────────────────────────────
function togglePause() {
  isPaused = !isPaused;
  const btn = $("btn-pause");
  if (isPaused) {
    chrome.runtime.sendMessage({ type: "STOP_MONITORING" });
    btn.textContent = "▶ Resume";
    btn.style.color = "#10b981";
    btn.style.borderColor = "rgba(16,185,129,0.3)";
    updateStatusPill("paused");
  } else {
    chrome.runtime.sendMessage({ type: "START_MONITORING" });
    btn.textContent = "⏸ Pause";
    btn.style.color = "#f59e0b";
    btn.style.borderColor = "rgba(245,158,11,0.25)";
    updateStatusPill("active");
  }
}

// ── MUTE / UNMUTE ────────────────────────────────────────────────
function toggleMute() {
  chrome.runtime.sendMessage({ type: "TOGGLE_SOUND" }, (res) => {
    isMuted = !res.soundEnabled;
    $("btn-mute").textContent = isMuted ? "🔇 Sound OFF" : "🔊 Sound ON";
  });
}

// ── OPEN DASHBOARD ───────────────────────────────────────────────
function openDashboard() {
  chrome.runtime.sendMessage({ type: "OPEN_DASHBOARD" });
}

// ── SHOW LOGIN VIEW ──────────────────────────────────────────────
function showLoginView() {
  stopCameraPreview();
  $("login-view").style.display = "block";
  $("main-view").style.display = "none";
  updateStatusPill("paused");
}

// ── SHOW MAIN VIEW ───────────────────────────────────────────────
function showMainView(data) {
  $("login-view").style.display = "none";
  $("main-view").style.display = "block";

  $("display-username").textContent = data?.username || "User";
  $("stat-verified").textContent = data?.verifiedToday || 0;
  $("stat-failed").textContent = data?.failedToday || 0;

  if (data?.monitoringActive) {
    updateStatusPill("active");
  }

  if (data?.lastVerification?.status && data?.lastVerification?.status !== "—") {
    updateVerificationCard(
      data.lastVerification.status,
      data.lastVerification.confidence,
      data.lastVerification.time
    );
  }

  isMuted = !data?.soundEnabled;
  $("btn-mute").textContent = isMuted ? "🔇 Sound OFF" : "🔊 Sound ON";

  // Start live webcam feed in popup
  startCameraPreview();
}

// ── UPDATE VERIFICATION CARD ─────────────────────────────────────
function updateVerificationCard(status, confidence, time) {
  const card = $("verify-card");
  const icon = $("verify-icon");
  const statusText = $("verify-status-text");
  const confText = $("verify-conf");
  const timeText = $("verify-time");

  card.className = "verify-card";

  if (status === "VALID") {
    card.classList.add("valid");
    icon.textContent = "✅";
    statusText.textContent = "Face Verified";
    statusText.style.color = "#10b981";
    $("stat-verified").textContent = parseInt($("stat-verified").textContent || 0) + 1;
  } else if (status === "INVALID") {
    card.classList.add("invalid");
    icon.textContent = "⚠️";
    statusText.textContent = "Unauthorized Face!";
    statusText.style.color = "#ef4444";
    $("stat-failed").textContent = parseInt($("stat-failed").textContent || 0) + 1;
  } else if (status === "NO_FACE") {
    card.classList.add("noface");
    icon.textContent = "👁️";
    statusText.textContent = "No Face Detected";
    statusText.style.color = "#f59e0b";
    $("stat-failed").textContent = parseInt($("stat-failed").textContent || 0) + 1;
  }

  confText.textContent = confidence > 0 ? `Confidence: ${confidence}%` : "Confidence: —";
  timeText.textContent = time ? `Last checked: ${time}` : "";
}

// ── UPDATE STATUS PILL ───────────────────────────────────────────
function updateStatusPill(state) {
  const pill = $("status-pill");
  pill.className = "status-pill " + state;

  if (state === "active") {
    pill.innerHTML = `<div class="status-dot pulse"></div><span>ACTIVE</span>`;
  } else if (state === "paused") {
    pill.innerHTML = `<div class="status-dot"></div><span>PAUSED</span>`;
  } else if (state === "locked") {
    pill.innerHTML = `<div class="status-dot"></div><span>LOCKED</span>`;
  }
}
