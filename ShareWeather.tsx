import { useState } from "react";
import { Share2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { DistrictWeather, WeatherCondition } from "@/data/weatherData";

interface ShareWeatherProps {
  weather: DistrictWeather;
}

const conditionEmojis: Record<WeatherCondition, string> = {
  clear: "☀️",
  "partly-cloudy": "⛅",
  cloudy: "☁️",
  rainy: "🌧️",
  stormy: "⛈️",
};

const conditionLabels: Record<WeatherCondition, string> = {
  clear: "Céu limpo",
  "partly-cloudy": "Parcialmente nublado",
  cloudy: "Nublado",
  rainy: "Chuvoso",
  stormy: "Trovoada",
};

async function generateShareImage(weather: DistrictWeather): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = 600;
  canvas.height = 340;
  const ctx = canvas.getContext("2d")!;

  // Background gradient
  const gradient = ctx.createLinearGradient(0, 0, 600, 340);
  const gradients: Record<WeatherCondition, [string, string]> = {
    clear: ["#3B82F6", "#60A5FA"],
    "partly-cloudy": ["#6B7DB3", "#93A5CF"],
    cloudy: ["#6B7280", "#9CA3AF"],
    rainy: ["#374151", "#6B7280"],
    stormy: ["#1F2937", "#4B5563"],
  };
  const [start, end] = gradients[weather.condition] ?? gradients.clear;
  gradient.addColorStop(0, start);
  gradient.addColorStop(1, end);
  ctx.fillStyle = gradient;

  // Rounded rect
  const r = 24;
  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.lineTo(600 - r, 0);
  ctx.quadraticCurveTo(600, 0, 600, r);
  ctx.lineTo(600, 340 - r);
  ctx.quadraticCurveTo(600, 340, 600 - r, 340);
  ctx.lineTo(r, 340);
  ctx.quadraticCurveTo(0, 340, 0, 340 - r);
  ctx.lineTo(0, r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.closePath();
  ctx.fill();
  ctx.clip();

  // Decorative circle
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.beginPath();
  ctx.arc(500, 60, 120, 0, Math.PI * 2);
  ctx.fill();

  // City name
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.font = "500 16px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText(weather.district, 36, 44);

  // Temperature
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "300 72px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText(`${weather.currentTemp}°`, 36, 130);

  // Emoji + condition
  const emoji = conditionEmojis[weather.condition];
  const label = conditionLabels[weather.condition];
  ctx.font = "32px sans-serif";
  ctx.fillText(emoji, 36, 180);
  ctx.font = "500 18px 'Plus Jakarta Sans', sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.fillText(label, 78, 177);

  // Summary
  ctx.font = "400 13px 'Plus Jakarta Sans', sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  const words = weather.summary.split(" ");
  let line = "";
  let y = 215;
  for (const word of words) {
    const test = line + word + " ";
    if (ctx.measureText(test).width > 520) {
      ctx.fillText(line.trim(), 36, y);
      line = word + " ";
      y += 20;
    } else {
      line = test;
    }
  }
  ctx.fillText(line.trim(), 36, y);

  // Stats
  const statsY = 280;
  ctx.fillStyle = "rgba(255,255,255,0.2)";
  ctx.beginPath();
  ctx.roundRect(36, statsY - 16, 150, 30, 12);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(196, statsY - 16, 150, 30, 12);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(356, statsY - 16, 130, 30, 12);
  ctx.fill();

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "600 12px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText(`💧 ${weather.humidity}%`, 52, statsY + 4);
  ctx.fillText(`💨 ${weather.wind} km/h`, 212, statsY + 4);
  ctx.fillText(`☀️ UV ${weather.uvIndex}`, 372, statsY + 4);

  // Branding
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.font = "600 11px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText("Tempo 365", 36, 330);

  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob!), "image/png"));
}

export const ShareWeather = ({ weather }: ShareWeatherProps) => {
  const [sharing, setSharing] = useState(false);

  const handleShare = async () => {
    setSharing(true);
    try {
      const blob = await generateShareImage(weather);
      const file = new File([blob], `tempo365-${weather.district}.png`, { type: "image/png" });

      const shareText = `${conditionEmojis[weather.condition]} ${weather.currentTemp}° em ${weather.district} — ${conditionLabels[weather.condition]}. ${weather.summary}\n\n📲 Tempo 365`;

      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          title: `Tempo em ${weather.district} - Tempo 365`,
          text: shareText,
          files: [file],
        });
      } else if (navigator.share) {
        await navigator.share({
          title: `Tempo em ${weather.district} - Tempo 365`,
          text: shareText,
        });
      } else {
        // Fallback: download image
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `tempo365-${weather.district}.png`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success("Imagem guardada! Partilhe manualmente.");
      }
    } catch (err: any) {
      if (err?.name !== "AbortError") {
        toast.error("Não foi possível partilhar.");
      }
    } finally {
      setSharing(false);
    }
  };

  return (
    <button
      onClick={handleShare}
      disabled={sharing}
      className="flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 disabled:opacity-60"
      aria-label="Partilhar o tempo"
    >
      {sharing ? (
        <Loader2 size={14} className="animate-spin" aria-hidden="true" />
      ) : (
        <Share2 size={14} aria-hidden="true" />
      )}
      Partilhar
    </button>
  );
};
