// Educational cracking-simulation algorithms.
// All run client-side over a tiny alphabet to keep things fast and safe.

export type AlgorithmId = "bfs" | "dfs" | "dijkstra" | "astar" | "greedy" | "iddfs";

export interface Attempt {
  guess: string;
  step: number;
  cost?: number;
  heuristic?: number;
}

export interface SimulationResult {
  algorithm: AlgorithmId;
  found: boolean;
  attempts: number;
  timeMs: number;
  guess: string | null;
  trail: Attempt[]; // sampled for visualization
}

// Common-password dictionary used by heuristic algorithms
const DICTIONARY = [
  "a", "1", "12", "ab", "abc", "123", "pass", "love", "god", "sex",
  "password", "qwerty", "admin", "letmein", "welcome", "hello", "iloveyou",
  "monkey", "dragon", "shadow", "master", "111", "0000", "1234", "12345",
  "123456", "abcdef", "passw0rd", "p@ssword", "secret",
];

const ALPHABETS: Record<string, string> = {
  digits: "0123456789",
  lower: "abcdefghijklmnopqrstuvwxyz",
  alnum: "abcdefghijklmnopqrstuvwxyz0123456789",
};

function pickAlphabet(target: string): string {
  const t = target.toLowerCase();
  // Auto-pick smallest alphabet that contains target chars
  if (/^[0-9]+$/.test(t)) return ALPHABETS.digits;
  if (/^[a-z]+$/.test(t)) return ALPHABETS.lower;
  if (/^[a-z0-9]+$/i.test(t)) return ALPHABETS.alnum;
  // Robust fallback: ensure all chars in target are present
  const base = "abcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()-_=+[]{}|;:,.<>?";
  const uniqueChars = Array.from(new Set(t.split("")));
  let final = base;
  for (const char of uniqueChars) {
    if (!final.includes(char)) final += char;
  }
  return final;
}

const MAX_ATTEMPTS = 100_000; // Reduced for better stability
const TRAIL_SAMPLE = 80;
const YIELD_EVERY = 2000; // Yield to main thread every 2000 attempts

async function yieldToMain() {
  await new Promise((r) => setTimeout(r, 0));
}

function sampleTrail(trail: Attempt[]): Attempt[] {
  if (trail.length <= TRAIL_SAMPLE) return trail;
  const step = Math.max(1, Math.floor(trail.length / TRAIL_SAMPLE));
  const out: Attempt[] = [];
  for (let i = 0; i < trail.length; i += step) out.push(trail[i]);
  if (out[out.length - 1] !== trail[trail.length - 1]) out.push(trail[trail.length - 1]);
  return out;
}

// ---------------- BFS ----------------
export async function runBFS(target: string): Promise<SimulationResult> {
  const t0 = performance.now();
  const alphabet = pickAlphabet(target);
  const lower = target.toLowerCase();
  const queue: string[] = [""];
  const trail: Attempt[] = [];
  let attempts = 0;
  let found: string | null = null;

  while (queue.length && attempts < MAX_ATTEMPTS) {
    const cur = queue.shift()!;
    attempts++;
    
    if (attempts % YIELD_EVERY === 0) await yieldToMain();
    
    trail.push({ guess: cur || "ε", step: attempts });
    if (cur === lower) { found = cur; break; }
    if (cur.length >= target.length + 1) continue; // Boundary check + leeway
    for (const ch of alphabet) {
      if (queue.length > MAX_ATTEMPTS * 2) break; // Memory safety
      queue.push(cur + ch);
    }
  }

  return {
    algorithm: "bfs",
    found: !!found,
    attempts,
    timeMs: performance.now() - t0,
    guess: found,
    trail: sampleTrail(trail),
  };
}

// ---------------- DFS ----------------
export async function runDFS(target: string): Promise<SimulationResult> {
  const t0 = performance.now();
  const alphabet = pickAlphabet(target);
  const lower = target.toLowerCase();
  const stack: string[] = [""];
  const trail: Attempt[] = [];
  let attempts = 0;
  let found: string | null = null;

  while (stack.length && attempts < MAX_ATTEMPTS) {
    const cur = stack.pop()!;
    attempts++;

    if (attempts % YIELD_EVERY === 0) await yieldToMain();

    trail.push({ guess: cur || "ε", step: attempts });
    if (cur === lower) { found = cur; break; }
    if (cur.length >= target.length + 2) continue; // Standard DFS depth limit
    for (let i = alphabet.length - 1; i >= 0; i--) stack.push(cur + alphabet[i]);
  }

  return {
    algorithm: "dfs",
    found: !!found,
    attempts,
    timeMs: performance.now() - t0,
    guess: found,
    trail: sampleTrail(trail),
  };
}

// ---------------- Min-heap ----------------
class MinHeap<T> {
  private data: { p: number; v: T }[] = [];
  push(p: number, v: T) {
    this.data.push({ p, v });
    this.bubbleUp(this.data.length - 1);
  }
  pop(): T | undefined {
    if (!this.data.length) return undefined;
    const top = this.data[0].v;
    const last = this.data.pop()!;
    if (this.data.length) { this.data[0] = last; this.sinkDown(0); }
    return top;
  }
  get size() { return this.data.length; }
  private bubbleUp(i: number) {
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.data[p].p <= this.data[i].p) break;
      [this.data[p], this.data[i]] = [this.data[i], this.data[p]];
      i = p;
    }
  }
  private sinkDown(i: number) {
    const n = this.data.length;
    while (true) {
      const l = 2 * i + 1, r = 2 * i + 2;
      let s = i;
      if (l < n && this.data[l].p < this.data[s].p) s = l;
      if (r < n && this.data[r].p < this.data[s].p) s = r;
      if (s === i) break;
      [this.data[s], this.data[i]] = [this.data[i], this.data[s]];
      i = s;
    }
  }
}

// Cost helpers same as before
function costFor(candidate: string): number {
  let c = candidate.length * 1.0;
  for (const word of DICTIONARY) {
    if (word.startsWith(candidate) || candidate.startsWith(word)) { c -= 1.5; break; }
  }
  return c;
}

function heuristic(candidate: string, targetLen: number): number {
  const remaining = Math.max(0, targetLen - candidate.length);
  let h = remaining * 0.8;
  for (const word of DICTIONARY) {
    if (word.startsWith(candidate)) { h -= 1.0; break; }
  }
  return Math.max(0, h);
}

// ---------------- Dijkstra ----------------
export async function runDijkstra(target: string): Promise<SimulationResult> {
  const t0 = performance.now();
  const alphabet = pickAlphabet(target);
  const lower = target.toLowerCase();
  const heap = new MinHeap<{ s: string; g: number }>();
  const seen = new Set<string>();
  heap.push(0, { s: "", g: 0 });
  for (const w of DICTIONARY) heap.push(w.length * 0.5, { s: w, g: w.length * 0.5 });

  const trail: Attempt[] = [];
  let attempts = 0;
  let found: string | null = null;

  while (heap.size && attempts < MAX_ATTEMPTS) {
    const node = heap.pop()!;
    if (seen.has(node.s)) continue;
    seen.add(node.s);
    attempts++;

    if (attempts % YIELD_EVERY === 0) await yieldToMain();

    trail.push({ guess: node.s || "ε", step: attempts, cost: +node.g.toFixed(2) });
    if (node.s === lower) { found = node.s; break; }
    if (node.s.length >= target.length + 3) continue;
    for (const ch of alphabet) {
      const next = node.s + ch;
      if (seen.has(next)) continue;
      const g = node.g + costFor(next);
      heap.push(g, { s: next, g });
    }
  }

  return {
    algorithm: "dijkstra",
    found: !!found,
    attempts,
    timeMs: performance.now() - t0,
    guess: found,
    trail: sampleTrail(trail),
  };
}

// ---------------- A* ----------------
export async function runAStar(target: string): Promise<SimulationResult> {
  const t0 = performance.now();
  const alphabet = pickAlphabet(target);
  const lower = target.toLowerCase();
  const heap = new MinHeap<{ s: string; g: number }>();
  const seen = new Set<string>();
  heap.push(heuristic("", lower.length), { s: "", g: 0 });
  for (const w of DICTIONARY) {
    const g = w.length * 0.5;
    heap.push(g + heuristic(w, lower.length), { s: w, g });
  }

  const trail: Attempt[] = [];
  let attempts = 0;
  let found: string | null = null;

  while (heap.size && attempts < MAX_ATTEMPTS) {
    const node = heap.pop()!;
    if (seen.has(node.s)) continue;
    seen.add(node.s);
    attempts++;

    if (attempts % YIELD_EVERY === 0) await yieldToMain();

    const h = heuristic(node.s, lower.length);
    trail.push({ guess: node.s || "ε", step: attempts, cost: +node.g.toFixed(2), heuristic: +h.toFixed(2) });
    if (node.s === lower) { found = node.s; break; }
    if (node.s.length >= target.length + 3) continue;
    for (const ch of alphabet) {
      const next = node.s + ch;
      if (seen.has(next)) continue;
      const g = node.g + costFor(next);
      const f = g + heuristic(next, lower.length);
      heap.push(f, { s: next, g });
    }
  }

  return {
    algorithm: "astar",
    found: !!found,
    attempts,
    timeMs: performance.now() - t0,
    guess: found,
    trail: sampleTrail(trail),
  };
}

// ---------------- Greedy ----------------
export async function runGreedy(target: string): Promise<SimulationResult> {
  const t0 = performance.now();
  const alphabet = pickAlphabet(target);
  const lower = target.toLowerCase();
  const heap = new MinHeap<string>();
  const seen = new Set<string>();
  heap.push(heuristic("", lower.length), "");
  for (const w of DICTIONARY) heap.push(heuristic(w, lower.length), w);

  const trail: Attempt[] = [];
  let attempts = 0;
  let found: string | null = null;

  while (heap.size && attempts < MAX_ATTEMPTS) {
    const cur = heap.pop()!;
    if (seen.has(cur)) continue;
    seen.add(cur);
    attempts++;

    if (attempts % YIELD_EVERY === 0) await yieldToMain();

    const h = heuristic(cur, lower.length);
    trail.push({ guess: cur || "ε", step: attempts, heuristic: +h.toFixed(2) });
    if (cur === lower) { found = cur; break; }
    if (cur.length >= target.length + 3) continue;
    for (const ch of alphabet) {
      const next = cur + ch;
      if (seen.has(next)) continue;
      heap.push(heuristic(next, lower.length), next);
    }
  }

  return {
    algorithm: "greedy",
    found: !!found,
    attempts,
    timeMs: performance.now() - t0,
    guess: found,
    trail: sampleTrail(trail),
  };
}

// ---------------- IDDFS ----------------
export async function runIDDFS(target: string): Promise<SimulationResult> {
  const t0 = performance.now();
  const alphabet = pickAlphabet(target);
  const lower = target.toLowerCase();
  const trail: Attempt[] = [];
  let attempts = 0;
  let found: string | null = null;

  async function dls(node: string, limit: number): Promise<boolean> {
    attempts++;
    if (attempts % YIELD_EVERY === 0) await yieldToMain();
    
    trail.push({ guess: node || "ε", step: attempts, cost: limit });
    if (node === lower) { found = node; return true; }
    if (node.length >= limit || attempts >= MAX_ATTEMPTS) return false;
    
    for (const ch of alphabet) {
      if (attempts >= MAX_ATTEMPTS) return false;
      if (await dls(node + ch, limit)) return true;
    }
    return false;
  }

  for (let depth = 0; depth <= Math.min(target.length, 25) && attempts < MAX_ATTEMPTS; depth++) {
    if (await dls("", depth)) break;
  }

  return {
    algorithm: "iddfs",
    found: !!found,
    attempts,
    timeMs: performance.now() - t0,
    guess: found,
    trail: sampleTrail(trail),
  };
}

export const ALGORITHMS: { id: AlgorithmId; name: string; description: string; run: (t: string) => Promise<SimulationResult> }[] = [
  { id: "bfs",    name: "BFS",             description: "Breadth-first: tries shortest passwords first.",                        run: runBFS },
  { id: "dfs",    name: "DFS",             description: "Depth-first: deep brute-force exploration.",                            run: runDFS },
  { id: "iddfs",  name: "IDDFS",           description: "Iterative Deepening DFS: optimal depth, minimal memory.",               run: runIDDFS },
  { id: "dijkstra", name: "Dijkstra",      description: "Cost-based: prioritizes likely common patterns.",                       run: runDijkstra },
  { id: "astar",  name: "A*",              description: "Cost + heuristic for optimal guided search.",                           run: runAStar },
  { id: "greedy", name: "Greedy Best-First", description: "Pure heuristic: fastest approximation.",                             run: runGreedy },
];

