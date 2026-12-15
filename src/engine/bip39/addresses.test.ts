import { test } from "node:test";
import assert from "node:assert/strict";
import { addresses } from "./addresses.ts";

test("first mainnet receive addresses match the BIP84 and BIP86 vectors", () => {
  const rows = addresses("abandon ".repeat(11) + "about");
  assert.deepEqual(
    rows.map((row) => row.address),
    [
      "1LqBGSKuX5yYUonjxT5qGfpUsXKYYWeabA",
      "37VucYSaXLCAsxYyAPfbSi9eh4iEcbShgf",
      "bc1qcr8te4kr609gcawutmrza0j4xv80jy8z306fyu",
      "bc1p5cyxnuxmeuwuvkwfem96lqzszd02n6xdcjrs20cac6yqjjwudpxqkedrcr",
    ],
  );
});
