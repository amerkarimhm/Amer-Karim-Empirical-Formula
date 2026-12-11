# Amer Karim - Empirical and Molecular Formula

The formula chapter of the Thanawiya chemistry course as a working page: percent composition to the
simplest formula, the same from the masses of each element, and the molecular formula from the empirical
one and a molar mass.

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the tests
cannot drift apart.

## What it does

- **Percent composition**: the moles of each element in 100 g, divided by the smallest, then multiplied up
  until whole numbers appear (so 70 % iron with 30 % oxygen gives Fe2O3, not Fe1.5O).
- **Masses instead of percentages**, the same route.
- **The formula written the way chemists write it**: a metal first, then carbon, then hydrogen, then the
  rest alphabetically, so sodium chloride comes out as NaCl and not ClNa.
- **The molecular formula** as the empirical one times the whole number that reaches the molar mass, with
  a refusal when the molar mass is not a multiple of the empirical mass.
- Refusals: percentages that do not add to 100, an element that is not in the table, fewer than two
  elements, a zero mass and a molar mass that does not fit all raise a clear message.

## Run the tests

```bash
npm test
```

Node 18, 20 and 22 are tested in CI (`.github/workflows/ci.yml`), which also checks that the page still
loads `lib.js`.

## Files

- `lib.js` - the atomic masses, the ratios and the formula writing, no DOM.
- `index.html` - the page, Arabic, right to left, calling `lib.js`.
- `test/empirical.test.mjs` - the suite.

## License

MIT, Amer Karim.