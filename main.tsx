import { createRoot } from "react-dom/client";
import { registerSW } from "virtual:pwa-register";
import App from "./App.tsx";
import "./index.css";
import { APP_VERSION } from "./version";

const VERSION_KEY = "app_version";
const FORCE_MODAL_DELAY_MS = 10_000; // If user ignores banner for 10s, show blocking modal
let bannerShown = false;
let forceModalShown = false;
let pendingUpdate: (() => void) | null = null;

function performUpdate() {
  // Clean obsolete caches before reload
  if ("caches" in window) {
    caches.keys().then((keys) => {
      keys.forEach((key) => {
        if (!key.includes(APP_VERSION)) {
          caches.delete(key).catch(() => {});
        }
      });
    });
  }
  try {
    localStorage.setItem(VERSION_KEY, APP_VERSION);
  } catch {
    // ignore
  }
  if (pendingUpdate) {
    try {
      pendingUpdate();
      return;
    } catch {
      // fall through to hard reload
    }
  }
  window.location.reload();
}

function showUpdateBanner() {
  if (bannerShown || document.getElementById("pwa-update-banner")) return;
  bannerShown = true;
  const banner = document.createElement("div");
  banner.id = "pwa-update-banner";
  banner.style.cssText =
    "position:fixed;bottom:0;left:0;right:0;z-index:9998;display:flex;align-items:center;justify-content:center;gap:12px;padding:14px 20px;background:#e8910a;color:#fff;font-family:system-ui,sans-serif;font-size:14px;font-weight:600;box-shadow:0 -2px 12px rgba(0,0,0,.15)";
  banner.innerHTML = `
    <span>Nova versão disponível 🔄</span>
    <button id="pwa-update-btn" style="background:#fff;color:#e8910a;border:none;padding:8px 18px;border-radius:20px;font-weight:700;font-size:13px;cursor:pointer">Atualizar agora</button>
  `;
  document.body.appendChild(banner);
  document.getElementById("pwa-update-btn")!.addEventListener("click", performUpdate);

  // If user ignores banner, escalate to blocking modal
  setTimeout(() => {
    if (!forceModalShown) showForceUpdateModal();
  }, FORCE_MODAL_DELAY_MS);
}

function showForceUpdateModal() {
  if (forceModalShown || document.getElementById("pwa-force-modal")) return;
  forceModalShown = true;
  const overlay = document.createElement("div");
  overlay.id = "pwa-force-modal";
  overlay.style.cssText =
    "position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.75);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:24px;font-family:system-ui,sans-serif";
  overlay.innerHTML = `
    <div style="background:#fff;border-radius:20px;max-width:380px;width:100%;padding:28px 24px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.4)">
      <div style="font-size:48px;margin-bottom:8px">🔄</div>
      <h2 style="margin:0 0 8px;font-size:20px;font-weight:700;color:#1a1a1a">Atualização necessária</h2>
      <p style="margin:0 0 20px;font-size:14px;color:#555;line-height:1.5">
        Está disponível uma nova versão do Tempo 365. Atualize agora para continuar a usar a aplicação com os dados mais recentes.
      </p>
      <button id="pwa-force-btn" style="background:#e8910a;color:#fff;border:none;padding:14px 24px;border-radius:14px;font-weight:700;font-size:15px;cursor:pointer;width:100%;min-height:48px">
        Atualizar app
      </button>
    </div>
  `;
  document.body.appendChild(overlay);
  document.getElementById("pwa-force-btn")!.addEventListener("click", performUpdate);
}

const updateSW = registerSW({
  immediate: true,
  onNeedRefresh() {
    pendingUpdate = () => updateSW(true);
    showUpdateBanner();
  },
  onRegisteredSW(_swUrl, registration) {
    if (!registration) return;
    const check = () => registration.update().catch(() => {});
    // Check every 5 minutes
    setInterval(check, 5 * 60 * 1000);
    // Check when tab becomes visible or window gains focus
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") check();
    });
    window.addEventListener("focus", check);
  },
  onOfflineReady() {},
});

// Fallback: compare APP_VERSION to remote /version.json (works even if SW event fails)
async function checkRemoteVersion() {
  try {
    const res = await fetch(`/version.json?t=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) return;
    const data = (await res.json()) as { version?: string };
    if (data.version && data.version !== APP_VERSION) {
      pendingUpdate = () => updateSW(true).catch(() => window.location.reload());
      showUpdateBanner();
    }
  } catch {
    // Silently ignore — likely offline
  }
}

// Fallback 2: compare local stored version to current APP_VERSION
function checkLocalVersion() {
  try {
    const stored = localStorage.getItem(VERSION_KEY);
    if (stored && stored !== APP_VERSION) {
      // Different version is now running — clean old caches in background
      if ("caches" in window) {
        caches.keys().then((keys) => {
          keys.forEach((key) => {
            if (!key.includes(APP_VERSION)) caches.delete(key).catch(() => {});
          });
        });
      }
    }
    // Persist current version
    localStorage.setItem(VERSION_KEY, APP_VERSION);
  } catch {
    // ignore (private mode, etc.)
  }
}

checkLocalVersion();
checkRemoteVersion();
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") checkRemoteVersion();
});
window.addEventListener("focus", checkRemoteVersion);
setInterval(checkRemoteVersion, 5 * 60 * 1000);

createRoot(document.getElementById("root")!).render(<App />);
