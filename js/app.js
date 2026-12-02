// UI wiring for EV vs Gas Total Cost.
import { $, readForm, money, num, kpis, table, onInput, ready } from './ui.js';
import { lineChart } from './chart.js';
import { compareCars } from './calc.js';

function render() {
  const f = readForm($('#inputs'));
  const r = compareCars({
    years: f.years, km: f.km, apr: f.apr, gridGPerKwh: f.gridGPerKwh,
    gas: {
      price: f.gasPrice, rebate: f.gasRebate, per100: f.gasPer100, energyPrice: f.gasEnergyPrice,
      energyChange: f.gasEnergyChange, maintenance: f.gasMaint, insurance: f.gasIns, registration: f.gasReg, depreciation: f.gasDep,
    },
    ev: {
      price: f.evPrice, rebate: f.evRebate, per100: f.evPer100, energyPrice: f.evEnergyPrice,
      energyChange: f.evEnergyChange, maintenance: f.evMaint, insurance: f.evIns, registration: f.evReg, depreciation: f.evDep,
    },
  });

  const evAhead = r.cheaperBy >= 0;
  kpis($('#kpis'), [
    { label: `Gas car, ${r.years} years`, value: money(r.gas.total, 0) },
    { label: `Electric car, ${r.years} years`, value: money(r.ev.total, 0) },
    { label: evAhead ? 'EV saves over the period' : 'EV costs more over the period', value: money(Math.abs(r.cheaperBy), 0), tone: evAhead ? 'good' : 'bad' },
    { label: 'Break-even year', value: r.breakEvenYear ? `Year ${r.breakEvenYear}` : `Not in ${r.years} years`, tone: 'main' },
    { label: 'Cost per km, gas', value: money(r.gas.perKm, 3) },
    { label: 'Cost per km, EV', value: money(r.ev.perKm, 3) },
    { label: 'CO2 a year, gas', value: `${num(r.co2.gasKg)} kg` },
    { label: 'CO2 a year, EV', value: `${num(r.co2.evKg)} kg` },
  ]);

  $('#verdict').textContent = evAhead
    ? `Over ${r.years} years the EV costs ${money(r.cheaperBy, 0)} less than the gas car.` +
      (r.breakEvenYear ? ` Its cumulative cost falls below the gas car's in year ${r.breakEvenYear}.` : '')
    : `Over ${r.years} years the gas car costs ${money(-r.cheaperBy, 0)} less. The EV does not catch up in this period.`;

  table($('#table'), ['Year', 'Gas car, cumulative', 'EV, cumulative', 'Year total gas', 'Year total EV'],
    r.gas.rows.map((g, i) => {
      const e = r.ev.rows[i];
      return [String(g.year), money(g.cumulative, 0), money(e.cumulative, 0), money(g.total, 0), money(e.total, 0)];
    }),
    { num: [1, 2, 3, 4], highlight: r.breakEvenYear ? [r.breakEvenYear - 1] : [] });

  lineChart($('#chart'), {
    labels: r.gas.rows.map((x) => String(x.year)),
    series: [
      { name: 'Gas car', data: r.gas.rows.map((x) => x.cumulative), color: '#64748b' },
      { name: 'Electric car', data: r.ev.rows.map((x) => x.cumulative), color: '#10b981' },
    ],
    y: (v) => money(v, 0),
  });
}

onInput($('#inputs'), render);
render();
ready();
