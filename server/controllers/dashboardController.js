import { getDashboardData as getDashboardService } from "../services/dashboardService.js";

export const getDashboardData = async (
  req,
  res
) => {
  try {
    const dashboardData =
      await getDashboardService(req.user.id);

    res.json(dashboardData);
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
};