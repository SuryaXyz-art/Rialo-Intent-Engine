# Execution Flow

## Step-by-Step Intent Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Idle: User opens app

    Idle --> Parsing: Enter intent text + click Parse
    Parsing --> Preview: AI parser returns structured rule
    Parsing --> Error: Validation fails

    Error --> Idle: User edits text

    Preview --> TwoFA: Click "Deploy to Rialo"
    TwoFA --> Active: 2FA verified ✅
    TwoFA --> Preview: 2FA cancelled

    Active --> Monitoring: Subscribed to price feed
    Monitoring --> Monitoring: Price update (below threshold)
    Monitoring --> Triggered: Price drop ≥ threshold
    Monitoring --> Expired: Time window exceeded
    Monitoring --> Cancelled: User cancels

    Triggered --> Executed: Swap BTC → USDC
    Executed --> Notified: Encrypted notification sent
    Notified --> [*]: Intent complete

    Expired --> [*]: Intent deactivated
    Cancelled --> [*]: Intent deactivated
```

## Detailed Steps

### Phase 1: Intent Creation
1. User types natural language intent
2. AI parser extracts: asset, drop %, time window, swap %, target
3. Validator checks constraints (1-100%, 1-168h, supported assets)
4. Rule preview shown to user
5. User clicks Deploy
6. 2FA modal appears → user enters 6-digit code
7. Contract `create_intent()` called
8. Reference price captured from Rialo Stream
9. Intent stored on-chain, marked `active = true`
10. Contract subscribes to BTC price feed events

### Phase 2: Monitoring (Event-Driven)
11. Rialo Stream emits `price_update` events automatically
12. Each event triggers `on_price_update(new_price)`
13. `evaluate_condition()` compares: `(ref - new) / ref ≥ threshold`
14. If time window expires → intent auto-deactivated
15. If threshold NOT met → continue monitoring

### Phase 3: Execution
16. Threshold reached → `execute_action()` fires
17. Re-execution guard checks `executed == false`
18. Swap amount calculated: `holdings × allocation%`
19. BTC → USDC swap executed via CPI
20. State updated: `executed = true`, `active = false`
21. `notify_user()` sends encrypted notification
22. User receives: "Your hedge intent has executed"

## Security Checkpoints

```mermaid
graph LR
    A["2FA Check"] --> B["Owner Verify"]
    B --> C["Input Validation"]
    C --> D["PDA Verification"]
    D --> E["Re-execution Guard"]
    E --> F["Time Window Check"]
    F --> G["Balance Check"]
    G --> H["Execute"]

    style A fill:#f59e0b,stroke:#d97706,color:#000
    style E fill:#ef4444,stroke:#dc2626,color:#fff
    style H fill:#10b981,stroke:#059669,color:#fff
```

| Checkpoint | When | Prevents |
|-----------|------|----------|
| 2FA Verification | Before deployment | Unauthorized intent creation |
| Owner Signature | Cancel/modify | Others cancelling your intent |
| Input Validation | Create | Invalid percentages/windows |
| PDA Verification | Create | Account spoofing |
| Re-execution Guard | Execute | Double-spending |
| Time Window | Each update | Stale intents executing |
| Balance Check | Execute | Insufficient funds swap |
