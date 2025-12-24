import request from "@/services/request";
import { useQuery } from "@tanstack/react-query";
import type { ApiResult, OrderDto } from "./useGetOrders";

export type GetOrderResponse = {
  result: ApiResult;
  data: OrderDto;
};

export default function useGetOrder(input: {
  id?: number | string | null;
  enabled?: boolean;
  urlPrefix?: string;
}) {
  const rawId = input.id;
  const idNum =
    typeof rawId === "number"
      ? rawId
      : typeof rawId === "string"
      ? Number(rawId)
      : NaN;
  const enabled =
    (input.enabled ?? true) && Number.isFinite(idNum) && idNum > 0;
  const urlPrefix = input.urlPrefix ?? "/api/orders/get";

  return useQuery({
    queryKey: [urlPrefix, idNum],
    enabled,
    queryFn: async () => {
      const res = await request.get<GetOrderResponse>(`${urlPrefix}/${idNum}`);
      return res.data;
    },
    select: (payload) => payload?.data,
  });
}
