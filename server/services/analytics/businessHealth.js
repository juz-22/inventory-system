export const LOW_STOCK_THRESHOLD = 10;

const INVENTORY_WEIGHT = 70;
const SALES_TREND_WEIGHT = 30;
const PERIOD_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

export function getBusinessHealthWindow(now = new Date()) {
  const currentStart = new Date(now.getTime() - PERIOD_DURATION_MS);
  const previousStart = new Date(currentStart.getTime() - PERIOD_DURATION_MS);

  return { currentStart, previousStart };
}

function sumRevenue(sales) {
  return sales.reduce(
    (total, sale) => total + Number(sale.totalAmount || 0),
    0
  );
}

function formatPercent(value) {
  return `${Math.round(Math.abs(value))}%`;
}

export function calculateBusinessHealth(products, sales, now = new Date()) {
  const { currentStart, previousStart } = getBusinessHealthWindow(now);
  const currentPeriodSales = sales.filter((sale) => {
    const createdAt = new Date(sale.createdAt);
    return createdAt >= currentStart && createdAt <= now;
  });
  const previousPeriodSales = sales.filter((sale) => {
    const createdAt = new Date(sale.createdAt);
    return createdAt >= previousStart && createdAt < currentStart;
  });

  const currentRevenue = sumRevenue(currentPeriodSales);
  const previousRevenue = sumRevenue(previousPeriodSales);
  const hasSalesBaseline = previousRevenue > 0;
  const salesTrendScore = hasSalesBaseline
    ? Math.max(0, Math.min(100, Math.round((currentRevenue / previousRevenue) * 100)))
    : null;
  const salesChangePercent = hasSalesBaseline
    ? ((currentRevenue - previousRevenue) / previousRevenue) * 100
    : null;

  const outOfStockProducts = products.filter(
    (product) => Number(product.stock) <= 0
  );
  const lowStockProducts = products.filter((product) => {
    const stock = Number(product.stock);
    return stock > 0 && stock <= LOW_STOCK_THRESHOLD;
  });
  const stockAlertProducts = [
    ...outOfStockProducts,
    ...lowStockProducts,
  ].sort((a, b) => Number(a.stock) - Number(b.stock));

  const inventoryScore =
    products.length === 0
      ? 100
      : Math.max(
          0,
          Math.round(
            100 -
              (outOfStockProducts.length / products.length) * 100 -
              (lowStockProducts.length / products.length) * 40
          )
        );
  const hasHealthData =
    products.length > 0 || currentRevenue > 0 || previousRevenue > 0;
  const businessHealth = !hasHealthData
    ? null
    : hasSalesBaseline
      ? Math.round(
          (inventoryScore * INVENTORY_WEIGHT +
            salesTrendScore * SALES_TREND_WEIGHT) /
            100
        )
      : inventoryScore;

  const inventorySummary =
    products.length === 0
      ? "No products yet. Add inventory to start tracking stock health."
      : outOfStockProducts.length > 0
        ? `${outOfStockProducts.length} product(s) are out of stock.`
        : lowStockProducts.length > 0
          ? `${lowStockProducts.length} product(s) have ${LOW_STOCK_THRESHOLD} or fewer units.`
          : "Inventory levels look healthy.";

  const salesSummary = hasSalesBaseline
    ? salesChangePercent <= -5
      ? `Revenue is down ${formatPercent(salesChangePercent)} compared with the previous 7 days.`
      : salesChangePercent >= 5
        ? `Revenue is up ${formatPercent(salesChangePercent)} compared with the previous 7 days.`
        : "Revenue is steady compared with the previous 7 days."
    : "A sales trend will be available after a previous 7-day period with revenue.";

  const coachInsights = [];

  if (products.length === 0) {
    coachInsights.push({
      id: "add-products",
      priority: "setup",
      title: "Add your first products",
      message: "Set up your inventory to track stock levels and get useful business insights.",
      actionLabel: "Add products",
      path: "/products",
    });
  } else if (outOfStockProducts.length > 0) {
    const productNames = outOfStockProducts
      .map((product) => product.name)
      .filter(Boolean)
      .slice(0, 3);
    coachInsights.push({
      id: "restock-out-of-stock",
      priority: "high",
      title: "Review out-of-stock products",
      message: `${outOfStockProducts.length} product(s) are at zero stock${
        productNames.length ? `, including ${productNames.join(", ")}` : ""
      }.`,
      actionLabel: "Review inventory",
      path: "/products?filter=out-of-stock",
    });
  }

  if (lowStockProducts.length > 0) {
    const productNames = lowStockProducts
      .map((product) => product.name)
      .filter(Boolean)
      .slice(0, 3);
    coachInsights.push({
      id: "restock-low-stock",
      priority: "medium",
      title: "Plan a restock",
      message: `${lowStockProducts.length} product(s) are at ${LOW_STOCK_THRESHOLD} units or fewer${
        productNames.length ? `, including ${productNames.join(", ")}` : ""
      }.`,
      actionLabel: "View low stock",
      path: "/products?filter=low-stock",
    });
  }

  if (hasSalesBaseline && salesChangePercent <= -5) {
    coachInsights.push({
      id: "review-sales-drop",
      priority: "medium",
      title: "Review the recent sales dip",
      message: `Revenue is down ${formatPercent(salesChangePercent)} from the previous 7 days. Review recent sales and inventory availability.`,
      actionLabel: "Review sales",
      path: "/sales-history",
    });
  } else if (hasSalesBaseline && salesChangePercent >= 5) {
    coachInsights.push({
      id: "sales-growth",
      priority: "positive",
      title: "Sales are trending up",
      message: `Revenue is up ${formatPercent(salesChangePercent)} from the previous 7 days. Check stock levels on your best sellers.`,
      actionLabel: "View products",
      path: "/products",
    });
  } else if (!hasSalesBaseline && currentRevenue > 0) {
    coachInsights.push({
      id: "build-sales-baseline",
      priority: "setup",
      title: "Build a sales baseline",
      message: "Sales are recorded for this week. A comparison will be available once there is revenue from a previous 7-day period.",
      actionLabel: "View sales",
      path: "/sales-history",
    });
  } else if (!hasSalesBaseline) {
    coachInsights.push({
      id: "record-first-sale",
      priority: "setup",
      title: "Record your first sales",
      message: "Once sales are recorded, the Coach can compare weekly revenue and highlight meaningful changes.",
      actionLabel: "Open sales",
      path: "/sales",
    });
  }

  if (coachInsights.length === 0) {
    coachInsights.push({
      id: "maintain-business",
      priority: "positive",
      title: "Keep up the good work",
      message: "Inventory is in good shape and recent revenue is holding steady. Continue reviewing stock and sales each week.",
      actionLabel: "View analytics",
      path: "/analytics",
    });
  }

  return {
    businessHealth,
    summary: `${inventorySummary} ${salesSummary}`,
    salesTrend: {
      currentRevenue,
      previousRevenue,
      changePercent: salesChangePercent,
      score: salesTrendScore,
      comparisonAvailable: hasSalesBaseline,
    },
    healthBreakdown: {
      inventoryAvailable: products.length > 0,
      inventoryScore,
      salesTrendScore,
      inventoryWeight: hasSalesBaseline ? INVENTORY_WEIGHT : 100,
      salesTrendWeight: hasSalesBaseline ? SALES_TREND_WEIGHT : 0,
      lowStockCount: lowStockProducts.length,
      outOfStockCount: outOfStockProducts.length,
    },
    lowStockProducts,
    outOfStockProducts,
    stockAlertProducts,
    coachInsights: coachInsights.slice(0, 3),
  };
}
