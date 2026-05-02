import { motion } from "framer-motion";
import { useMemo } from "react";

const HEADLINES = [
  "🚨 O tempo pode mudar em minutos",
  "👀 Não percas o próximo alerta",
  "⚡ Mudanças rápidas no tempo",
  "🌩️ Alertas em tempo real",
];

function openWithFallback(deepLink: string, webUrl: string) {
  const start = Date.now();
  const timeout = window.setTimeout(() => {
    // If we're still here after ~400ms, the app didn't open
    if (Date.now() - start < 1500 && document.visibilityState === "visible") {
      window.open(webUrl, "_blank", "noopener,noreferrer");
    }
  }, 400);

  const onVisibilityChange = () => {
    if (document.visibilityState === "hidden") {
      window.clearTimeout(timeout);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    }
  };
  document.addEventListener("visibilitychange", onVisibilityChange);

  try {
    window.location.href = deepLink;
  } catch {
    window.clearTimeout(timeout);
    window.open(webUrl, "_blank", "noopener,noreferrer");
  }
}

const TikTokIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5.8 20.1a6.34 6.34 0 0 0 10.86-4.43V8.93a8.16 8.16 0 0 0 4.77 1.52V7a4.85 4.85 0 0 1-1.84-.31z" />
  </svg>
);

const InstagramIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

export const SocialFollowBlock = () => {
  const headline = useMemo(() => {
    const idx = Math.floor(new Date().getDate() % HEADLINES.length);
    return HEADLINES[idx];
  }, []);

  const handleTikTok = (e: React.MouseEvent) => {
    e.preventDefault();
    openWithFallback("tiktok://user?username=tempo.365", "https://www.tiktok.com/@tempo.365");
  };

  const handleInstagram = (e: React.MouseEvent) => {
    e.preventDefault();
    openWithFallback("instagram://user?username=tempo__365", "https://www.instagram.com/tempo__365/");
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="rounded-2xl border border-border/50 bg-gradient-to-br from-primary/10 via-card to-accent/10 p-5 shadow-sm sm:p-6"
      aria-label="Segue o Tempo 365 nas redes sociais"
    >
      <div className="mb-4 text-center">
        <h2 className="text-lg font-bold leading-tight text-foreground sm:text-xl">
          {headline}
        </h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Segue o Tempo 365 para alertas e previsões em tempo real
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
        <a
          href="https://www.tiktok.com/@tempo.365"
          onClick={handleTikTok}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2.5 rounded-xl bg-foreground px-5 py-3 text-sm font-semibold text-background transition-all hover:scale-[1.02] hover:shadow-md active:scale-[0.98] sm:flex-initial"
          aria-label="Seguir Tempo 365 no TikTok"
        >
          <TikTokIcon size={20} />
          <span>@tempo.365</span>
        </a>

        <a
          href="https://www.instagram.com/tempo__365/"
          onClick={handleInstagram}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2.5 rounded-xl bg-gradient-to-tr from-[hsl(340,82%,52%)] via-[hsl(0,90%,55%)] to-[hsl(35,95%,55%)] px-5 py-3 text-sm font-semibold text-white transition-all hover:scale-[1.02] hover:shadow-md active:scale-[0.98] sm:flex-initial"
          aria-label="Seguir Tempo 365 no Instagram"
        >
          <InstagramIcon size={20} />
          <span>@tempo__365</span>
        </a>
      </div>
    </motion.section>
  );
};
