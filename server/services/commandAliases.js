const commandAliases = {
  // ----------------------------
  // Today's Revenue
  // ----------------------------

  "today revenue": [
    "today revenue",
    "revenue today",
    "today income",
    "income today",
    "money today",
    "earnings today",
    "how much did i make today",
    "how much money did i make",
    "what was my revenue today",
    "how much did i earn today",
    "what did i earn today",
    "today earnings",
    "today's revenue",
    "today's income",
    "show revenue",
    "show today's revenue",
  ],

  // ----------------------------
  // Today's Sales
  // ----------------------------

  "today sales": [
    "today sales",
    "sales today",
    "how many sales today",
    "how many sales did i make today",
    "show my sales today",
    "did i make any sales today",
    "show sales today",
    "today's sales",
    "sales made today",
    "number of sales today",
  ],

  // ----------------------------
  // Low Stock
  // ----------------------------

  "low stock": [
    "low stock",
    "low inventory",
    "restock",
    "products running low",
    "what needs restocking",
    "which products need restocking",
    "what products are low on stock",
    "what is out of stock",
    "what's out of stock",
    "show low stock",
    "low quantity",
  ],

  // ----------------------------
  // Business Health
  // ----------------------------

  "business health": [
    "business health",
    "health",
    "business status",
    "how is my business doing",
    "is my business healthy",
    "business score",
    "overall business",
    "show business health",
  ],

  // ----------------------------
  // Sales History
  // ----------------------------

  "sales history": [
    "sales history",
    "recent sales",
    "show recent sales",
    "my sales history",
    "show my sales",
  ],

  // ----------------------------
  // Business Analytics
  // ----------------------------

  "business analytics": [
    "business analytics",
    "analytics",
    "weekly performance",
    "business performance",
    "how is my business performing",
  ],

  // ----------------------------
  // Inventory Value
  // ----------------------------

  "inventory value": [
    "inventory value",
    "stock value",
    "inventory worth",
    "how much is my inventory worth",
    "warehouse value",
    "what is the value of my stock",
    "how much stock do i have in dollars",
    "total inventory",
  ],

  // ----------------------------
  // Products
  // ----------------------------

  products: [
    "how many products do i have",
    "show my products",
    "list my products",
    "show my inventory",
    "list inventory",
    "product count",
  ],

  help: [
    "help",
    "commands",
    "what can you do",
    "show commands",
  ],
};

export function normalizeBusinessCommand(command) {
  const cmd = command.toLowerCase().trim().replace(/\s+/g, " ");
  let normalizedCommand = cmd;

  for (const [officialCommand, aliases] of Object.entries(commandAliases)) {
    if (aliases.some((alias) => cmd.includes(alias.toLowerCase()))) {
      normalizedCommand = officialCommand;
      break;
    }
  }

  return { cmd, normalizedCommand };
}

export default commandAliases;