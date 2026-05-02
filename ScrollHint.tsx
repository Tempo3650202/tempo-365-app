import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";

export const ScrollHint = () => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ delay: 1.2 }}
    className="flex flex-col items-center gap-1 py-1"
  >
    <motion.div
      animate={{ y: [0, 6, 0] }}
      transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
      className="flex items-center gap-1.5 text-[11px] text-muted-foreground"
    >
      <ChevronDown size={14} className="text-primary" />
      <span>Desce para ver a previsão completa</span>
      <ChevronDown size={14} className="text-primary" />
    </motion.div>
  </motion.div>
);
