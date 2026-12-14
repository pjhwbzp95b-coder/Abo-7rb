const audio = document.getElementById("background-music");
const toggle = document.getElementById("music-toggle");
const status = document.getElementById("music-status");
const copyButton = document.getElementById("discord-copy");
const copyStatus = document.getElementById("copy-status");

function refreshMusicUI() {
  const playing = !audio.paused;
  status.textContent = playing ? "الموسيقى تعمل الآن" : "الموسيقى متوقفة";
  toggle.textContent = playing ? "إيقاف الموسيقى" : "تشغيل الموسيقى";
}

// Try autoplay on page load. Browsers may block sound until the visitor interacts.
window.addEventListener("load", async () => {
  try {
    await audio.play();
    refreshMusicUI();
  } catch {
    status.textContent = "اضغط تشغيل الموسيقى لبدء الصوت";
    refreshMusicUI();
  }
});

toggle.addEventListener("click", async () => {
  if (audio.paused) {
    try { await audio.play(); } catch { status.textContent = "تعذر تشغيل الصوت"; }
  } else {
    audio.pause();
  }
  refreshMusicUI();
});

copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(".zzjj");
    copyStatus.textContent = "تم نسخ اسم Discord: .zzjj";
  } catch {
    copyStatus.textContent = "اسم Discord: .zzjj";
  }
});
