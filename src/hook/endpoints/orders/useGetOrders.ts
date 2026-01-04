import request from "@/services/request";
import { useQuery } from "@tanstack/react-query";

export type ApiResult = {
  code: number;
  massage?: string;
  message?: string;
};

export type Pageable<T> = {
  totalElements: number;
  totalPages: number;
  size: number;
  content: T[];
  number: number;
  numberOfElements?: number;
  first?: boolean;
  last?: boolean;
  empty?: boolean;
};

export type OrderStatus =
  | "DRAFT"
  | "POSTED"
  | "AGREED"
  | "IN_PROGRESS"
  | "FINISHED"
  | "COMPLETED"
  | "CANCELLED";
export type OrderVisibility = "PUBLIC" | "PRIVATE";
export type DeadlineType = "DAY" | "WEEK" | "MONTH" | "YEAR";

export type OrderDto = {
  id?: number;
  title: string;
  description: string;
  deadline: number;
  deadline_type: DeadlineType;
  status: OrderStatus;
  visibility: OrderVisibility;
  is_deleted: boolean;
};

export type GetOrdersResponse = {
  result: ApiResult;
  data: Pageable<OrderDto>;
};

const DEFAULT_URL = "/api/orders/get/all";

export default function useGetOrders(input: {
  page: number; // 1-based UI
  size: number;
  url?: string;
  enabled?: boolean;
}) {
  const { page, size, url = DEFAULT_URL, enabled = true } = input;

  return useQuery({
    queryKey: [url, page, size],
    enabled: enabled && Number.isFinite(page) && Number.isFinite(size),
    queryFn: async () => {
      const backendPage = Math.max(0, (page || 1) - 1);
      const res = await request.get<GetOrdersResponse>(url, {
        params: { page: backendPage, size },
      });
      return res.data;
    },
    select: (payload) => payload?.data,
  });
}
