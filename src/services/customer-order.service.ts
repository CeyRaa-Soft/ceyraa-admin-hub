import apiClient from "@/lib/api-client";
import type { CustomerOrder } from "@/types/customer-order";

export type GetCustomerOrdersResponse = {
  orders: CustomerOrder[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
};

export const customerOrderService = {
  getAll: (params: {
    page?: number;
    limit?: number;
    categoryId?: string;
    designId?: string;
    color?: string;
    size?: string;
  }) => {
    const queryParams = new URLSearchParams();
    if (params.page) queryParams.append("page", params.page.toString());
    if (params.limit) queryParams.append("limit", params.limit.toString());
    if (params.categoryId) queryParams.append("categoryId", params.categoryId);
    if (params.designId) queryParams.append("designId", params.designId);
    if (params.color) queryParams.append("color", params.color);
    if (params.size) queryParams.append("size", params.size);

    return apiClient.get<GetCustomerOrdersResponse>(
      `/api/customer-orders?${queryParams.toString()}`
    );
  },

  create: (
    payload: Omit<CustomerOrder, "id" | "createdAt" | "totalAmount" | "status">
  ) => apiClient.post<CustomerOrder>("/api/customer-orders", payload),

  update: (
    id: string,
    payload: Partial<Omit<CustomerOrder, "id" | "createdAt" | "totalAmount">>
  ) => apiClient.put<CustomerOrder>(`/api/customer-orders/${id}`, payload),

  updateStatus: (id: string, status: CustomerOrder["status"]) =>
    apiClient.put<CustomerOrder>(`/api/customer-orders/${id}`, { status }),

  uploadTrackingImage: async (
    file: File,
    orderId?: string
  ): Promise<{ url: string; publicId: string }> => {
    const formData = new FormData();
    formData.append("file", file);

    const queryParams = new URLSearchParams();
    queryParams.append("folder", "tracking-stickers");
    if (orderId) queryParams.append("orderId", orderId);

    return apiClient.post<{ url: string; publicId: string }>(
      `/api/upload?${queryParams.toString()}`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
  },

  delete: (id: string) =>
    apiClient.delete<{ success: boolean }>(`/api/customer-orders/${id}`),
};
