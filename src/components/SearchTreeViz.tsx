import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { SimulationResult } from "@/lib/crackingAlgorithms";

interface Props {
  result: SimulationResult | null;
  color: string;
}

interface Node {
  id: string;
  label: string;
  x: number;
  y: number;
  parent?: string;
  step: number;
}

export const SearchTreeViz = ({ result, color }: Props) => {
  const [nodes, setNodes] = useState<Node[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!result) { setNodes([]); return; }
    const trail = result.trail.slice(0, 50);
    const byDepth: Record<number, number> = {};
    const placed: Node[] = [];

    trail.forEach((a, i) => {
      const depth = a.guess === "ε" ? 0 : a.guess.length;
      byDepth[depth] = (byDepth[depth] || 0) + 1;
      const idx = byDepth[depth] - 1;
      const x = 50 + (idx * 80) % 600;
      const y = 30 + depth * 55;
      const parent = a.guess.length > 1 ? a.guess.slice(0, -1) : a.guess.length === 1 ? "ε" : undefined;
      placed.push({ id: `${a.guess}-${i}`, label: a.guess, x, y, parent, step: a.step });
    });

    setNodes([]);
    let i = 0;
    const id = setInterval(() => {
      if (i >= placed.length) { clearInterval(id); return; }
      setNodes((prev) => [...prev, placed[i]]);
      i++;
    }, 60);
    return () => clearInterval(id);
  }, [result]);

  if (!result) {
    return (
      <div className="h-72 flex items-center justify-center text-sm text-muted-foreground">
        Select an algorithm and run a simulation to see the search tree.
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative h-72 overflow-auto bg-background/40 rounded-xl border border-border/50">
      <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ minWidth: 700, minHeight: 400 }}>
        {nodes.map((n) => {
          if (!n || !n.parent || n.parent === n.label) return null;
          const parent = nodes.find((p) => p && p.label === n.parent);
          if (!parent || parent.id === n.id) return null;
          return (
            <motion.line
              key={`l-${n.id}`}
              x1={parent.x}
              y1={parent.y}
              x2={n.x}
              y2={n.y}
              stroke={color}
              strokeOpacity={0.4}
              strokeWidth={1}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.3 }}
            />
          );
        })}
      </svg>
      <div className="relative" style={{ minWidth: 700, minHeight: 400 }}>
        {nodes.map((n) => {
          if (!n) return null;
          return (
            <motion.div
              key={n.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 18 }}
              className="absolute -translate-x-1/2 -translate-y-1/2 px-2 py-1 rounded-md text-xs font-mono font-bold whitespace-nowrap"
              style={{
                left: n.x,
                top: n.y,
                background: `${color}20`,
                border: `1px solid ${color}80`,
                color,
                boxShadow: `0 0 12px ${color}40`,
              }}
            >
              {n.label}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
