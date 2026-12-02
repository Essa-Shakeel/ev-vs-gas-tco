# EV vs Gas Total Cost

Total cost of owning an electric vs gas car: fuel, maintenance, depreciation and break-even year.

**Live demo: [essa-shakeel.github.io/ev-vs-gas-tco/](https://essa-shakeel.github.io/ev-vs-gas-tco/)**

[![EV vs Gas Total Cost screenshot](assets/preview.png)](https://essa-shakeel.github.io/ev-vs-gas-tco/)

[![tests](https://github.com/Essa-Shakeel/ev-vs-gas-tco/actions/workflows/test.yml/badge.svg)](https://github.com/Essa-Shakeel/ev-vs-gas-tco/actions/workflows/test.yml) ![license: MIT](https://img.shields.io/badge/license-MIT-blue) ![dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen)

Tool #92 of **[Finance 100](https://github.com/Essa-Shakeel/finance-100)**: 100 free, open-source money tools by [Essa Shakeel](https://www.essashakeel.com). Category: Everyday Money.

## Features

- Compares a gas car and an EV driven the same kilometres each year
- Counts energy, maintenance, insurance, plates and depreciation year by year
- Optional financing: interest on the price after rebates, amortized monthly
- Finds the break-even year and cost per km for each car
- Shows yearly CO2 for both cars, with an editable grid intensity

## How it works

Each year's cost is `energy + maintenance + insurance + plates + depreciation + interest`. Energy is `km / 100 x use per 100 km x price`, with the price changing by its yearly rate. Depreciation is `value x rate`, where value starts at the price minus rebates and falls each year. The break-even year is the first year the EV's cumulative cost is at or below the gas car's.

The full method, assumptions and limits are on the page under **How it works**.

## Run it locally

No build step and no dependencies. It is plain HTML, CSS and JavaScript modules.

```bash
git clone https://github.com/Essa-Shakeel/ev-vs-gas-tco.git
cd ev-vs-gas-tco
npx serve .            # or: python -m http.server 8000
```

Then open the URL it prints. Browsers block JavaScript modules on `file://`, so you need a local server rather than double-clicking `index.html`.

## Tests

```bash
node --test "test/*.test.mjs"
```

All the math lives in `js/calc.js` as pure functions with unit tests in `test/`. `js/app.js` connects them to the page, and GitHub Actions runs the tests on every push.

```
index.html        page and inputs
js/calc.js        the finance math (pure, tested)
js/app.js         UI wiring
js/fin.js         shared finance helpers (PMT, NPV, IRR, ...)
js/ui.js          formatting, forms, CSV, local storage
js/chart.js       tiny canvas charts, no libraries
test/             node:test unit tests
```

## Privacy

Everything runs in your browser. No accounts, no tracking, no server: nothing you type leaves your device.

## Disclaimer

This is an educational tool, not financial, tax, legal or investment advice. Check the results against official sources or a qualified professional before you make decisions.

## Contributing

Issues and pull requests are welcome. Keep the zero-dependency approach and add a test for any change to `js/calc.js`.

## License

[MIT](LICENSE) © 2026 [Essa Shakeel](https://www.essashakeel.com)
