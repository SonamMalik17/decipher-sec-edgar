import { test } from "node:test";
import assert from "node:assert/strict";
import { formatLargeNumber, formatPercent } from "../format.ts";

test("formatLargeNumber abbreviates trillions", () => {
  assert.equal(formatLargeNumber(1_500_000_000_000), "$1.50T");
});

test("formatLargeNumber abbreviates billions", () => {
  assert.equal(formatLargeNumber(2_750_000_000), "$2.75B");
});

test("formatLargeNumber abbreviates millions", () => {
  assert.equal(formatLargeNumber(45_000_000), "$45.00M");
});

test("formatLargeNumber abbreviates thousands", () => {
  assert.equal(formatLargeNumber(7_500), "$7.50K");
});

test("formatLargeNumber drops the prefix for non-USD units", () => {
  assert.equal(formatLargeNumber(1_000_000_000, "shares"), "1.00B");
});

test("formatLargeNumber handles negatives", () => {
  assert.equal(formatLargeNumber(-2_000_000), "-$2.00M");
});

test("formatPercent prefixes positive values with +", () => {
  assert.equal(formatPercent(0.123), "+12.3%");
});

test("formatPercent does not add a sign to negatives", () => {
  assert.equal(formatPercent(-0.05), "-5.0%");
});
