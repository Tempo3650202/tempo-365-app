import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Bell, BellOff } from "lucide-react";
import { toast } from "sonner";

const NOTIF_KEY = "tempo365-notif-enabled";
const NOTIF_LAST = "tempo365-notif-last";

function isNotifEnabled(): boolean {
  try {
    return localStorage.getItem(NOTIF_KEY) === "true";
  } catch {
    return false;
  }
}

function setNotifEnabled(v: boolean) {
  try {
    localStorage.setItem(NOTIF_KEY, String(v));
  } catch {}
}

export function checkAndSendDailyNotification(district: string, temp: number, summary: string) {
  if (!isNotifEnabled()) return;
  if (Notification.permission !== "granted") return;

  const today = new Date().toDateString();
  try {
    if (localStorage.getItem(NOTIF_LAST) === today) return;
    localStorage.setItem(NOTIF_LAST, today);
  } catch {}

  new Notification("Tempo 365", {
    body: `${district}: ${temp}° — ${summary}\nConsulte mais detalhes na aplicação.`,
    icon: "/pwa-icon-192.png",
    tag: "tempo365-daily",
  });
}

const NOTIF_STORM_LAST = "tempo365-storm-notif-last";

export function checkAndSendStormNotification(stormName: string, riskLevel: string, district: string) {
  if (!isNotifEnabled()) return;
  if (Notification.permission !== "granted") return;

  const key = `${NOTIF_STORM_LAST}-${stormName}`;
  const today = new Date().toDateString();
  try {
    if (localStorage.getItem(key) === today) return;
    localStorage.setItem(key, today);
  } catch {}

  const riskLabels: Record<string, string> = { high: "ELEVADO", moderate: "MODERADO", low: "BAIXO" };
  const label = riskLabels[riskLevel] ?? riskLevel;

  new Notification("⚠️ Tempo 365 — Alerta de Tempestade", {
    body: `${stormName} — Risco ${label} para ${district}.\nConsulte a secção de Monitorização de Tempestades.`,
    icon: "/pwa-icon-192.png",
    tag: `tempo365-storm-${stormName}`,
  });
}

export const NotificationSettings = () => {
  const [enabled, setEnabled] = useState(isNotifEnabled);
  const [supported] = useState(() => "Notification" in window);

  useEffect(() => {
    // If enabled but permission revoked externally, disable
    if (enabled && supported && Notification.permission === "denied") {
      setEnabled(false);
      setNotifEnabled(false);
    }
  }, [enabled, supported]);

  const toggle = async () => {
    if (!supported) {
      toast.error("Notificações não suportadas neste navegador.");
      return;
    }

    if (!enabled) {
      const perm = await Notification.requestPermission();
      if (perm === "granted") {
        setEnabled(true);
        setNotifEnabled(true);
        toast.success("Notificações ativadas! Receberá um resumo diário.");
      } else {
        toast.error("Permissão de notificações recusada. Ative nas definições do navegador.");
      }
    } else {
      setEnabled(false);
      setNotifEnabled(false);
      toast("Notificações desativadas.");
    }
  };

  if (!supported) return null;

  return (
    <motion.button
      onClick={toggle}
      whileTap={{ scale: 0.95 }}
      className={`rounded-full p-2 transition-colors ${
        enabled
          ? "bg-primary text-primary-foreground"
          : "bg-muted text-muted-foreground hover:bg-muted/80"
      }`}
      aria-label={enabled ? "Desativar notificações diárias" : "Ativar notificações diárias"}
      title={enabled ? "Notificações ativas" : "Ativar notificações"}
    >
      {enabled ? <Bell size={16} /> : <BellOff size={16} />}
    </motion.button>
  );
};
