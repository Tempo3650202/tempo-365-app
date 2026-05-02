import { DistrictWeather } from "@/data/weatherData";

interface SmartPhraseProps {
  weather: DistrictWeather;
}

export const SmartPhrase = ({ weather }: SmartPhraseProps) => {
  const phrase = getSmartPhrase(weather);
  return (
    <p className="mt-3 text-sm font-medium text-primary-foreground/90 drop-shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
      {phrase}
    </p>
  );
};

function getSmartPhrase(weather: DistrictWeather): string {
  const hasRain = weather.hourly.some(h => h.precipitation > 40);
  const strongWind = weather.windGust >= 50;
  const highUV = weather.uvIndex >= 7;

  if (weather.condition === "stormy") return "⚠️ Trovoada prevista — evite exposição ao ar livre";
  if (strongWind) return "💨 Atenção ao vento forte hoje";
  if (weather.condition === "rainy" || hasRain) return "🌧️ Chuva prevista nas próximas horas";
  if (highUV) return "☀️ Índice UV elevado — proteção recomendada";
  if (weather.condition === "clear") return "☀️ Hoje é um bom dia para atividades ao ar livre";
  if (weather.condition === "partly-cloudy") return "🌤️ Dia com algumas nuvens, mas agradável";
  return "☁️ Dia nublado — ideal para atividades interiores";
}
