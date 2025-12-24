import { useQuery } from "@tanstack/react-query";
import { listOrders, type OrderDto } from "@/services/orders";

export const ordersQueryKey = ["orders"];

const useOrders = () => {
  return useQuery<OrderDto[]>({
    queryKey: ordersQueryKey,
    queryFn: listOrders,
    staleTime: 1000 * 30,
  });
};

export default useOrders;


