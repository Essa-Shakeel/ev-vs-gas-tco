// Pure math for EV vs Gas Total Cost. No DOM: unit-tested in Node.
import { clamp, pmt } from './fin.js';

export const MAX_YEARS = 50;
export const LOAN_YEARS = 5;
/** kg of CO2 per litre of gasoline burned. */
export const CO2_GAS_KG_PER_L = 2.3;

/** Cost of the fuel or electricity used for one year of driving. Year 1 uses today's price. */
export function energyCost(km, per100, price, changePct = 0, year = 1) {
  return (km / 100) * per100 * price * (1 + changePct / 100) ** (year - 1);
}

/** Interest paid in each of `years` years on a loan of `principal`, amortized monthly. */
export function interestByYear(principal, aprPct, termYears, years) {
  const n = Math.round(termYears * 12);
  const r = aprPct / 100 / 12;
  const pay = n > 0 && principal > 0 ? pmt(r, n, principal) : 0;
  let bal = Math.max(0, principal);
  const out = [];
  for (let y = 0; y < years; y++) {
    let interest = 0;
    for (let m = 0; m < 12 && y * 12 + m < n && bal > 0; m++) {
      const i = bal * r;
      interest += i;
      bal -= pay - i;
    }
    out.push(interest);
  }
  return out;
}

/**
 * Year-by-year cost of one car. Depreciation is the fall in resale value, so the sticker price
 * is not counted in full. Interest is added when the car is financed.
 * car: {price, rebate, per100, energyPrice, energyChange, maintenance, insurance, registration, depreciation}
 */
export function carCosts(car, km, years, aprPct) {
  const net = Math.max(0, car.price - car.rebate);
  const d = clamp(car.depreciation, 0, 100) / 100;
  const interest = interestByYear(net, aprPct, LOAN_YEARS, years);
  let value = net, cum = 0;
  const rows = [];
  for (let y = 1; y <= years; y++) {
    const dep = value * d;
    const energy = energyCost(km, car.per100, car.energyPrice, car.energyChange, y);
    const running = energy + car.maintenance + car.insurance + car.registration;
    const total = dep + interest[y - 1] + running;
    cum += total;
    rows.push({ year: y, energy, running, depreciation: dep, interest: interest[y - 1], total, cumulative: cum });
    value -= dep;
  }
  return { rows, resale: value, total: cum, perKm: km * years > 0 ? cum / (km * years) : 0 };
}

/** CO2 from one year of driving. Gas is burned per litre; EV charging uses the grid intensity in g/kWh. */
export function co2PerYear(km, gasPer100, evPer100, gridGPerKwh) {
  return {
    gasKg: (km / 100) * gasPer100 * CO2_GAS_KG_PER_L,
    evKg: (km / 100) * evPer100 * gridGPerKwh / 1000,
  };
}

/**
 * Compare a gas car and an EV driven the same km each year.
 * input: {years, km, apr, gridGPerKwh, gas: {...}, ev: {...}} (car fields as in carCosts)
 * Negative or blank numbers are treated as zero. Returns numbers only.
 */
export function compareCars(input) {
  const pos = (x) => Math.max(0, Number(x) || 0);
  const years = clamp(Math.round(pos(input.years)) || 1, 1, MAX_YEARS);
  const km = pos(input.km);
  const apr = pos(input.apr);
  const clean = (c) => ({
    price: pos(c.price), rebate: pos(c.rebate), per100: pos(c.per100), energyPrice: pos(c.energyPrice),
    energyChange: Number(c.energyChange) || 0, maintenance: pos(c.maintenance), insurance: pos(c.insurance),
    registration: pos(c.registration), depreciation: pos(c.depreciation),
  });
  const g = clean(input.gas), e = clean(input.ev);
  const gas = carCosts(g, km, years, apr);
  const ev = carCosts(e, km, years, apr);
  let breakEvenYear = null;
  for (let i = 0; i < years; i++) {
    if (ev.rows[i].cumulative <= gas.rows[i].cumulative) { breakEvenYear = i + 1; break; }
  }
  return {
    years, gas, ev,
    cheaperBy: gas.total - ev.total, // positive means the EV costs less over the period
    breakEvenYear, // first year the EV's cumulative cost is at or below the gas car's, or null
    co2: co2PerYear(km, g.per100, e.per100, pos(input.gridGPerKwh)),
  };
}
