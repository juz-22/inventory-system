import prisma from "../../prisma/prismaClient.js";
import { calculateBusinessHealth } from "./businessHealth.js";

export async function getBusinessAnalytics(userId) {
  const [products, sales, activity] = await Promise.all([
    prisma.product.findMany({ where: { userId } }),
    prisma.sale.findMany({ where: { userId } }),
    prisma.activityLog.findMany({ where: { userId } }),
  ]);

  const totalRevenue = sales.reduce(
    (sum, sale) => sum + Number(sale.totalAmount || 0),
    0
  );

  const totalSales = sales.length;

  const totalProducts = products.length;

  const inventoryValue = products.reduce(
    (sum, product) =>
      sum + Number(product.price || 0) * Number(product.stock || 0),
    0
  );

  const health = calculateBusinessHealth(products, sales);

  const averageSale =
    totalSales > 0
      ? totalRevenue / totalSales
      : 0;

  const activityCount = activity.length;

  //----------------------------------------------------
  // Return Analytics
  //----------------------------------------------------

  return {

    revenue: totalRevenue,

    sales: totalSales,

    inventoryValue,

    averageSale,

    totalProducts,

    activityCount,

    lowStockProducts: health.lowStockProducts,

    outOfStockProducts: health.outOfStockProducts,

    stockAlertProducts: health.stockAlertProducts,

    businessHealth: health.businessHealth,

    summary: health.summary,

    salesTrend: health.salesTrend,

    healthBreakdown: health.healthBreakdown,

    coachInsights: health.coachInsights,

    generatedAt: new Date(),

  };
}