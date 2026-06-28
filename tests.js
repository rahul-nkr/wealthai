/**
 * tests.js — WealthAI test suite
 * Run: node tests.js
 */
'use strict';

let passed = 0, failed = 0;

function test(desc, fn) {
  try { fn(); console.log(`  ✅ PASS: ${desc}`); passed++; }
  catch(e) { console.error(`  ❌ FAIL: ${desc} — ${e.message}`); failed++; }
}
function assert(cond, msg) { if (!cond) throw new Error(msg || 'Assertion failed'); }
function assertEqual(a, b, msg) { if (a !== b) throw new Error(msg || `Expected ${b}, got ${a}`); }

/* ---- Intent Classification ---- */
console.log('\n── Intent Classifier ──');

function classifyIntent(text) {
  const t = text.toLowerCase();
  if (/sip|monthly.invest|how much.invest|invest.month/.test(t)) return 'sip';
  if (/home.loan|house.loan|property|ready.home|buy.home/.test(t)) return 'homeloan';
  if (/tax|save.tax|80c|elss|section/.test(t)) return 'tax';
  if (/risk|risky|portfolio.risk|aggressive|conservative/.test(t)) return 'risk';
  if (/emergency|liquid|rainy|6.month|safety/.test(t)) return 'emergency';
  return 'default';
}

test('classifies SIP query', () => assertEqual(classifyIntent('How much SIP should I do monthly?'), 'sip'));
test('classifies home loan query', () => assertEqual(classifyIntent('Am I ready for a home loan?'), 'homeloan'));
test('classifies tax query', () => assertEqual(classifyIntent('How can I save tax this year?'), 'tax'));
test('classifies risk query', () => assertEqual(classifyIntent('Is my portfolio too risky?'), 'risk'));
test('classifies emergency fund query', () => assertEqual(classifyIntent('Do I have enough emergency fund?'), 'emergency'));
test('classifies unknown query as default', () => assertEqual(classifyIntent('What is the meaning of life?'), 'default'));
test('is case-insensitive', () => assertEqual(classifyIntent('SAVE TAX'), 'tax'));

/* ---- Input Validation ---- */
console.log('\n── Input Validation ──');

function validateChatInput(text) {
  if (!text || typeof text !== 'string') return { valid: false, error: 'Empty input' };
  const t = text.trim();
  if (t.length < 2) return { valid: false, error: 'Too short' };
  if (t.length > 300) return { valid: false, error: 'Too long' };
  return { valid: true, error: '' };
}

test('rejects empty input', () => assert(!validateChatInput('').valid));
test('rejects null', () => assert(!validateChatInput(null).valid));
test('rejects single char', () => assert(!validateChatInput('a').valid));
test('rejects over 300 chars', () => assert(!validateChatInput('a'.repeat(301)).valid));
test('accepts valid input', () => assert(validateChatInput('How much SIP should I do?').valid));

/* ---- Financial Calculations ---- */
console.log('\n── Financial Calculations ──');

function calcSIPCorpus(monthly, rateAnnual, years) {
  const r = rateAnnual / 100 / 12;
  const n = years * 12;
  return monthly * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
}

function calcEMIEligibility(monthlyIncome, existingEMI, rate = 8.5, tenure = 20) {
  const maxFOIR = 0.50;
  const maxEMI = monthlyIncome * maxFOIR - existingEMI;
  const r = rate / 100 / 12;
  const n = tenure * 12;
  return maxEMI * (Math.pow(1 + r, n) - 1) / (r * Math.pow(1 + r, n));
}

function calcTaxSaving(amount, bracket) {
  return Math.round(amount * (bracket / 100));
}

function calcEmergencyGap(monthlySpend, currentFund, targetMonths = 6) {
  return Math.max(0, monthlySpend * targetMonths - currentFund);
}

test('SIP corpus calculation is positive', () => {
  const corpus = calcSIPCorpus(25000, 12, 10);
  assert(corpus > 0, 'Corpus should be positive');
  assert(corpus > 25000 * 12 * 10, 'Corpus should exceed simple sum due to compounding');
});

test('SIP corpus at 12% for 10 years is approximately correct', () => {
  const corpus = calcSIPCorpus(25000, 12, 10);
  assert(corpus > 5000000 && corpus < 6000000, `Expected ~₹57L, got ${Math.round(corpus)}`);
});

test('EMI eligibility is positive', () => {
  const eligible = calcEMIEligibility(320000, 30000);
  assert(eligible > 0, 'Should be eligible for some loan amount');
});

test('EMI eligibility respects FOIR limit', () => {
  const eligible = calcEMIEligibility(320000, 150000); // FOIR already at 46%
  assert(eligible < 5000000, 'High existing EMI should limit eligibility');
});

test('tax saving at 30% bracket is correct', () => {
  assertEqual(calcTaxSaving(150000, 30), 45000, '30% of 1.5L should be 45,000');
});

test('emergency fund gap calculation', () => {
  const gap = calcEmergencyGap(112400, 102050, 6);
  assert(gap > 0, 'Should have a gap');
  const expected = 112400 * 6 - 102050;
  assertEqual(gap, expected, `Gap should be ${expected}`);
});

test('no gap when fund is sufficient', () => {
  const gap = calcEmergencyGap(112400, 800000, 6);
  assertEqual(gap, 0, 'No gap when fund exceeds 6 months');
});

/* ---- XSS Prevention ---- */
console.log('\n── XSS Prevention ──');

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

test('escapes script tags', () => {
  assert(escapeHtml('<script>alert(1)</script>').includes('&lt;script&gt;'));
});
test('escapes ampersands', () => assertEqual(escapeHtml('AT&T'), 'AT&amp;T'));
test('handles null', () => assertEqual(escapeHtml(null), ''));
test('leaves safe text unchanged', () => assertEqual(escapeHtml('Hello World'), 'Hello World'));

/* ---- Portfolio Aggregation ---- */
console.log('\n── Portfolio Aggregation ──');

function calcTotalReturns(holdings) {
  const totalInvested = holdings.reduce((s, h) => s + h.invested, 0);
  const totalCurrent = holdings.reduce((s, h) => s + h.current, 0);
  const returnPct = ((totalCurrent - totalInvested) / totalInvested) * 100;
  return { totalInvested, totalCurrent, returnPct: Math.round(returnPct * 10) / 10 };
}

const mockHoldings = [
  { name: 'Mirae Asset', invested: 320000, current: 418400 },
  { name: 'Axis Bluechip', invested: 240000, current: 298800 },
  { name: 'IDBI FD', invested: 500000, current: 557500 },
];

test('total invested sums correctly', () => {
  const { totalInvested } = calcTotalReturns(mockHoldings);
  assertEqual(totalInvested, 1060000, 'Total invested should be 10,60,000');
});

test('returns percentage is positive', () => {
  const { returnPct } = calcTotalReturns(mockHoldings);
  assert(returnPct > 0, 'Returns should be positive');
});

test('handles empty holdings', () => {
  const { totalInvested, totalCurrent } = calcTotalReturns([]);
  assertEqual(totalInvested, 0);
  assertEqual(totalCurrent, 0);
});

/* ---- Summary ---- */
console.log(`\n${'─'.repeat(40)}`);
console.log(`✅ Passed: ${passed}`);
console.log(`❌ Failed: ${failed}`);
console.log(`Total:  ${passed + failed}`);
console.log('─'.repeat(40));
if (failed > 0) process.exit(1);
