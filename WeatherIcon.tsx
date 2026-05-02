import { WeatherCondition } from "@/data/weatherData";
import { Sun, Cloud, CloudSun, CloudRain, CloudLightning, Moon, CloudMoon } from "lucide-react";

interface WeatherIconProps {
  condition: WeatherCondition;
  size?: number;
  className?: string;
  hour?: number;
}

const conditionLabels: Record<WeatherCondition, string> = {
  clear: "Céu limpo",
  "partly-cloudy": "Parcialmente nublado",
  cloudy: "Nublado",
  rainy: "Chuvoso",
  stormy: "Trovoada",
};

export const WeatherIcon = ({ condition, size = 24, className = "", hour }: WeatherIconProps) => {
  const isNight = hour !== undefined ? hour >= 21 || hour < 6 : new Date().getHours() >= 21 || new Date().getHours() < 6;
  const displayCondition = isNight
    ? condition === "clear" ? "night-clear" : condition === "partly-cloudy" ? "night-partly-cloudy" : condition
    : condition;
  
  const icons: Record<string, React.ElementType> = {
    clear: Sun,
    "night-clear": Moon,
    "partly-cloudy": CloudSun,
    "night-partly-cloudy": CloudMoon,
    cloudy: Cloud,
    rainy: CloudRain,
    stormy: CloudLightning,
  };

  const colors: Record<string, string> = {
    clear: "text-weather-sun",
    "night-clear": "text-weather-sun",
    "partly-cloudy": "text-weather-sun",
    "night-partly-cloudy": "text-weather-sun",
    cloudy: "text-weather-cloud",
    rainy: "text-weather-rain",
    stormy: "text-weather-rain",
  };

  const Icon = icons[displayCondition];
  return (
    <span role="img" aria-label={conditionLabels[condition]}>
      <Icon size={size} className={`${colors[displayCondition]} ${className}`} aria-hidden="true" />
    </span>
  );
};
