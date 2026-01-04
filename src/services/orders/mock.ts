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
  id: number;
  title: string;
  description: string;
  deadline: number; // timestamp
  deadline_type: DeadlineType;
  status: OrderStatus;
  visibility: OrderVisibility;
  is_deleted: boolean;
  created_at: string; // yyyy-mm-dd
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// In-memory mock DB (module-scoped)
let MOCK_ORDERS: OrderDto[] = [
  {
    id: 1,
    title: "Website Redesign Project",
    description: "Complete redesign of corporate website with modern UI/UX",
    deadline: 1735689600000,
    deadline_type: "MONTH",
    status: "IN_PROGRESS",
    visibility: "PUBLIC",
    is_deleted: false,
    created_at: "2024-11-15",
  },
  {
    id: 2,
    title: "Mobile App Development",
    description: "iOS and Android mobile application for e-commerce platform",
    deadline: 1738368000000,
    deadline_type: "WEEK",
    status: "DRAFT",
    visibility: "PRIVATE",
    is_deleted: false,
    created_at: "2024-12-01",
  },
  {
    id: 3,
    title: "Brand Identity Design",
    description: "Logo, color scheme, and brand guidelines for startup company",
    deadline: 1733097600000,
    deadline_type: "DAY",
    status: "FINISHED",
    visibility: "PUBLIC",
    is_deleted: false,
    created_at: "2024-10-20",
  },
];

export async function listOrdersMock(): Promise<OrderDto[]> {
  await sleep(250);
  // return a copy to simulate real API behavior
  return MOCK_ORDERS.map((o) => ({ ...o }));
}

export type UpdateOrderMockInput = {
  id: number;
  patch: Partial<
    Pick<
      OrderDto,
      | "status"
      | "visibility"
      | "is_deleted"
      | "title"
      | "description"
      | "deadline"
      | "deadline_type"
    >
  >;
};

export async function updateOrderMock(
  input: UpdateOrderMockInput
): Promise<OrderDto> {
  await sleep(250);
  const idx = MOCK_ORDERS.findIndex((o) => o.id === input.id);
  if (idx === -1) {
    throw new Error("Order not found");
  }
  const next = { ...MOCK_ORDERS[idx], ...input.patch };
  MOCK_ORDERS = [
    ...MOCK_ORDERS.slice(0, idx),
    next,
    ...MOCK_ORDERS.slice(idx + 1),
  ];
  return { ...next };
}
