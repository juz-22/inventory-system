import { apiRequest } from "./api/apiClient";

export async function getSales() {
  return apiRequest("/sales");
}

export async function getSale(id) {
  return apiRequest(`/sales/${id}`);
}

export async function createSale(saleData) {
  return apiRequest("/sales", {
    method: "POST",
    body: JSON.stringify(saleData),
  });
}

export async function updateSale(id, saleData) {
  return apiRequest(`/sales/${id}`, {
    method: "PUT",
    body: JSON.stringify(saleData),
  });
}

export async function deleteSale(id) {
  return apiRequest(`/sales/${id}`, {
    method: "DELETE",
  });
}

export async function getTodaySales() {
  return apiRequest("/sales/today");
}

export async function getSalesHistory() {
  return apiRequest("/sales/history");
}

export async function clearSalesHistory(password, year) {
  return apiRequest("/sales/history", {
    method: "DELETE",
    body: JSON.stringify({ password, year }),
  });
}

export async function authenticateAdmin(password) {
  return apiRequest("/sales/admin/authenticate", {
    method: "POST",
    body: JSON.stringify({ password }),
  });
}

export async function changeAdminPassword(currentPassword, newPassword) {
  return apiRequest("/sales/admin/password", {
    method: "POST",
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}
