import { test } from 'node:test';
import assert from 'node:assert/strict';
import { energyCost, interestByYear, compareCars, co2PerYear } from '../js/calc.js';

const near = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);

// Hand-worked scenario, no price changes and cash purchase.
// Gas: $20,000, 10 L/100km at $1.00/L, maintenance 500, insurance 1,000, plates 100, depreciation 10%.
//   Year 1: fuel 10,000 km / 100 x 10 x 1.00 = 1,000; running 1,000 + 500 + 1,000 + 100 = 2,600;
//           depreciation 20,000 x 10% = 2,000; total 4,600.
//   Year 2: depreciation 18,000 x 10% = 1,800; total 1,800 + 2,600 = 4,400. Cumulative 9,000.
// EV: $30,000 less a $5,000 rebate = $25,000, 20 kWh/100km at $0.10/kWh, maintenance 300,
//     insurance 1,200, plates 100, depreciation 10%.
//   Year 1: energy 100 x 20 x 0.10 = 200; running 200 + 300 + 1,200 + 100 = 1,800;
//           depreciation 2,500; total 4,300.
//   Year 2: depreciation 22,500 x 10% = 2,250; total 2,250 + 1,800 = 4,050. Cumulative 8,350.
const gas = { price: 20000, rebate: 0, per100: 10, energyPrice: 1, energyChange: 0, maintenance: 500, insurance: 1000, registration: 100, depreciation: 10 };
const ev = { price: 30000, rebate: 5000, per100: 20, energyPrice: 0.1, energyChange: 0, maintenance: 300, insurance: 1200, registration: 100, depreciation: 10 };
const base = { years: 2, km: 10000, apr: 0, gridGPerKwh: 30, gas, ev };

test('20,000 km at 8 L/100km and $1.50/L is $2,400 of fuel a year', () => {
  near(energyCost(20000, 8, 1.5, 0, 1), 2400);
});

test('hand-worked two-year comparison: totals, savings and cost per km', () => {
  const r = compareCars(base);
  near(r.gas.total, 9000);
  near(r.ev.total, 8350);
  near(r.cheaperBy, 650);
  near(r.gas.perKm, 0.45);
  near(r.ev.perKm, 0.4175, 0.00001);
  near(r.gas.resale, 16200);
  assert.equal(r.breakEvenYear, 1);
});

test('no break-even when the EV is still dearer at every year end', () => {
  // Same cars but no rebate: EV year 1 = 3,000 + 1,800 = 4,800 (gas 4,600); year 2 cumulative 9,300 (gas 9,000).
  const r = compareCars({ ...base, ev: { ...ev, rebate: 0 } });
  assert.equal(r.breakEvenYear, null);
  near(r.cheaperBy, -300);
});

test('loan interest: $12,000 at 12% over 1 year, amortized monthly', () => {
  // Monthly rate 1%, annuity factor 11.25508, payment 1,066.19, interest = 12 x 1,066.19 - 12,000 = 794.23.
  const i = interestByYear(12000, 12, 1, 2);
  near(i[0], 794.23, 0.5);
  near(i[1], 0);
});

test('zero km and zero years give finite numbers, never NaN', () => {
  const r = compareCars({ years: 0, km: 0, apr: 0, gridGPerKwh: 0, gas: {}, ev: {} });
  for (const v of [r.gas.total, r.ev.total, r.gas.perKm, r.ev.perKm, r.cheaperBy, r.co2.gasKg, r.co2.evKg]) {
    assert.ok(Number.isFinite(v));
  }
  assert.equal(r.gas.perKm, 0);
  assert.equal(r.gas.total, 0);
});

test('CO2 for 18,000 km: 7.2 L/100km gives 1,296 L x 2.3 kg; 17 kWh/100km on a 30 g/kWh grid gives 91.8 kg', () => {
  const c = co2PerYear(18000, 7.2, 17, 30);
  near(c.gasKg, 2980.8);
  near(c.evKg, 91.8);
});
