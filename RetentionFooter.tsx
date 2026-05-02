import { motion } from "framer-motion";
import { RotateCcw, BarChart3, MapPin } from "lucide-react";

interface RetentionFooterProps {
  onChangeLocation?: () => void;
}

export const RetentionFooter = ({ onChangeLocation }: RetentionFooterProps) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ delay: 0.3 }}
    className="flex flex-col items-center gap-3 rounded-2xl bg-card p-5 text-center shadow-sm"
  >
    <p className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
      <RotateCcw size={13} className="text-primary" />
      Amanhã há nova previsão atualizada — não percas
    </p>
    <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
      <BarChart3 size={12} />
      Consulta amanhã a evolução do tempo
    </p>
    {onChangeLocation && (
      <button
        onClick={onChangeLocation}
        className="mt-1 flex items-center gap-1.5 rounded-xl bg-primary/10 px-4 py-2 text-[11px] font-medium text-primary transition-colors hover:bg-primary/20 active:scale-[0.97]"
      >
        <MapPin size={12} />
        Ver previsão para outra cidade
      </button>
    )}
  </motion.div>
);
