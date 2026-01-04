/**
 * Orders API facade.
 *
 * Replace the implementations in this file with real HTTP calls when backend is ready.
 * The rest of the app (hooks/pages) should not need changes.
 */

export {
  listOrdersMock as listOrders,
  updateOrderMock as updateOrder,
} from "./mock";

export type {
  OrderDto,
  OrderStatus,
  OrderVisibility,
  DeadlineType,
  UpdateOrderMockInput as UpdateOrderInput,
} from "./mock";










