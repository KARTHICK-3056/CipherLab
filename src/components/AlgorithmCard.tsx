import { motion, AnimatePresence } from "framer-motion";
import { Activity, Check, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Attempt, SimulationResult } from "@/lib/crackingAlgorithms";

interface Props {
  name: string;
  description: string;
  result: SimulationResult | null;
  running: boolean;
  color: string;
}

export const AlgorithmCard = ({ name, description, result, running, color }: Props) => {
  const [animIdx, setAnimIdx] = useState(0);

  useEffect(() => {
    if (!result) return;
    setAnimIdx(0);
    const id = setInterval(() => {
      setAnimIdx((i) => {
        if (i >= result.trail.length - 1) { clearInterval(id); return i; }
        return i + 1;
      });
    }, 35);
    return () => clearInterval(id);
  }, [result]);

  const trail = result?.trail ?? [];
  const visible = trail.slice(Math.max(0, animIdx - 6), animIdx + 1);
  const progress = result ? Math.min(100, (animIdx / Math.max(1, trail.length - 1)) * 100) : 0;

  return (
    <motion.div
      layout
      className="glass-strong rounded-2xl p-5 relative overflow-hidden"
      style={{ borderColor: `${color}40` }}
    >
      <div
        aria-hidden
        className="absolute -top-20 -right-20 h-40 w-40 rounded-full blur-3xl opacity-30"
        style={{ background: color }}
      />

      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4" style={{ color }} />
            <h3 className="font-bold tracking-wide">{name}</h3>
          </div>
          <p className="text-xs text-muted-foreground mt-1 max-w-xs">{description}</p>
        </div>
        {result && (
          <span
            className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full ${
              result.found ? "bg-success/20 text-success" : "bg-danger/20 text-danger"
            }`}
          >
            {result.found ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
            {result.found ? "Cracked" : "Failed"}
          </span>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-2 mb-3 text-xs">
        <div className="bg-background/40 rounded-lg p-2">
          <div className="text-muted-foreground">Attempts</div>
          <div className="font-mono font-bold text-base">{result?.attempts.toLocaleString() ?? "—"}</div>
        </div>
        <div className="bg-background/40 rounded-lg p-2">
          <div className="text-muted-foreground">Time</div>
          <div className="font-mono font-bold text-base">
            {result ? `${result.timeMs.toFixed(1)} ms` : "—"}
          </div>
        </div>
      </div>

      {/* Progress */}
      <div className="relative h-1.5 bg-muted/40 rounded-full overflow-hidden mb-3">
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{ background: color, boxShadow: `0 0 10px ${color}` }}
          animate={{ width: `${running ? 100 : progress}%` }}
          transition={{ duration: running ? 1 : 0.3 }}
        />
        {running && (
          <div
            className="absolute inset-0 animate-shimmer"
            style={{
              background: `linear-gradient(90deg, transparent, ${color}80, transparent)`,
              backgroundSize: "200% 100%",
            }}
          />
        )}
      </div>

      {/* Live attempts feed */}
      <div className="bg-background/60 rounded-lg p-3 h-32 overflow-hidden font-mono text-xs border border-border/50">
        <div className="text-muted-foreground mb-1">› live attempts</div>
        <AnimatePresence mode="popLayout">
          {visible.map((a: Attempt) => (
            <motion.div
              key={`${a.step}-${a.guess}`}
              layout
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-between"
              style={{ color }}
            >
              <span className="truncate">{a.guess}</span>
              <span className="text-muted-foreground ml-2">#{a.step}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {result?.found && result.guess && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 text-xs bg-success/10 border border-success/30 rounded-lg p-2 font-mono"
        >
          <span className="text-muted-foreground">target → </span>
          <span className="text-success font-bold">{result.guess}</span>
        </motion.div>
      )}
    </motion.div>
  );
};
