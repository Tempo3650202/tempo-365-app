import { useCallback, useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { WeatherCondition } from "@/data/weatherData";

interface HeroParticlesProps {
  condition: WeatherCondition;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
}

const PARTICLE_COUNT = 12;

function generateParticles(count: number): Particle[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: 2 + Math.random() * 4,
    duration: 2 + Math.random() * 4,
    delay: Math.random() * 2,
  }));
}

export const HeroParticles = ({ condition }: HeroParticlesProps) => {
  const [particles] = useState(() => generateParticles(PARTICLE_COUNT));
  const [touchRipples, setTouchRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const rippleId = useRef(0);

  const handleTouch = useCallback((e: React.TouchEvent | React.MouseEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;
    const id = rippleId.current++;
    setTouchRipples((prev) => [...prev.slice(-5), { id, x, y }]);
    setTimeout(() => setTouchRipples((prev) => prev.filter((r) => r.id !== id)), 1200);
  }, []);

  if (condition === "clear" || condition === "partly-cloudy") {
    return (
      <div
        ref={containerRef}
        className="absolute inset-0 overflow-hidden pointer-events-auto"
        onMouseDown={handleTouch}
        onTouchStart={handleTouch}
        aria-hidden="true"
      >
        {/* Sun rays */}
        {particles.slice(0, 6).map((p) => (
          <motion.div
            key={p.id}
            className="absolute rounded-full bg-primary-foreground/15"
            style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.size, height: p.size }}
            animate={{ opacity: [0.1, 0.4, 0.1], scale: [1, 1.5, 1] }}
            transition={{ duration: p.duration, repeat: Infinity, delay: p.delay }}
          />
        ))}
        {/* Touch ripples */}
        <AnimatePresence>
          {touchRipples.map((r) => (
            <motion.div
              key={r.id}
              className="absolute rounded-full border border-primary-foreground/30"
              style={{ left: `${r.x}%`, top: `${r.y}%` }}
              initial={{ width: 0, height: 0, opacity: 0.6, x: "-50%", y: "-50%" }}
              animate={{ width: 80, height: 80, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2, ease: "easeOut" }}
            />
          ))}
        </AnimatePresence>
      </div>
    );
  }

  if (condition === "rainy" || condition === "stormy") {
    return (
      <div
        ref={containerRef}
        className="absolute inset-0 overflow-hidden pointer-events-auto"
        onMouseDown={handleTouch}
        onTouchStart={handleTouch}
        aria-hidden="true"
      >
        {/* Rain drops */}
        {particles.map((p) => (
          <motion.div
            key={p.id}
            className="absolute w-[1.5px] bg-primary-foreground/20 rounded-full"
            style={{ left: `${p.x}%`, height: 12 + p.size * 2 }}
            animate={{ y: ["-10%", "110%"], opacity: [0.3, 0.6, 0] }}
            transition={{ duration: 0.8 + p.duration * 0.3, repeat: Infinity, delay: p.delay, ease: "linear" }}
          />
        ))}
        {/* Stormy flash */}
        {condition === "stormy" && (
          <motion.div
            className="absolute inset-0 bg-primary-foreground/5"
            animate={{ opacity: [0, 0.15, 0, 0, 0, 0, 0] }}
            transition={{ duration: 4, repeat: Infinity, repeatDelay: 3 }}
          />
        )}
        {/* Touch splash */}
        <AnimatePresence>
          {touchRipples.map((r) => (
            <motion.div
              key={r.id}
              className="absolute rounded-full bg-primary-foreground/20"
              style={{ left: `${r.x}%`, top: `${r.y}%` }}
              initial={{ width: 4, height: 4, opacity: 0.8, x: "-50%", y: "-50%" }}
              animate={{ width: 40, height: 40, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
            />
          ))}
        </AnimatePresence>
      </div>
    );
  }

  // Cloudy: floating clouds
  return (
    <div
      ref={containerRef}
      className="absolute inset-0 overflow-hidden pointer-events-auto"
      onMouseDown={handleTouch}
      onTouchStart={handleTouch}
      aria-hidden="true"
    >
      {particles.slice(0, 5).map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-primary-foreground/8"
          style={{ top: `${p.y}%`, width: 30 + p.size * 8, height: 12 + p.size * 3 }}
          animate={{ x: ["-20%", "120%"], opacity: [0.05, 0.15, 0.05] }}
          transition={{ duration: 10 + p.duration * 3, repeat: Infinity, delay: p.delay, ease: "linear" }}
        />
      ))}
      <AnimatePresence>
        {touchRipples.map((r) => (
          <motion.div
            key={r.id}
            className="absolute rounded-full bg-primary-foreground/10"
            style={{ left: `${r.x}%`, top: `${r.y}%` }}
            initial={{ width: 8, height: 8, opacity: 0.5, x: "-50%", y: "-50%", borderRadius: "50%" }}
            animate={{ width: 60, height: 30, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};