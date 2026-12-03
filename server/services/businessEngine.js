import { getDashboardData } from "./dashboardService.js";

class BusinessEngine {
  // ----------------------------
  // Dashboard
  // ----------------------------

  async getDashboard(userId) {
    return await getDashboardData(userId);
  }

  // ----------------------------
  // Business Health
  // ----------------------------

  async getBusinessHealth(userId) {
    const dashboard =
      await getDashboardData(userId);

    return {
      score: dashboard.businessHealth,
      revenue: dashboard.todayRevenue,
      sales: dashboard.todaySales,
      lowStock: dashboard.lowStock,
      inventoryValue:
        dashboard.inventoryValue,
    };
  }

  // ----------------------------
  // Inventory Summary
  // ----------------------------

  async getInventorySummary(userId) {
    const dashboard =
      await getDashboardData(userId);

    return {
      totalProducts:
        dashboard.totalProducts,

      lowStock:
        dashboard.lowStock,

      inventoryValue:
        dashboard.inventoryValue,
    };
  }

  // ----------------------------
  // Sales Summary
  // ----------------------------

  async getSalesSummary(userId) {
    const dashboard =
      await getDashboardData(userId);

    return {
      todaySales:
        dashboard.todaySales,

      todayRevenue:
        dashboard.todayRevenue,
    };
  }
}

export default new BusinessEngine();