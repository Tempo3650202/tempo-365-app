import { useState, useEffect, lazy, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useWeather } from "@/hooks/useWeather";
import { detectUserDistrict, getSavedDistrict, saveDistrict, DISTRICT_COORDS } from "@/hooks/useGeolocation";
import { getConcelhoCoords } from "@/data/concelhos";
import { DistrictSelector } from "@/components/DistrictSelector";
import { HeroWeather } from "@/components/HeroWeather";
import { ActivityBar } from "@/components/ActivityBar";
import { HourlyTimeline } from "@/components/HourlyTimeline";
import { WeeklyForecast } from "@/components/WeeklyForecast";
import { WeatherAlerts } from "@/components/WeatherAlerts";
import { DailySummary } from "@/components/DailySummary";
import { DailyAnalysis } from "@/components/DailyAnalysis";
import { ShareWeather } from "@/components/ShareWeather";
import { NotificationSettings, checkAndSendDailyNotification, checkAndSendStormNotification } from "@/components/NotificationSettings";
import { FocusDay } from "@/components/FocusDay";
import { useStormData } from "@/hooks/useStormData";
import { CloudSun, Eye, RefreshCw } from "lucide-react";
import { APP_VERSION } from "@/version";
import { SmartPhrase } from "@/components/SmartPhrase";
import { WhatToExpect } from "@/components/WhatToExpect";
import { QuickNav } from "@/components/QuickNav";
import { RetentionFooter } from "@/components/RetentionFooter";
import { ScrollHint } from "@/components/ScrollHint";
import { SocialFollowBlock } from "@/components/SocialFollowBlock";


// Lazy load heavy below-fold components
const SeaConditions = lazy(() => import("@/components/SeaConditions").then(m => ({ default: m.SeaConditions })));
const StormMonitoring = lazy(() => import("@/components/StormMonitoring").then(m => ({ default: m.StormMonitoring })));
const WeatherRadar = lazy(() => import("@/components/WeatherRadar").then(m => ({ default: m.WeatherRadar })));

const Index = () => {
  const [district, setDistrict] = useState(() => getSavedDistrict() ?? "Lisboa");
  const [concelho, setConcelho] = useState<string | undefined>(undefined);
  const [focusMode, setFocusMode] = useState(false);
  const [isAppReady, setIsAppReady] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    detectUserDistrict().then((d) => {
      setDistrict(d);
      saveDistrict(d);
      setIsAppReady(true);
      // Force scroll to top after app is ready and rendered
      requestAnimationFrame(() => {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
      });
    });
  }, []);

  const handleDistrictChange = (d: string) => {
    setDistrict(d);
    saveDistrict(d);
  };

  const handleConcelhoChange = (c: string | undefined) => {
    setConcelho(c);
  };

  // Use concelho coords if available, otherwise district coords
  const concelhoCoords = concelho ? getConcelhoCoords(district, concelho) : null;
  const { weather, activities, isRealData, isFetching, dataUpdatedAt, refetch } = useWeather(
    district,
    concelhoCoords ? concelhoCoords.lat : undefined,
    concelhoCoords ? concelhoCoords.lon : undefined,
    concelho
  );
  const coords = concelhoCoords ?? DISTRICT_COORDS[district] ?? { lat: 38.7223, lon: -9.1393 };

  // Storm monitoring data
  const { data: stormData } = useStormData();

  // Send daily notification when weather data is ready
  useEffect(() => {
    if (isRealData) {
      checkAndSendDailyNotification(district, weather.currentTemp, weather.summary);
    }
  }, [isRealData, district, weather.currentTemp, weather.summary]);

  // Send storm notifications
  useEffect(() => {
    if (stormData.hasActiveStorms) {
      stormData.systems.forEach((s) => {
        if (s.riskLevel === "moderate" || s.riskLevel === "high") {
          checkAndSendStormNotification(s.name, s.riskLevel, district);
        }
      });
    }
  }, [stormData.hasActiveStorms, stormData.systems, district]);

  // Splash screen while app initializes
  if (!isAppReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-accent">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="flex flex-col items-center gap-6"
        >
          <CloudSun size={64} className="text-accent-foreground" />
          <p className="text-2xl font-bold text-accent-foreground">Tempo 365</p>
        </motion.div>
      </div>
    );
  }

  const locationLabel = concelho ?? district;

  return (
    <div className="min-h-screen bg-accent" lang="pt">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">
        Saltar para conteúdo principal
      </a>
      <div className="mx-auto w-full max-w-[1200px] px-3 py-5 sm:px-4 lg:px-2" style={{ paddingTop: 'max(1.25rem, env(safe-area-inset-top, 1.25rem))' }}>
        <motion.header
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-5 flex items-center justify-between"
          role="banner"
        >
          <div className="flex items-center gap-2">
            <CloudSun size={22} className="text-accent-foreground" aria-hidden="true" />
            <h1 className="text-lg font-bold text-accent-foreground">Tempo 365</h1>
          </div>
          <div className="flex items-center gap-2">
            <NotificationSettings />
            <button
              onClick={() => setFocusMode(!focusMode)}
              className={`rounded-full p-2 transition-colors ${focusMode ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}
              aria-label={focusMode ? "Desativar modo foco" : "Ativar modo foco"}
            >
              <Eye size={16} />
            </button>
            <DistrictSelector
              selected={district}
              onSelect={handleDistrictChange}
              selectedConcelho={concelho}
              onSelectConcelho={handleConcelhoChange}
            />
          </div>
        </motion.header>

        <motion.main
          id="main-content"
          key={`${district}-${concelho ?? ""}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col gap-4"
          role="main"
          aria-label={`Previsão meteorológica para ${locationLabel}`}
        >
          <HeroWeather weather={weather} />
          <ScrollHint />
          <QuickNav onChangeLocation={() => {
            const el = document.querySelector('[data-district-selector]');
            if (el instanceof HTMLElement) el.click();
          }} />
          <div className="flex justify-end">
            <ShareWeather weather={weather} />
          </div>
          <WeatherAlerts district={district} />

          <AnimatePresence mode="wait">
            {focusMode ? (
              <FocusDay key="focus" weather={weather} onClose={() => setFocusMode(false)} />
            ) : (
              <motion.div
                key="full"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col gap-4"
              >
                <WhatToExpect weather={weather} />
                <DailyAnalysis weather={weather} />
                <DailySummary weather={weather} />
                <ActivityBar activities={activities} />
                <div id="hourly-timeline">
                  <HourlyTimeline hourly={weather.hourly} />
                </div>
                <SocialFollowBlock />
                <div id="weekly-forecast">
                  <WeeklyForecast weekly={weather.weekly} />
                </div>
                <Suspense fallback={<div className="h-32 animate-pulse rounded-2xl bg-muted" />}>
                  <SeaConditions district={locationLabel} lat={coords.lat} lon={coords.lon} />
                  <StormMonitoring />
                  <WeatherRadar district={district} lat={coords.lat} lon={coords.lon} />
                </Suspense>
                <RetentionFooter onChangeLocation={() => {
                  const el = document.querySelector('[data-district-selector]');
                  if (el instanceof HTMLElement) el.click();
                }} />
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center justify-center gap-2 pb-4">
            {isRealData && dataUpdatedAt > 0 && (
              <p className="text-[10px] text-muted-foreground">
                Atualizado às {new Date(dataUpdatedAt).toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" })}
              </p>
            )}
            <button
              onClick={() => refetch()}
              disabled={isFetching}
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
              aria-label="Atualizar previsão"
            >
              <RefreshCw size={10} className={isFetching ? "animate-spin" : ""} />
              {isFetching ? "A atualizar…" : "Atualizar"}
            </button>
          </div>
          <p className="pb-4 text-center text-[10px] text-muted-foreground">
            {isRealData ? "Dados em tempo real via Open-Meteo" : "A carregar dados..."} · Tempo 365 · v{APP_VERSION}
          </p>
        </motion.main>
      </div>
    </div>
  );
};

export default Index;
