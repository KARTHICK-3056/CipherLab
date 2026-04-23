import { motion } from "framer-motion";
import { Check, X, Shield, Clock, Zap } from "lucide-react";
import { StrengthResult } from "@/lib/passwordAnalysis";

interface Props {
  result: StrengthResult;
}

const checkLabels: Record<keyof StrengthResult["checks"], string> = {
  length: "8+ characters",
  lowercase: "Lowercase letter",
  uppercase: "Uppercase letter",
  digits: "Number",
  symbols: "Symbol",
  noCommon: "Not in common list",
  noPattern: "No obvious pattern",
};

export const StrengthMeter = ({ result }: Props) => {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          <span className="font-medium">Strength</span>
        </div>
        <span className="text-sm font-bold uppercase tracking-wider" style={{ color: result.color }}>
          {result.label}
        </span>
      </div>

      <div className="relative h-3 bg-muted/40 rounded-full overflow-hidden">
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{ background: `linear-gradient(90deg, ${result.color}, hsl(var(--primary-glow)))`, boxShadow: `0 0 20px ${result.color}` }}
          initial={{ width: 0 }}
          animate={{ width: `${result.score}%` }}
          transition={{ type: "spring", stiffness: 90, damping: 18 }}
        />
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="glass rounded-xl p-3 flex items-center gap-3">
          <Zap className="h-4 w-4 text-secondary" />
          <div>
            <div className="text-xs text-muted-foreground">Entropy</div>
            <div className="font-mono font-semibold">{result.entropy.toFixed(1)} bits</div>
          </div>
        </div>
        <div className="glass rounded-xl p-3 flex items-center gap-3">
          <Clock className="h-4 w-4 text-accent" />
          <div>
            <div className="text-xs text-muted-foreground">Crack time</div>
            <div className="font-mono font-semibold truncate">{result.crackTime}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {(Object.keys(result.checks) as (keyof StrengthResult["checks"])[]).map((k) => {
          const ok = result.checks[k];
          return (
            <div key={k} className="flex items-center gap-2 text-xs">
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full ${
                  ok ? "bg-success/20 text-success" : "bg-danger/20 text-danger"
                }`}
              >
                {ok ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
              </span>
              <span className={ok ? "text-foreground" : "text-muted-foreground"}>{checkLabels[k]}</span>
            </div>
          );
        })}
      </div>

      <ul className="space-y-1 text-xs text-muted-foreground border-t border-border/50 pt-3">
        {result.feedback.map((f, i) => (
          <li key={i}>• {f}</li>
        ))}
      </ul>
    </div>
  );
};
