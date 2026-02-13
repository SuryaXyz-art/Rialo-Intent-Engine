# Rialo Intent Engine (RIE)

**An AI-native intent execution layer built on Rialo's real-world reactive architecture, eliminating bots, polling, and middleware from financial automation.**

[![Built on Rialo](https://img.shields.io/badge/Built%20on-Rialo-8b5cf6?style=for-the-badge)](https://rialo.io)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)

---

## Overview

Rialo Intent Engine lets users express financial strategies in plain English. An AI parser converts natural language into structured execution rules, which are deployed as on-chain smart contracts. The system automatically monitors price feeds and executes trades when conditions are met — with zero polling, zero bots, and zero middleware.

### Example

> *"If BTC drops 10% in 24 hours, convert 50% of my BTC to USDC."*

The engine will:
1. Parse this into a structured rule
2. Deploy an intent contract with the current BTC reference price
3. Subscribe to Rialo's native pricing feed
4. Automatically execute the swap when the threshold is reached
5. Send an encrypted notification to the user

---

## Architecture

```
┌─────────────────┐     ┌──────────────────┐     ┌───────────────────┐
│   Frontend UI   │────▶│  AI Intent       │────▶│  Rialo Smart      │
│   (React/Vite)  │     │  Parser (NLP)    │     │  Contract (Rust)  │
│                 │     │                  │     │                   │
│  • Text Input   │     │  • Pattern Match │     │  • create_intent  │
│  • Rule Preview │     │  • Validation    │     │  • cancel_intent  │
│  • Dashboard    │     │  • JSON Output   │     │  • evaluate_cond  │
│  • 2FA Modal    │     └──────────────────┘     │  • execute_action │
└─────────────────┘                              │  • notify_user    │
                                                  └────────┬──────────┘
                                                           │
                                                  ┌────────▼──────────┐
                                                  │  Rialo Stream     │
                                                  │  (Native Pricing  │
                                                  │   Feed - Events)  │
                                                  │                   │
                                                  │  No oracle        │
                                                  │  No polling       │
                                                  │  No bots          │
                                                  └───────────────────┘
```

### Modules

| Module | Technology | Purpose |
|--------|-----------|---------|
| **Smart Contract** | Rust / `rialo-s-program` | On-chain intent storage, price evaluation, swap execution |
| **AI Parser** | Node.js (NLP) | Natural language → structured JSON rule conversion |
| **Frontend** | React + Vite | User interface with live dashboard and 2FA |
| **Simulator** | Node.js (EventEmitter) | Price simulation and E2E demo engine |

---

## Quick Start

### Prerequisites
- Node.js 18+
- Rust toolchain (for contract compilation)

### 1. Run the E2E Demo
```bash
cd simulator
npm install
npm run demo
```
This runs a full terminal demo: create intent → simulate 10% BTC drop → auto-execute → encrypted notification.

### 2. Run the Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` and:
1. Type an intent (or click an example)
2. Click **⚡ Parse Intent**
3. Review the structured rule
4. Click **🚀 Deploy to Rialo**
5. Enter 2FA code (any 6 digits for demo)
6. Click **📉 Simulate Drop** to trigger execution

### 3. Run Parser Tests
```bash
cd parser
npm install
npm test
```

### 4. Check Smart Contract
```bash
cd contracts
cargo check
```

---

## MVP Scope

| Feature | Status |
|---------|--------|
| Single asset: BTC | ✅ |
| Trigger: percentage drop in 24h | ✅ |
| Action: swap % to USDC | ✅ |
| One intent per user | ✅ |
| Native pricing feed | ✅ |
| Encrypted notification | ✅ |
| 2FA confirmation | ✅ |
| Re-execution prevention | ✅ |

---

## Smart Contract Functions

| Function | Description |
|----------|-------------|
| `create_intent()` | Store intent, record reference price, mark active |
| `cancel_intent()` | Owner-only deactivation |
| `on_price_update()` | Event-driven trigger from Rialo pricing feed |
| `evaluate_condition()` | Compare price drop against threshold |
| `execute_action()` | Calculate swap amount, execute, mark complete |
| `notify_user()` | Send encrypted notification to user |

---

## Security Model

- **Single execution**: Intent can only execute once (`executed` flag)
- **Owner authorization**: Only intent creator can cancel
- **2FA verification**: Required before intent activation
- **Input validation**: Percentages 1–100, time window 1–168 hours
- **Time window expiry**: Intent auto-deactivates after window expires

---

## Future Extensions (Not Implemented)

- Volatility trigger
- Sentiment API trigger
- Multi-asset support
- Multiple simultaneous intents
- Cross-chain triggers
- AI risk scoring layer

---

## Project Structure

```
Rialo Intent Engine/
├── contracts/           # Rust smart contract (SVM-compatible)
│   ├── Cargo.toml
│   └── src/
│       ├── lib.rs              # Program entrypoint
│       ├── state.rs            # Intent data structures
│       ├── instruction.rs      # Instruction types
│       ├── processor.rs        # Business logic (6 functions)
│       ├── error.rs            # Custom error types
│       └── pricing_feed.rs     # Rialo Stream integration
├── parser/              # AI intent parser
│   ├── src/
│   │   ├── parser.js           # NLP engine
│   │   ├── validator.js        # Constraint validation
│   │   └── index.js            # Pipeline + CLI
│   └── tests/
│       └── parser.test.js      # 20+ test cases
├── frontend/            # React + Vite UI
│   └── src/
│       ├── App.jsx             # Main application
│       ├── App.css             # Component styles
│       └── index.css           # Design system
├── simulator/           # E2E demo engine
│   └── src/
│       ├── price_engine.js     # EventEmitter price sim
│       ├── contract_sim.js     # Contract logic mirror
│       └── demo.js             # Full lifecycle demo
├── docs/
│   ├── architecture.md         # System architecture
│   └── execution_flow.md       # Step-by-step flow
└── README.md
```

---

## License

MIT
