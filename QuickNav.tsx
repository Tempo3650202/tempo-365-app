import { motion } from "framer-motion";
import { Calendar, Clock, MapPin, ArrowRight } from "lucide-react";

interface QuickNavProps {
  onChangeLocation: () => void;
}

export const QuickNav = ({ onChangeLocation }: QuickNavProps) => {
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.15 }}
      className="flex flex-col gap-2"
    >
      <div className="flex gap-2">
        <button
          onClick={() => scrollTo("hourly-timeline")}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary/10 px-3 py-3 text-[11px] font-semibold text-primary shadow-sm transition-all hover:bg-primary/20 active:scale-[0.97]"
        >
          <Clock size={14} />
          <span>Ver próximas horas</span>
          <ArrowRight size={12} />
        </button>
        <button
          onClick={() => scrollTo("weekly-forecast")}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary/10 px-3 py-3 text-[11px] font-semibold text-primary shadow-sm transition-all hover:bg-primary/20 active:scale-[0.97]"
        >
          <Calendar size={14} />
          <span>Ver 7 dias</span>
          <ArrowRight size={12} />
        </button>
      </div>
      <button
        onClick={onChangeLocation}
        className="flex items-center justify-center gap-1.5 rounded-xl bg-card px-2 py-2 text-[10px] font-medium text-muted-foreground shadow-sm transition-colors hover:bg-muted hover:text-foreground active:scale-[0.97]"
      >
        <MapPin size={12} />
        Mudar local
      </button>
    </motion.div>
  );
};
