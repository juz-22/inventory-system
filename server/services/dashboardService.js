import prisma from "../prisma/prismaClient.js";
import {
  calculateBusinessHealth,
  getBusinessHealthWindow,
} from "./analytics/businessHealth.js";

export async function getDashboardData(userId) {
  const now = new Date();
  const { previousStart } = getBusinessHealthWindow(now);
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);

  const [inventory, recentSales, recentActivity] = await Promise.all([
    prisma.product.findMany({
      where: { userId },
    }),
    prisma.sale.findMany({
      where: {
        userId,
        createdAt: { gte: previousStart },
      },
    }),
    prisma.activityLog.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  const salesToday = recentSales.filter(
    (sale) => new Date(sale.createdAt) >= startOfToday
  );
  const health = calculateBusinessHealth(inventory, recentSales, now);

  return {
    totalProducts: inventory.length,
    lowStock: health.lowStockProducts.length,
    lowStockProducts: health.lowStockProducts,
    outOfStock: health.outOfStockProducts.length,
    outOfStockProducts: health.outOfStockProducts,
    todaySales: salesToday.length,
    todayRevenue: salesToday.reduce(
      (total, sale) => total + Number(sale.totalAmount || 0),
      0
    ),
    inventoryValue: inventory.reduce(
      (total, product) =>
        total + Number(product.price || 0) * Number(product.stock || 0),
      0
    ),
    businessHealth: health.businessHealth,
    businessHealthSummary: health.summary,
    summary: health.summary,
    healthBreakdown: health.healthBreakdown,
    salesTrend: health.salesTrend,
    coachInsights: health.coachInsights,
    recentActivity,
  };
}
