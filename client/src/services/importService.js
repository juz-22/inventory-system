import { apiRequest } from "./api/apiClient";

export const importProducts = async (
  file
) => {
  const formData = new FormData();

  formData.append(
    "file",
    file
  );

  return apiRequest("/import/products", {
    method: "POST",
    body: formData,
  });
};