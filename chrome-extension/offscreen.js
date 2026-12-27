// ═══════════════════════════════════════════════════════════════
// FaceGuard EBMS — Offscreen Document
// Handles background webcam access & frame capture
// ═══════════════════════════════════════════════════════════════

let stream = null;
const video = document.getElementById("webcam");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

async function ensureCamera() {
  if (stream && stream.active) {
    return true;
  }
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: {
        width: { ideal: 640 },
        height: { ideal: 480 },
        facingMode: "user"
      },
      audio: false
    });
    video.srcObject = stream;
    await video.play();
    return true;
  } catch (err) {
    console.error("Offscreen camera init error:", err);
    return false;
  }
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.target !== "offscreen") return;

  if (msg.type === "CAPTURE_FRAME") {
    (async () => {
      try {
        const ok = await ensureCamera();
        if (!ok) {
          sendResponse({ success: false, error: "Camera not available" });
          return;
        }

        // Wait until video has valid dimensions
        if (video.videoWidth === 0) {
          await new Promise((r) => setTimeout(r, 400));
        }

        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        sendResponse({ success: true, dataUrl });
      } catch (e) {
        console.error("Offscreen frame grab failed:", e);
        sendResponse({ success: false, error: e.message });
      }
    })();
    return true; // Keep message channel open for async response
  }
});
