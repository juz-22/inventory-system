import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateBusinessHealth,
  getBusinessHealthWindow,
} from "./businessHealth.js";
import { buildResponse } from "../ai/responseBuilder.js";

const now = new Date("2026-12-06T12:00:00.000Z");
const { currentStart, previousStart } = getBusinessHealthWindow(now);

function salesFor(currentRevenue, previousRevenue) {
  return [
    { createdAt: new Date(currentStart.getTime() + 60 * 60 * 1000), totalAmount: currentRevenue },
    { createdAt: new Date(previousStart.getTime() + 60 * 60 * 1000), totalAmount: previousRevenue },
  ];
}

test("scores inventory and improving weekly revenue at 100", () => {
  const result = calculateBusinessHealth(
    [{ id: "p1", name: "Rice", stock: 20 }],
    salesFor(150, 100),
    now
  );

  assert.equal(result.businessHealth, 100);
  assert.equal(result.healthBreakdown.inventoryWeight, 70);
  assert.equal(result.healthBreakdown.salesTrendScore, 100);
  assert.equal(result.salesTrend.changePercent, 50);
});

test("compares two equal rolling seven-day periods", () => {
  const { currentStart, previousStart } = getBusinessHealthWindow(now);
  const sevenDays = 7 * 24 * 60 * 60 * 1000;

  assert.equal(now.getTime() - currentStart.getTime(), sevenDays);
  assert.equal(currentStart.getTime() - previousStart.getTime(), sevenDays);
});

test("allows critical scores when stock and sales trend are both poor", () => {
  const result = calculateBusinessHealth(
    [{ id: "p1", name: "Rice", stock: 0 }],
    salesFor(0, 100),
    now
  );

  assert.equal(result.businessHealth, 0);
  assert.equal(result.healthBreakdown.outOfStockCount, 1);
  const outOfStockInsight = result.coachInsights.find(
    (insight) => insight.id === "restock-out-of-stock"
  );
  assert.equal(outOfStockInsight.path, "/products?filter=out-of-stock");
  assert.ok(result.coachInsights.some((insight) => insight.id === "review-sales-drop"));
});

test("uses inventory alone until previous-period revenue is available", () => {
  const result = calculateBusinessHealth(
    [{ id: "p1", name: "Rice", stock: 10 }],
    salesFor(100, 0),
    now
  );

  assert.equal(result.businessHealth, 60);
  assert.equal(result.lowStockProducts.length, 1);
  assert.equal(result.outOfStockProducts.length, 0);
  assert.equal(result.salesTrend.comparisonAvailable, false);
  assert.equal(result.healthBreakdown.salesTrendWeight, 0);
  assert.ok(result.coachInsights.some((insight) => insight.id === "restock-low-stock"));
});

test("guides a new account to set up inventory and record sales", () => {
  const result = calculateBusinessHealth([], [], now);

  assert.equal(result.businessHealth, null);
  assert.deepEqual(
    result.coachInsights.map((insight) => insight.id),
    ["add-products", "record-first-sale"]
  );
});

test("does not describe an unscored account as having perfect health", () => {
  const response = buildResponse("businessHealth", { score: null });

  assert.match(response.message, /not enough data/i);
  assert.doesNotMatch(response.message, /100%/);
});
