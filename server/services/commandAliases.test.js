import assert from "node:assert/strict";
import test from "node:test";
import { normalizeBusinessCommand } from "./commandAliases.js";

test("recognizes common natural-language business questions", () => {
  const cases = [
    ["How much did I earn today?", "today revenue"],
    ["Show my sales today", "today sales"],
    ["What needs restocking?", "low stock"],
    ["How is my business doing?", "business health"],
    ["How is my business performing?", "business analytics"],
    ["Show recent sales", "sales history"],
  ];

  for (const [command, expected] of cases) {
    assert.equal(normalizeBusinessCommand(command).normalizedCommand, expected);
  }
});
