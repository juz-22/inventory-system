import prisma from "../prisma/prismaClient.js";

import { normalizeBusinessCommand } from "./commandAliases.js";

import { getBusinessAnalytics } from "./analytics/businessAnalytics.js";

function getProductStockQuery(command) {
  const matches = [
    command.match(
      /^(?:what(?:'s| is) (?:the )?stock (?:of|for)|show stock for)\s+(.+?)[?.!]*$/
    ),
    command.match(
      /^how many (?:units? of )?(.+?)\s+(?:do i have|are left|left)[?.!]*$/
    ),
  ];

  return matches
    .find(Boolean)?.[1]
    ?.replace(/[?.!]+$/g, "")
    .trim();
}

// ======================================================
// Dispatcher
// ======================================================

export async function dispatchCommand(command, userId) {
  try {
    const { cmd, normalizedCommand } =
      normalizeBusinessCommand(command);

    // ==========================================
    // TODAY SALES
    // ==========================================

    if (normalizedCommand === "today sales") {
      const today = new Date();

      today.setHours(0, 0, 0, 0);

      const sales = await prisma.sale.findMany({
        where: {
          userId,
          createdAt: {
            gte: today,
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      });
      const revenue = sales.reduce(
        (total, sale) => total + Number(sale.totalAmount || 0),
        0
      );

      return {
        type: "todaySales",

        title: "Today's Sales",

        message: `You completed ${sales.length} sale(s) today.`,

        data: {
          sales: sales.length,
          revenue,
          averageSale: sales.length > 0 ? revenue / sales.length : 0,
          receipts: sales,
        },
      };
    }

    // ==========================================
    // TODAY REVENUE
    // ==========================================

    if (normalizedCommand === "today revenue") {
      const today = new Date();

      today.setHours(0, 0, 0, 0);

      const sales = await prisma.sale.findMany({
        where: {
          userId,
          createdAt: {
            gte: today,
          },
        },
      });

      const revenue = sales.reduce(
        (sum, sale) => sum + Number(sale.totalAmount || 0),
        0
      );

      return {
        type: "todayRevenue",

        title: "Today's Revenue",

        message: `Today's revenue is $${revenue.toFixed(
          2
        )}.`,

        data: {
          revenue,

          sales: sales.length,

          averageSale:
            sales.length > 0
              ? revenue / sales.length
              : 0,
        },
      };
    }

    // ==========================================
    // LOW STOCK
    // ==========================================

    if (normalizedCommand === "low stock") {
      const analytics = await getBusinessAnalytics(userId);
      const products = analytics.stockAlertProducts;

      return {
        type: "lowStock",

        title: "Low Stock Products",

        message: `${products.length} product(s) need restocking.`,

        data: {
          products,
        },
      };
    }

    // ==========================================
    // INVENTORY VALUE
    // ==========================================

    if (normalizedCommand === "inventory value") {
      const analytics = await getBusinessAnalytics(userId);

      return {
        type: "inventoryValue",

        title: "Inventory Value",

        message: `Current inventory value is $${analytics.inventoryValue.toFixed(
          2
        )}.`,

        data: {
          inventoryValue: analytics.inventoryValue,

          totalProducts: analytics.totalProducts,
        },
      };
    }

    // ==========================================
    // BUSINESS HEALTH
    // ==========================================

    if (normalizedCommand === "business health") {
      const analytics = await getBusinessAnalytics(userId);

      return {
        type: "businessHealth",

        title: "Business Health",

        message: analytics.summary,

        data: {
          score: analytics.businessHealth,

          revenue: analytics.revenue,

          sales: analytics.sales,

          inventoryValue: analytics.inventoryValue,

          averageSale: analytics.averageSale,

          totalProducts: analytics.totalProducts,

          lowStockProducts:
            analytics.lowStockProducts.length,

          activityCount:
            analytics.activityCount,

          summary: analytics.summary,
          salesTrend: analytics.salesTrend,
          healthBreakdown: analytics.healthBreakdown,
          coachInsights: analytics.coachInsights,
        },
      };
    }

    // ==========================================
    // BUSINESS ANALYTICS
    // ==========================================

    if (
      normalizedCommand === "business analytics" ||
      normalizedCommand === "analytics"
    ) {
      const analytics = await getBusinessAnalytics(userId);

      return {
        type: "analytics",

        title: "Business Analytics",

        message: analytics.summary,

        data: analytics,
      };
    }

    // ==========================================
    // PRODUCT SEARCH
    // ==========================================

    const productQuery = cmd.match(/^(?:product|item)\s+(.+)$/);
    if (productQuery) {
      const search = productQuery[1].replace(/[?.!]+$/g, "").trim();

      const product =
        await prisma.product.findFirst({
          where: {
            userId,
            name: {
              contains: search,
              mode: "insensitive",
            },
          },
        });

      if (!product) {
        return {
          type: "productNotFound",

          title: "Product Search",

          message: `No product named "${search}" was found.`,

          data: {},
        };
      }

      return {
        type: "product",

        title: product.name,

        message: `${product.name} currently has ${product.stock} unit(s) available.`,

        data: product,
      };
    }

    // ==========================================
    // SEARCH PRODUCTS
    // ==========================================

    const searchQuery = cmd.match(/^(?:search|find)(?:\s+for)?\s+(.+)$/);
    if (searchQuery) {
      const keyword = searchQuery[1].replace(/[?.!]+$/g, "").trim();

      const products =
        await prisma.product.findMany({
          where: {
            userId,
            OR: [
              {
                name: {
                  contains: keyword,
                  mode: "insensitive",
                },
              },
              {
                category: {
                  contains: keyword,
                  mode: "insensitive",
                },
              },
            ],
          },

          orderBy: {
            name: "asc",
          },

          take: 10,
        });

      return {
        type: "search",

        title: "Search Results",

        message:
          products.length > 0
            ? `Found ${products.length} matching product(s).`
            : "No matching products were found.",

        data: products,
      };
    }

    // ==========================================
    // PRODUCT COUNT
    // ==========================================

    if (
      normalizedCommand === "products" ||
      normalizedCommand === "inventory"
    ) {
      const products =
        await prisma.product.findMany({
          where: {
            userId,
          },
          orderBy: {
            name: "asc",
          },
        });

      return {
        type: "products",

        title: "Inventory",

        message: `You currently have ${products.length} product(s) in inventory.`,

        data: products,
      };
    }

    // ==========================================
    // NATURAL-LANGUAGE PRODUCT STOCK LOOKUP
    // ==========================================

    const stockQuery = getProductStockQuery(cmd);
    if (stockQuery) {
      const product = await prisma.product.findFirst({
        where: {
          userId,
          name: {
            contains: stockQuery,
            mode: "insensitive",
          },
        },
      });

      if (!product) {
        return {
          type: "productNotFound",
          title: "Product Search",
          message: `No product matching "${stockQuery}" was found.`,
          data: {},
        };
      }

      return {
        type: "product",
        title: product.name,
        message: `${product.name} currently has ${product.stock} unit(s) available.`,
        data: product,
      };
    }

    // ==========================================
    // RECENT SALES
    // ==========================================

    if (
      normalizedCommand === "sales history" ||
      normalizedCommand === "history"
    ) {
      const sales =
        await prisma.sale.findMany({
          where: {
            userId,
          },
          orderBy: {
            createdAt: "desc",
          },

          take: 20,
        });

      return {
        type: "salesHistory",

        title: "Sales History",

        message: `Showing your ${sales.length} most recent sale(s).`,

        data: sales,
      };
    }

    // ==========================================
    // HELP
    // ==========================================

    if (
      normalizedCommand === "help" ||
      normalizedCommand === "commands"
    ) {
      return {
        type: "help",

        title: "Available Commands",

        message:
          "Here are some commands you can ask me.",

        data: {
          commands: [
            "today sales",
            "today revenue",
            "how much did i earn today",
            "how many sales did i make today",
            "business analytics",
            "business health",
            "how is my business doing",
            "inventory value",
            "low stock",
            "what needs restocking",
            "products",
            "how many products do i have",
            "sales history",
            "product Coca Cola",
            "what's the stock of Coca Cola",
            "search water",
            "open analytics",
            "help",
          ],
        },
      };
    }

    // ==========================================
    // UNKNOWN COMMAND
    // ==========================================

    return {
      type: "unknown",

      title: "Unknown Command",

      message:
        "Sorry, I don't understand that command yet. Type 'help' to see available commands.",

      data: {},
    };
  }

  // ==========================================
  // GLOBAL ERROR HANDLER
  // ==========================================

  catch (error) {
    console.error(
      "Command Dispatcher Error:",
      error
    );

    return {
      type: "error",

      title: "Server Error",

      message:
        "Something went wrong while processing your request.",

      data: {
        error:
          process.env.NODE_ENV === "development"
            ? error.message
            : undefined,
      },
    };
  }
}