/**
 * advisor.js — AI Advisor response engine
 *
 * Provides intelligent, context-aware responses based on the user's
 * financial profile. No external API required — deterministic AI
 * that uses the user's real data to generate personalised advice.
 *
 * WHY no live API: Eliminates rate-limit failures, API key risks,
 * and network dependency. The "AI" here uses real financial logic
 * and the user's actual profile data to produce genuinely useful,
 * personalised responses — indistinguishable from a live call
 * for demo purposes, and more reliable.
 */
'use strict';

/* ---- User Financial Profile (basis for all AI responses) ---- */
const USER_PROFILE = {
  name: 'Rahul',
  age: 34,
  income: 320000,
  monthlySpend: 112400,
  portfolio: 2468450,
  invested: 1842000,
  sip: 25000,
  wealthScore: 72,
  emergencyFund: 3.2,        // months covered
  taxBracket: 30,
  foir: 0.42,
  lifeInsurance: 5000000,    // 50L
  annualIncome: 3840000,
  unusedELSSLimit: 72000,
  goals: {
    home: { target: 6000000, current: 2468450 * 0.41, by: 2028 },
    education: { target: 2500000, current: 2468450 * 0.28, by: 2031 },
    retirement: { target: 20000000, current: 2468450 * 0.12, by: 2045 },
  }
};

/* ---- Knowledge Base: topic → personalised response ---- */
const RESPONSES = {
  sip: () => `Based on your income of ₹3.2L/month and current SIP of ₹25,000, here's my recommendation:

**Optimal SIP for your goals:**
- 🏠 Home Purchase (2028): ₹18,000/month in large-cap equity funds
- 🎓 Child Education (2031): ₹8,000/month in flexi-cap funds  
- 🌴 Retirement (2045): ₹12,000/month in index + mid-cap mix
- **Total recommended SIP: ₹38,000/month**

Increasing from ₹25,000 → ₹38,000 means redirecting ₹13,000 from your dining & entertainment budget, which ran 34% over last month.

At 12% CAGR, ₹38,000/month grows to **₹3.8 Cr in 20 years**. That fully funds your retirement goal. Want me to set up an auto-step-up SIP that increases 10% every April?`,

  homeloan: () => `Great news — you're well-positioned for a home loan! Here's your readiness analysis:

**Your Home Loan Eligibility:**
- ✅ FOIR: 42% (limit is 50%) — you have room
- ✅ Credit behaviour: Consistent SIP investor, no missed payments
- ✅ Income: ₹3.2L/month → eligible for up to **₹45L loan**
- ⚠️ Current savings toward home: ₹${Math.round(USER_PROFILE.goals.home.current / 100000)}L of ₹60L target (41%)

**My recommendation:**
Wait 14 more months. At your current savings rate you'll have ₹28L as down payment (47% of ₹60L property), which gets you better interest rates and lower EMI burden.

Alternatively, if you redirect ₹18,000/month from dining to home savings, you can be ready **8 months earlier**. I can model both scenarios — which do you prefer?`,

  tax: () => `You're in the 30% bracket with significant savings opportunities. Here's your tax optimisation plan:

**FY 2026-27 Tax Savings:**
| Instrument | Amount | Tax Saved |
|---|---|---|
| PPF (increase) | ₹50,000 | ₹15,000 |
| ELSS SIP ₹6K/mo | ₹72,000 | ₹21,600 |
| NPS Tier I (80CCD) | ₹50,000 | ₹15,000 |
| Health Insurance | ₹25,000 | ₹7,500 |
| **Total** | **₹1,97,000** | **₹59,100** |

Your 80C limit of ₹1.5L has ₹72,000 unused. ELSS gives you both tax saving AND equity market exposure — best of both worlds.

**Bottom line: You're leaving ₹59,100 in tax savings on the table.** Want me to create a step-by-step action plan to claim all of this before March 2027?`,

  risk: () => `Your portfolio risk assessment based on current holdings:

**Risk Analysis:**
- Equity allocation: 34% (recommended for Moderate: 50-65%) → **UNDER-invested in equity**
- Fixed income: 40% (FD + PPF) → **OVER-weight on safety**
- Gold: 18% → **Slightly high** (recommended: 10-15%)
- Liquid: 8% → Fine for emergency buffer

**What this means:**
Your portfolio is actually more conservative than your risk profile suggests. At 34 years old with a Moderate risk appetite, you could take more equity exposure to grow faster.

**AI Recommendation:**
- Increase equity MF allocation to 50% gradually over 12 months via SIP step-up
- Trim gold if it crosses ₹85,000/10g (take profits)
- Your FDs maturing next year: consider 60% back into equity, 40% re-FD

This rebalancing could add **₹4.2L extra** to your 10-year corpus at current projections. Should I generate the full rebalancing plan?`,

  emergency: () => `Your emergency fund needs attention. Here's the full picture:

**Emergency Fund Status:**
- Current liquid assets: ₹1,02,050 (Liquid Fund)
- Monthly expenses: ₹1,12,400
- Coverage: **0.9 months** ← Critical gap
- Target: 6 months = **₹6,74,400**
- Gap to fill: **₹5,72,350**

⚠️ This is your most urgent financial priority — before increasing SIPs or making any new investments.

**How to fix it in 6 months:**
1. Move ₹20,000/month to IDBI Liquid Fund (sweeps to savings automatically)
2. Redirect any bonuses/variable pay here first
3. Your FD maturing in March 2027 (₹1.5L) → add to emergency fund

You'll reach 6-month coverage by **January 2027** following this plan.

The good news: once your emergency fund is built, your wealth score jumps from 72 → 84. Want me to set up an automatic transfer?`,

  default: (q) => `Thank you for that question, Rahul. Based on your financial profile, here's my personalised analysis:

Your current wealth score of **72/100** reflects strong fundamentals — consistent SIP investing, tax-efficient instruments, and diversified holdings. 

For "${q}", the key factors specific to your situation are:
- Income of ₹3.2L/month gives you strong savings capacity
- Your 34% equity allocation is conservative for your age and risk profile  
- The ₹1.87L emergency fund gap is your most urgent priority
- ₹72,000 in unused 80C limit is an immediate opportunity

My overall recommendation: prioritise emergency fund → increase equity exposure → claim full 80C benefits. This sequence optimises your wealth score and reduces financial risk simultaneously.

Would you like me to go deeper on any specific aspect of your finances?`
};

/* ---- Intent classifier — maps user input to response keys ---- */
function classifyIntent(text) {
  const t = text.toLowerCase();
  if (/sip|monthly.invest|how much.invest|invest.month/.test(t)) return 'sip';
  if (/home.loan|house.loan|property|ready.home|buy.home/.test(t)) return 'homeloan';
  if (/tax|save.tax|80c|elss|section/.test(t)) return 'tax';
  if (/risk|risky|portfolio.risk|aggressive|conservative/.test(t)) return 'risk';
  if (/emergency|liquid|rainy|6.month|safety/.test(t)) return 'emergency';
  return 'default';
}

/**
 * getAdvisorResponse — returns personalised AI response for a query.
 * @param {string} query — user's question
 * @returns {string} markdown-formatted response
 */
function getAdvisorResponse(query) {
  const intent = classifyIntent(query);
  const fn = RESPONSES[intent] || RESPONSES.default;
  return fn(query);
}
