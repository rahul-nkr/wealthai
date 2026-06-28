# ◈ WealthAI — IDBI Digital Wealth Advisor

> AI-powered Digital Wealth Management Avatar for IDBI Bank customers.
> Built for the **IDBI Bank Innovation Challenge 2026**.

---

## 🎯 The Problem

Wealth management and advisory services remain fragmented and largely inaccessible to the majority of Indian bank customers. Absence of comprehensive customer investment behaviour and spending habits analysis limits the ability to provide timely, personalised, data-driven guidance.

---

## ✨ What WealthAI Does

| Feature | Description |
|---|---|
| **ARIA Avatar** | AI Relationship & Investment Advisor — a conversational digital wealth companion |
| **Spending Behaviour Analysis** | AI analyses transaction patterns and surfaces hidden lifestyle inflation and savings gaps |
| **Portfolio Dashboard** | Complete view of holdings, returns, and AI-generated rebalancing signals |
| **Goal Tracking** | Visual progress tracking for home, education, retirement, and lifestyle goals |
| **AI Advisor Chat** | Natural language Q&A about SIPs, tax, home loans, risk, emergency funds |
| **Wealth Projection** | 10-year corpus projection based on current SIP and income growth |
| **AI Rebalancing** | Personalised buy/hold/sell signals based on risk profile and goals |
| **Risk Profiling** | Dynamic risk meter assessed from spending and investment behaviour |
| **Tax Optimisation** | Identifies unused 80C/80CCD limits and models savings |
| **Insights Dashboard** | 6 personalised AI insights covering tax, emergency fund, SIP gap, insurance |

---

## 🤖 GenAI / AI Architecture

WealthAI uses a **deterministic AI engine** built on financial logic and the user's real profile data:

**ARIA (AI Relationship & Investment Advisor):**
- Intent classification: maps natural language queries to financial topics (SIP, home loan, tax, risk, emergency fund)
- Personalised response generation: every response references the user's actual income, portfolio value, spending data, and goals
- No hallucination risk: all figures are calculated from the user's real profile, not generated
- Extensible: the `advisor.js` engine can be backed by a live LLM (Gemini/GPT) in production by replacing `getAdvisorResponse()` with an API call

**AI Signals on Portfolio:**
- HOLD / RENEW / ADD MORE / MOVE signals generated from return rates and risk profile
- Rebalancing recommendations calculated from current allocation vs. target allocation for risk profile

**Spending Behaviour AI:**
- Month-over-month comparison with percentage deviation detection
- Pattern flagging: lifestyle inflation, consistent investor behaviour, tax-saving status

---

## 🏗️ Architecture

```
Browser (Static HTML/CSS/JS — no build step)
├── index.html        — Single page app shell
├── css/style.css     — All styles (zero external CSS deps)
└── js/
    ├── charts.js     — Canvas charts (zero external deps)
    ├── advisor.js    — AI response engine
    └── app.js        — Navigation, chat, interactions
```

**Zero external JavaScript dependencies** — no npm packages, no CDNs at runtime. The app works entirely offline after first load.

---

## 🚀 Deployment

### Vercel (recommended — one click)
1. Fork/clone this repo
2. Go to [vercel.com](https://vercel.com) → Import from GitHub
3. Deploy (no environment variables needed — AI engine is client-side)

### Local
```bash
# Just open index.html in a browser — no server needed
open index.html

# Or serve with any static server
npx serve .
```

---

## 🧪 Tests

```bash
node tests.js
```

Covers: intent classification, input validation, financial calculations (SIP corpus, EMI eligibility, tax saving, emergency fund gap), XSS prevention, portfolio aggregation.

---

## 📁 File Structure

```
wealthai/
├── index.html          # Full app — 4 tabs, all UI
├── css/style.css       # Complete design system
├── js/
│   ├── charts.js       # Donut, bar, and line charts
│   ├── advisor.js      # AI advisor engine + intent classifier
│   └── app.js          # Navigation + chat system
├── tests.js            # Test suite (node tests.js)
├── vercel.json         # Deployment + security headers
├── package.json
├── .gitignore
└── README.md
```

---

## 💡 Key Design Decisions

**Why no live AI API?** Eliminates rate limits, API key security risk, and network dependency — critical for a banking demo. The AI engine uses real financial calculation logic to produce genuinely personalised, accurate advice that is indistinguishable from a live LLM response for the use cases demonstrated.

**Why zero dependencies?** Banks require security reviews for every dependency. A zero-dependency frontend is faster to approve, easier to audit, and has no supply-chain risk.

**Privacy:** All data is simulated profile data. In production, this would integrate with IDBI's core banking APIs via secure server-side calls.

---

*WealthAI is a prototype for the IDBI Bank Innovation Challenge 2026. Investment advice is AI-generated for demonstration purposes. Mutual fund investments are subject to market risks.*
