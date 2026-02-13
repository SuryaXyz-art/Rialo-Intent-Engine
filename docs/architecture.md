# System Architecture

## High-Level Overview

```mermaid
graph TB
    subgraph User["👤 User"]
        NL["Natural Language Intent"]
    end

    subgraph Frontend["🖥️ Frontend (React/Vite)"]
        UI["Intent Input UI"]
        RP["Rule Preview"]
        TFA["2FA Modal"]
        DB["Live Dashboard"]
    end

    subgraph Parser["🧠 AI Parser (Node.js)"]
        NLP["NLP Pattern Matching"]
        VAL["Constraint Validator"]
    end

    subgraph Contract["⛓️ Smart Contract (Rust/Rialo)"]
        CI["create_intent()"]
        CA["cancel_intent()"]
        OPU["on_price_update()"]
        EC["evaluate_condition()"]
        EA["execute_action()"]
        NU["notify_user()"]
    end

    subgraph Rialo["🌐 Rialo Platform"]
        RS["Rialo Stream<br/>(Native Pricing Feed)"]
        EVT["Event System"]
        ENC["Encrypted Notifications"]
    end

    NL -->|text| UI
    UI -->|raw text| NLP
    NLP -->|structured JSON| VAL
    VAL -->|validated rule| RP
    RP -->|user confirms| TFA
    TFA -->|2FA verified| CI

    RS -->|BTC price events| EVT
    EVT -->|auto-trigger| OPU
    OPU --> EC
    EC -->|threshold met| EA
    EA --> NU
    NU --> ENC
    ENC -->|encrypted message| User

    CI --> RS
    DB -.->|live price| RS

    style Rialo fill:#1e1145,stroke:#8b5cf6,color:#f1f5f9
    style Contract fill:#0f172a,stroke:#3b82f6,color:#f1f5f9
    style Parser fill:#0f172a,stroke:#10b981,color:#f1f5f9
    style Frontend fill:#0f172a,stroke:#06b6d4,color:#f1f5f9
```

## Data Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant P as AI Parser
    participant C as Smart Contract
    participant R as Rialo Stream

    U->>F: "If BTC drops 10%..."
    F->>P: parseIntent(text)
    P->>P: NLP pattern matching
    P->>P: Validate constraints
    P-->>F: { asset, trigger, action }
    F-->>U: Show rule preview

    U->>F: Confirm (enter 2FA)
    F->>C: create_intent(rule, 2FA)
    C->>R: get_current_price()
    R-->>C: $65,000
    C->>C: Store intent + ref price
    C->>R: subscribe_btc_feed()
    C-->>F: Intent active ✅

    loop Event-Driven (No Polling)
        R->>C: on_price_update($58,500)
        C->>C: evaluate_condition()
        alt Threshold NOT reached
            C-->>C: Continue monitoring
        else Threshold reached (≥10% drop)
            C->>C: execute_action()
            C->>C: Swap BTC → USDC
            C->>C: mark executed = true
            C->>U: notify_user() [encrypted]
        end
    end
```

## Component Responsibilities

| Component | Responsibility | Key Trait |
|-----------|---------------|-----------|
| Frontend | User interaction, live display | Reactive UI |
| AI Parser | Text → structure conversion | Deterministic NLP |
| Contract | On-chain state + execution | Event-driven |
| Rialo Stream | Real-time pricing | Native data feed |
| Event System | Auto-trigger execution | No bots/polling |
| Notifications | User alerts | End-to-end encrypted |
