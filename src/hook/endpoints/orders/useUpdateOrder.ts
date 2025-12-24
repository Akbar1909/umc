import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ordersQueryKey,
} from "./useOrders";
import {
  updateOrder,
  type OrderDto,
  type UpdateOrderInput,
} from "@/services/orders";

type NormalizedError = { message: string };

const useUpdateOrder = () => {
  const queryClient = useQueryClient();

  return useMutation<OrderDto, NormalizedError, UpdateOrderInput>({
    mutationFn: updateOrder,
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: ordersQueryKey });

      const prev = queryClient.getQueryData<OrderDto[]>(ordersQueryKey);

      queryClient.setQueryData<OrderDto[]>(ordersQueryKey, (current) => {
        const list = current ?? [];
        return list.map((o) =>
          o.id === variables.id ? { ...o, ...variables.patch } : o
        );
      });

      return { prev };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(ordersQueryKey, ctx.prev);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ordersQueryKey });
    },
  });
};

export default useUpdateOrder;


