import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const E = require("../lib.js");

test("percent composition gives the simplest formula", () => {
  const glucose = E.fromPercentages({ C: 40, H: 6.7, O: 53.3 });
  assert.deepEqual(glucose.counts, { C: 1, H: 2, O: 1 });
  assert.equal(E.formulaText(glucose.counts), "CH2O", "carbon first, then hydrogen, then the rest");
  assert.equal(E.formulaMass(glucose.counts), 30, "the empirical mass");
});

test("water and sodium chloride come out as they should", () => {
  assert.equal(E.formulaText(E.fromPercentages({ H: 11.1, O: 88.9 }).counts), "H2O");
  assert.equal(E.formulaText(E.fromPercentages({ Na: 39.3, Cl: 60.7 }).counts), "NaCl");
});

test("a ratio that needs multiplying up is found", () => {
  // 30.4 % N and 69.6 % O is NO2 only after dividing by the smallest and rounding
  assert.equal(E.formulaText(E.fromPercentages({ N: 30.4, O: 69.6 }).counts), "NO2");
  // an iron oxide with 70 % iron and 30 % oxygen
  const oxide = E.fromPercentages({ Fe: 70, O: 30 });
  assert.equal(E.formulaText(oxide.counts), "Fe2O3", "the iron oxide the course uses");
});

test("the same formula from masses instead of percentages", () => {
  const fromMass = E.fromMasses({ C: 12, H: 4, O: 16 });
  assert.deepEqual(fromMass.counts, { C: 1, H: 4, O: 1 });
  assert.equal(E.formulaText(fromMass.counts), "CH4O", "methanol");
});

test("the molecular formula is the empirical one times a whole number", () => {
  const empirical = E.fromPercentages({ C: 40, H: 6.7, O: 53.3 });
  const molecular = E.molecularFormula(empirical.counts, 180);
  assert.equal(molecular.multiplier, 6);
  assert.equal(molecular.text, "C6H12O6", "glucose");
  assert.equal(molecular.mass, 180);
  assert.throws(() => E.molecularFormula(empirical.counts, 100), /مش من مضاعفات/);
});

test("bad input is refused, not guessed", () => {
  assert.throws(() => E.fromPercentages({ C: 40, H: 6.7, O: 40 }), /مجموع النسب/);
  assert.throws(() => E.fromPercentages({ Xx: 50, O: 50 }), /مش في الجدول/);
  assert.throws(() => E.fromPercentages({ C: 100 }), /عنصرين على الأقل/);
  assert.throws(() => E.fromMasses({ C: 0, O: 16 }), /أكبر من صفر/);
  assert.throws(() => E.molecularFormula({ C: 1 }, 0), /أكبر من صفر/);
});