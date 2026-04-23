import { Bar, BarChart, CartesianGrid, Cell, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { SimulationResult } from "@/lib/crackingAlgorithms";

interface Props {
  results: SimulationResult[];
  colors: Record<string, string>;
}

const NAMES: Record<string, string> = {
  bfs: "BFS",
  dfs: "DFS",
  iddfs: "IDDFS",
  dijkstra: "Dijkstra",
  astar: "A*",
  greedy: "Greedy",
};

export const ComparisonChart = ({ results, colors }: Props) => {
  if (results.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-sm text-muted-foreground">
        Run simulations to see comparisons.
      </div>
    );
  }

  const data = results.map((r) => ({
    name: NAMES[r.algorithm],
    Attempts: r.attempts,
    Time: +r.timeMs.toFixed(2),
    Accuracy: r.found ? 100 : 0,
    fill: colors[r.algorithm],
  }));

  const tooltipStyle = {
    background: "hsl(var(--popover))",
    border: "1px solid hsl(var(--border))",
    borderRadius: 8,
    color: "hsl(var(--foreground))",
  };

  return (
    <div className="grid md:grid-cols-3 gap-4">
      {[
        { key: "Attempts", label: "Attempts (lower = better)" },
        { key: "Time", label: "Time in ms (lower = better)" },
        { key: "Accuracy", label: "Success rate %" },
      ].map(({ key, label }) => (
        <div key={key} className="glass rounded-xl p-3">
          <div className="text-xs text-muted-foreground mb-2 px-2">{label}</div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={11} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "hsl(var(--muted) / 0.3)" }} />
              <Bar dataKey={key} radius={[6, 6, 0, 0]}>
                {data.map((d, i) => (
                  <Cell key={i} fill={d.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      ))}
    </div>
  );
};
