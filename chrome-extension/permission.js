const btn = document.getElementById("grant-btn");
const statusDiv = document.getElementById("status");
const video = document.getElementById("preview");

btn.addEventListener("click", async () => {
  btn.disabled = true;
  btn.textContent = "Requesting permission...";
  statusDiv.textContent = "";

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        width: { ideal: 640 },
        height: { ideal: 480 },
        facingMode: "user"
      },
      audio: false
    });

    video.srcObject = stream;
    video.style.display = "block";
    await video.play();

    statusDiv.className = "status success";
    statusDiv.textContent = "✅ Camera access granted successfully! You can now close this tab.";
    btn.style.display = "none";

    // Inform background script that camera is ready
    chrome.runtime.sendMessage({ type: "CAMERA_PERMISSION_GRANTED" });

    setTimeout(() => {
      window.close();
    }, 2500);
  } catch (err) {
    console.error("Camera permission error:", err);
    statusDiv.className = "status error";
    statusDiv.textContent = "❌ Camera access was denied. Please click the camera icon in Chrome's address bar and select 'Always allow'.";
    btn.disabled = false;
    btn.textContent = "Try Again";
  }
});
