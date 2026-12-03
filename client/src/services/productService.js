import { apiRequest } from "./api/apiClient";

// ----------------------------------
// Get Products
// ----------------------------------

export const getProducts = async () => {
  return apiRequest("/products");
};

// ----------------------------------
// Create Product
// ----------------------------------

export const createProduct = async (
  product
) => {

  return apiRequest("/products", {
    method: "POST",
    body: JSON.stringify(product),
  });
};

// ----------------------------------
// Update Product
// ----------------------------------

export const updateProduct = async (
  id,
  product
) => {

  return apiRequest(`/products/${id}`, {
    method: "PUT",
    body: JSON.stringify(product),
  });
};

// ----------------------------------
// Manual Stock Adjustment
// ----------------------------------

export const updateProductStock =
  async (
    id,
    stock
  ) => {

    return apiRequest(`/products/${id}/stock`, {
      method: "PUT",
      body: JSON.stringify({
        stock: typeof stock === "object" ? stock.stock : stock,
      }),
    });

  };

// ----------------------------------
// Receive Supplier Stock
// ----------------------------------

export const receiveStock =
  async (
    id,
    quantity
  ) => {

    return apiRequest(`/products/${id}/receive`, {
      method: "PUT",
      body: JSON.stringify({ quantity }),
    });

  };

// ----------------------------------
// Delete Product
// ----------------------------------

export const deleteProduct =
  async (id) => {

    return apiRequest(`/products/${id}`, {
      method: "DELETE",
    });

  };