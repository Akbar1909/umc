import request from "@/services/request";
import { useQuery } from "@tanstack/react-query";
import type { AttachmentDto } from "@/services/attachments/api";

export type ApiResult = {
  code: number;
  // backend returns "massage" (typo) in some endpoints
  massage?: string;
  message?: string;
};

export type Pageable<T> = {
  totalElements: number;
  totalPages: number;
  size: number;
  content: T[];
  number: number; // backend page index (usually 0-based)
  numberOfElements?: number;
  first?: boolean;
  last?: boolean;
  empty?: boolean;
};

export type BloggerRole = {
  id: number;
  name: string;
  code: string;
  deleted: boolean;
};

export type BloggerUser = {
  id: number;
  username: string;
  email: string;
  mainPhoneNumber: string;
  avatar?: AttachmentDto | null;
  roles?: BloggerRole[];
};

export type BloggerCategory = {
  id: number;
  name: string;
  description?: string;
  type?: string;
};

export type Blogger = {
  user: BloggerUser;
  name: string;
  instagram_url?: string;
  category?: BloggerCategory | null;
  followers_count?: number;
  average_reach?: number;
  placement_price?: number;
  audience_geo?: string;
  about_channel?: string;
  about_self?: string;
};

export type GetBloggersResponse = {
  result: ApiResult;
  data: Pageable<Blogger>;
};

const DEFAULT_URL = "/api/bloggers/get/all";

export default function useGetBloggers(input: {
  page: number; // 1-based UI page
  size: number;
  url?: string;
  enabled?: boolean;
}) {
  const { page, size, url = DEFAULT_URL, enabled = true } = input;

  return useQuery({
    queryKey: [url, page, size],
    enabled: enabled && Number.isFinite(page) && Number.isFinite(size),
    queryFn: async () => {
      // Most pageable backends use 0-based page index
      const backendPage = Math.max(0, (page || 1) - 1);
      const res = await request.get<GetBloggersResponse>(url, {
        params: { page: backendPage, size },
      });
      return res.data;
    },
    select: (payload) => payload?.data,
  });
}


