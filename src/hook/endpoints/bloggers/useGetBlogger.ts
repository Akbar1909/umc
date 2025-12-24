import request from "@/services/request";
import { useQuery } from "@tanstack/react-query";
import type { Blogger } from "./useGetBloggers";

export type GetBloggerResponse = {
  result: { code: number; massage?: string; message?: string };
  data: Blogger;
};

export default function useGetBlogger(input: {
  id?: number | string | null;
  enabled?: boolean;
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

  return useQuery({
    queryKey: ["/api/bloggers/get/:id", idNum],
    enabled,
    queryFn: async () => {
      const res = await request.get<GetBloggerResponse>(
        `/api/bloggers/get/${idNum}`
      );
      return res.data;
    },
    select: (payload) => payload?.data,
  });
}
