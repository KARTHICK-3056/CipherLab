# 🛡️ CipherLab · Password Intelligence

An educational, high-fidelity cybersecurity simulator that visualizes how search algorithms (BFS, DFS, Dijkstra, A*, etc.) explore password spaces. 

![CipherLab Preview](https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=1200)

## 📋 Table of Contents
- [Features](#-features)
- [Algorithms](#-algorithms)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
- [Why CipherLab?](#-why-cipherlab)
- [Security Notice](#-security-notice)

## ✨ Features

- **🔍 Live Search Tree Visualization**: Watch in real-time as algorithms traverse through possible character combinations.
- **📊 Performance Comparison**: View side-by-side metrics on time complexity, memory usage, and total attempts.
- **🧠 Intelligent Heuristics**: Simulation of dictionary-based priors and cost functions that mimic real-world cracking patterns.
- **💪 Strength Analysis**: Deep analysis of password entropy and common vulnerability patterns.
- **⚡ Local Processing**: No data ever leaves your browser. All computations are performed client-side.
- **🎨 Premium UI**: Built with modern aesthetics, smooth animations via Framer Motion, and a dark-mode first design.

## 🤖 Algorithms

CipherLab implements several fundamental computer science search strategies adapted for brute-force simulations:

| Algorithm | Type | Description |
| :--- | :--- | :--- |
| **BFS** | Uninformed | Breadth-First: Guaranteed to find the shortest password first. |
| **DFS** | Uninformed | Depth-First: Explores deep paths fast, though not always optimal. |
| **IDDFS** | Uninformed | Iterative Deepening: Combines BFS optimality with DFS space efficiency. |
| **Dijkstra** | Informed | Cost-based: Prioritizes patterns commonly found in dictionaries. |
| **A\*** | Informed | Guided: Combines known cost + heuristic for the most efficient search. |
| **Greedy** | Informed | Heuristic-only: Fastest approximation, skipping exhaustive exploration. |

## 🛠️ Tech Stack

- **Framework**: [React 18](https://reactjs.org/) + [Vite](https://vitejs.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Components**: [Radix UI](https://www.radix-ui.com/) (Shadcn/ui)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Charts**: [Recharts](https://recharts.org/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Testing**: [Vitest](https://vitest.dev/)

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/CipherLab.git
   cd CipherLab
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Build for production**
   ```bash
   npm run build
   ```

## 🧠 Why CipherLab?

Password cracking is often perceived as "magic" or simple brute force. CipherLab breaks down this process into understandable visual nodes. It proves why:
1. **Length matters**: Uninformed searches (BFS/DFS) grow exponentially with each character.
2. **Entropy isn't everything**: Heuristic algorithms (A*) can guess "password123" in milliseconds by prioritizing common patterns, regardless of length.

## 🛡️ Security Notice

CipherLab is an **educational tool**. 
- It uses a **limited alphabet** and **artificial delays** to remain safe and visual. 
- It is **not** a real password cracker and should not be used for malicious purposes.
- All password analysis is done in-memory; no data is logged or transmitted to any server.

---
Built with ❤️ for Cybersecurity Education.
