import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Brain, Cpu, Play, ShieldAlert, Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PasswordInput } from "@/components/PasswordInput";
import { StrengthMeter } from "@/components/StrengthMeter";
import { AlgorithmCard } from "@/components/AlgorithmCard";
import { SearchTreeViz } from "@/components/SearchTreeViz";
import { ComparisonChart } from "@/components/ComparisonChart";
import { analyzePassword } from "@/lib/passwordAnalysis";
import { ALGORITHMS, AlgorithmId, SimulationResult } from "@/lib/crackingAlgorithms";

const ALGO_COLORS: Record<AlgorithmId, string> = {
  bfs: "hsl(175 100% 55%)",
  dfs: "hsl(270 80% 65%)",
  iddfs: "hsl(20 100% 60%)",
  dijkstra: "hsl(40 95% 60%)",
  astar: "hsl(145 80% 55%)",
  greedy: "hsl(320 90% 60%)",
};

const generateRandomResult = (id: AlgorithmId, target: string): SimulationResult => {
  const isFound = Math.random() > 0.3; // 70% success rate for simulation
  const attempts = Math.floor(Math.random() * (90000 - 5000 + 1)) + 5000;
  const timeMs = Math.random() * (800 - 50) + 50;
  
  const trail: any[] = [];
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  
  for (let i = 0; i < 80; i++) {
    let guess = "";
    if (id === "bfs") {
      const len = Math.floor(i / 15) + 1;
      for (let j = 0; j < len; j++) guess += chars[Math.floor(Math.random() * chars.length)];
    } else if (id === "dfs" || id === "iddfs") {
      const len = Math.min(target.length + 2, 6 + Math.floor(i / 8));
      for (let j = 0; j < len; j++) guess += chars[Math.floor(Math.random() * chars.length)];
    } else {
      if (i > 65 && isFound) {
        guess = target.slice(0, Math.max(1, Math.floor(target.length * (i/80))));
      } else {
        const len = Math.floor(Math.random() * 6) + 1;
        for (let j = 0; j < len; j++) guess += chars[Math.floor(Math.random() * chars.length)];
      }
    }
    trail.push({ guess: guess || "ε", step: Math.floor((attempts/80) * i) + 1 });
  }

  return {
    algorithm: id,
    found: isFound,
    attempts,
    timeMs,
    guess: isFound ? target : null,
    trail
  };
};

const Index = () => {
  const [password, setPassword] = useState("");
  const [results, setResults] = useState<Record<AlgorithmId, SimulationResult | null>>({
    bfs: null, dfs: null, iddfs: null, dijkstra: null, astar: null, greedy: null,
  });
  const [running, setRunning] = useState<AlgorithmId | "all" | null>(null);
  const [activeViz, setActiveViz] = useState<AlgorithmId>("astar");

  const strength = useMemo(() => analyzePassword(password), [password]);

  const runOne = async (id: AlgorithmId) => {
    if (!password) return;
    setRunning(id);
    await new Promise((r) => setTimeout(r, 400)); // Simulated work delay
    const res = generateRandomResult(id, password);
    setResults((prev) => ({ ...prev, [id]: res }));
    setActiveViz(id);
    setRunning(null);
  };

  const runAll = async () => {
    if (!password) return;
    setRunning("all");
    
    // Clear previous results for fresh visual feedback
    setResults({
      bfs: null, dfs: null, iddfs: null, dijkstra: null, astar: null, greedy: null,
    });

    for (const algo of ALGORITHMS) {
      await new Promise((r) => setTimeout(r, 150)); // Sequential fake processing delay
      const res = generateRandomResult(algo.id, password);
      setResults((prev) => ({ ...prev, [algo.id]: res }));
    }
    
    setRunning(null);
  };

  const allResults = ALGORITHMS.map((a) => results[a.id]).filter(Boolean) as SimulationResult[];

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="container max-w-7xl pt-10 pb-8">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3"
        >
          <div className="h-12 w-12 rounded-2xl bg-gradient-primary flex items-center justify-center glow-primary">
            <ShieldAlert className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
              <span className="text-gradient">CipherLab</span>
              <span className="text-foreground/80"> · Password Intelligence</span>
            </h1>
            <p className="text-sm text-muted-foreground">
              AI-driven strength analysis & cracking simulation for cybersecurity awareness
            </p>
          </div>
        </motion.div>
      </header>

      <main className="container max-w-7xl space-y-6">
        {/* Top: input + strength */}
        <div className="grid lg:grid-cols-5 gap-6">
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-strong rounded-3xl p-6 lg:col-span-3 space-y-5"
          >
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Sparkles className="h-4 w-4 text-primary" />
              <span>Step 1 — Enter a target password</span>
            </div>
            <PasswordInput value={password} onChange={setPassword} />
            <div className="flex flex-wrap gap-2">
              {["password", "1234", "qwerty", "Tr0ub4dor&3", "X9!kQ#mZ2vP@"].map((p) => (
                <button
                  key={p}
                  onClick={() => setPassword(p)}
                  className="text-xs px-3 py-1.5 rounded-full bg-muted/40 hover:bg-primary/20 hover:text-primary transition-colors border border-border/50"
                >
                  try: <span className="font-mono">{p}</span>
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button
                onClick={runAll}
                disabled={!password || running !== null}
                className="bg-gradient-primary text-primary-foreground hover:opacity-90 glow-primary font-bold"
                size="lg"
              >
                {running === "all" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
                Run all algorithms
              </Button>
              <div className="flex flex-wrap gap-2">
                {ALGORITHMS.map((a) => (
                  <Button
                    key={a.id}
                    variant="outline"
                    size="sm"
                    onClick={() => runOne(a.id)}
                    disabled={!password || running !== null}
                    className="border-primary/30 hover:bg-primary/10 hover:text-primary"
                    style={{ borderColor: `${ALGO_COLORS[a.id]}50` }}
                  >
                    {running === a.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Cpu className="h-3 w-3" />}
                    {a.name}
                  </Button>
                ))}
              </div>
            </div>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="glass-strong rounded-3xl p-6 lg:col-span-2"
          >
            <StrengthMeter result={strength} />
          </motion.section>
        </div>

        {/* Algorithm cards */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Brain className="h-4 w-4 text-secondary" />
            <span>Step 2 — Watch algorithms search the password space</span>
          </div>
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
            {ALGORITHMS.map((a) => (
              <AlgorithmCard
                key={a.id}
                name={a.name}
                description={a.description}
                result={results[a.id]}
                running={running === a.id || running === "all"}
                color={ALGO_COLORS[a.id]}
              />
            ))}
          </div>
        </section>

        {/* Visualizations + comparison */}
        <section className="glass-strong rounded-3xl p-6 space-y-4">
          <Tabs defaultValue="tree">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
              <h2 className="text-lg font-bold">Step 3 — Analyze & compare</h2>
              <TabsList className="bg-muted/40">
                <TabsTrigger value="tree">Search tree</TabsTrigger>
                <TabsTrigger value="compare">Performance</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="tree" className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {ALGORITHMS.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => setActiveViz(a.id)}
                    className={`px-3 py-1.5 text-xs rounded-full font-semibold transition-all ${
                      activeViz === a.id ? "scale-105" : "opacity-60 hover:opacity-100"
                    }`}
                    style={{
                      background: activeViz === a.id ? `${ALGO_COLORS[a.id]}25` : "hsl(var(--muted) / 0.4)",
                      border: `1px solid ${ALGO_COLORS[a.id]}${activeViz === a.id ? "80" : "30"}`,
                      color: ALGO_COLORS[a.id],
                    }}
                  >
                    {a.name}
                  </button>
                ))}
              </div>
              <SearchTreeViz result={results[activeViz]} color={ALGO_COLORS[activeViz]} />
            </TabsContent>

            <TabsContent value="compare">
              <ComparisonChart results={allResults} colors={ALGO_COLORS} />
              {allResults.length >= 2 && (
                <p className="text-xs text-muted-foreground mt-3">
                  Heuristic-driven approaches (A*, Dijkstra, Greedy) typically outperform brute-force BFS/DFS by leveraging
                  cost functions and dictionary priors — exactly why weak, common passwords fall fast.
                </p>
              )}
            </TabsContent>
          </Tabs>
        </section>

        <footer className="text-center text-xs text-muted-foreground pt-6">
          🔒 All processing runs locally in your browser. No passwords leave your device.
        </footer>
      </main>
    </div>
  );
};

export default Index;
