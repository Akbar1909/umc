"use client";
import Footer from "@/components/footer/Footer";
import HeaderTraditional from "@/components/header/HeaderTraditional";
import BreadcrumbBanner from "@/components/breadcumb/BreadcrumbBanner";
import Pagination from "@/components/Pagination/Pagination";
import Empty from "@/components/Empty/Empty";
import useGetBloggers from "@/hook/endpoints/bloggers/useGetBloggers";
import { formatWithSpaces } from "@/utils/common";
import { Loader2, RefreshCcw, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";

function resolveAttachmentUrl(objectName?: string | null) {
  if (!objectName) return null;
  const isUrl =
    objectName.startsWith("http://") ||
    objectName.startsWith("https://") ||
    objectName.startsWith("/");
  if (!isUrl) return null;
  const base = process.env.NEXT_PUBLIC_SERVER_URL;
  if (objectName.startsWith("/") && base) return `${base}${objectName}`;
  return objectName;
}

const MOCK_BLOGGERS = [
  {
    user: {
      id: 1,
      username: "creator.anna",
      email: "anna@example.com",
      mainPhoneNumber: "",
      avatar: null,
      roles: [{ id: 1, name: "Blogger", code: "BLOGGER", deleted: false }],
    },
    name: "Anna Creative",
    instagram_url: "https://instagram.com/",
    category: {
      id: 1,
      name: "Lifestyle",
      description: "",
      type: "SPECIALISATIONS",
    },
    followers_count: 128000,
    average_reach: 56000,
    placement_price: 250,
    audience_geo: "US / EU",
    about_channel: "",
    about_self: "",
  },
  {
    user: {
      id: 2,
      username: "tech.mike",
      email: "mike@example.com",
      mainPhoneNumber: "",
      avatar: null,
      roles: [{ id: 2, name: "Blogger", code: "BLOGGER", deleted: false }],
    },
    name: "Mike Tech",
    instagram_url: "https://instagram.com/",
    category: {
      id: 2,
      name: "Technology",
      description: "",
      type: "SPECIALISATIONS",
    },
    followers_count: 78000,
    average_reach: 34000,
    placement_price: 180,
    audience_geo: "Global",
    about_channel: "",
    about_self: "",
  },
  {
    user: {
      id: 3,
      username: "food.sara",
      email: "sara@example.com",
      mainPhoneNumber: "",
      avatar: null,
      roles: [{ id: 3, name: "Blogger", code: "BLOGGER", deleted: false }],
    },
    name: "Sara Food",
    instagram_url: "https://instagram.com/",
    category: { id: 3, name: "Food", description: "", type: "SPECIALISATIONS" },
    followers_count: 45000,
    average_reach: 19000,
    placement_price: 120,
    audience_geo: "UZ / RU",
    about_channel: "",
    about_self: "",
  },
] as const;

function BloggerCardSkeleton({ i }: { i: number }) {
  return (
    <div key={`sk-${i}`} className="col-sm-6 col-xl-4">
      <div className="freelancer-style1 text-center bdr1 bdrs16 p20 h-100 animate-pulse">
        <div className="thumb w90 mb20 mx-auto position-relative rounded-circle">
          <div
            className="rounded-circle mx-auto"
            style={{ width: 90, height: 90, background: "#e5e7eb" }}
          />
        </div>

        <div className="details">
          <div
            className="rounded mx-auto mb10"
            style={{ width: "70%", height: 14, background: "#e5e7eb" }}
          />
          <div
            className="rounded mx-auto mb10"
            style={{ width: "45%", height: 12, background: "#e5e7eb" }}
          />
          <div
            className="rounded mx-auto"
            style={{ width: "55%", height: 12, background: "#e5e7eb" }}
          />

          <hr className="opacity-100 mt20 mb15" />

          <div className="fl-meta d-flex align-items-center justify-content-between">
            {Array.from({ length: 3 }).map((_, j) => (
              <div key={`m-${i}-${j}`} className="meta fw500 text-start">
                <div
                  className="rounded mb5"
                  style={{ width: 70, height: 10, background: "#e5e7eb" }}
                />
                <div
                  className="rounded"
                  style={{ width: 52, height: 12, background: "#e5e7eb" }}
                />
              </div>
            ))}
          </div>

          <div className="d-grid mt15">
            <div
              className="rounded"
              style={{ height: 44, background: "#e5e7eb" }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

type SortKey =
  | "followers_desc"
  | "reach_desc"
  | "price_asc"
  | "price_desc"
  | "name_asc";

export default function BloggersPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const params = useParams();
  const locale = typeof params?.locale === "string" ? params.locale : "";

  const page = useMemo(() => {
    const raw = Number(searchParams.get("page") ?? 1);
    return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 1;
  }, [searchParams]);

  const size = useMemo(() => {
    const raw = Number(searchParams.get("size") ?? 12);
    return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 12;
  }, [searchParams]);

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetBloggers({ page, size });

  const apiBloggers = data?.content ?? [];
  const isEmptyFromApi = !isLoading && !isError && apiBloggers.length === 0;
  const isUsingMock = isEmptyFromApi;

  const bloggers = isUsingMock ? [...MOCK_BLOGGERS] : apiBloggers;
  const totalPages = isUsingMock ? 1 : data?.totalPages ?? 0;

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const b of bloggers as any[]) {
      const name = b?.category?.name;
      if (typeof name === "string" && name.trim()) set.add(name.trim());
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [bloggers]);

  const [filters, setFilters] = useState<{
    q: string;
    category: string;
    minFollowers: string;
    maxPrice: string;
    sort: SortKey;
  }>({
    q: "",
    category: "",
    minFollowers: "",
    maxPrice: "",
    sort: "followers_desc",
  });

  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    const category = filters.category.trim().toLowerCase();
    const minFollowers = Number(filters.minFollowers);
    const maxPrice = Number(filters.maxPrice);

    let next = [...(bloggers as any[])];

    if (q) {
      next = next.filter((b) => {
        const name = String(b?.name ?? "").toLowerCase();
        const username = String(b?.user?.username ?? "").toLowerCase();
        return name.includes(q) || username.includes(q);
      });
    }

    if (category) {
      next = next.filter(
        (b) => String(b?.category?.name ?? "").toLowerCase() === category
      );
    }

    if (Number.isFinite(minFollowers) && minFollowers > 0) {
      next = next.filter(
        (b) => Number(b?.followers_count ?? 0) >= minFollowers
      );
    }

    if (Number.isFinite(maxPrice) && maxPrice > 0) {
      next = next.filter((b) => Number(b?.placement_price ?? 0) <= maxPrice);
    }

    switch (filters.sort) {
      case "followers_desc":
        next.sort(
          (a, b) =>
            Number(b?.followers_count ?? 0) - Number(a?.followers_count ?? 0)
        );
        break;
      case "reach_desc":
        next.sort(
          (a, b) =>
            Number(b?.average_reach ?? 0) - Number(a?.average_reach ?? 0)
        );
        break;
      case "price_asc":
        next.sort(
          (a, b) =>
            Number(a?.placement_price ?? 0) - Number(b?.placement_price ?? 0)
        );
        break;
      case "price_desc":
        next.sort(
          (a, b) =>
            Number(b?.placement_price ?? 0) - Number(a?.placement_price ?? 0)
        );
        break;
      case "name_asc":
        next.sort((a, b) =>
          String(a?.name ?? a?.user?.username ?? "").localeCompare(
            String(b?.name ?? b?.user?.username ?? "")
          )
        );
        break;
    }

    return next;
  }, [bloggers, filters]);

  const onPageChange = (nextPage: number) => {
    if (isUsingMock) return;
    const next = Math.max(1, Math.min(totalPages || 1, nextPage));
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(next));
    params.set("size", String(size));
    router.push(`${pathname}?${params.toString()}`);
  };

  const clearFilters = () =>
    setFilters({
      q: "",
      category: "",
      minFollowers: "",
      maxPrice: "",
      sort: "followers_desc",
    });

  const FiltersContent = () => (
    <>
      <div className="mt20">
        <label className="form-label mb10">Search</label>
        <input
          className="form-control"
          placeholder="Name or username"
          value={filters.q}
          onChange={(e) => setFilters((p) => ({ ...p, q: e.target.value }))}
        />
      </div>

      <div className="mt20">
        <label className="form-label mb10">Category</label>
        <select
          className="form-select"
          value={filters.category}
          onChange={(e) =>
            setFilters((p) => ({ ...p, category: e.target.value }))
          }
        >
          <option value="">All</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="mt20">
        <label className="form-label mb10">Min followers</label>
        <input
          className="form-control"
          inputMode="numeric"
          placeholder="e.g. 10000"
          value={filters.minFollowers}
          onChange={(e) =>
            setFilters((p) => ({
              ...p,
              minFollowers: e.target.value,
            }))
          }
        />
      </div>

      <div className="mt20">
        <label className="form-label mb10">Max price ($)</label>
        <input
          className="form-control"
          inputMode="numeric"
          placeholder="e.g. 250"
          value={filters.maxPrice}
          onChange={(e) =>
            setFilters((p) => ({ ...p, maxPrice: e.target.value }))
          }
        />
      </div>

      <div className="mt20">
        <label className="form-label mb10">Sort</label>
        <select
          className="form-select"
          value={filters.sort}
          onChange={(e) =>
            setFilters((p) => ({
              ...p,
              sort: e.target.value as any,
            }))
          }
        >
          <option value="followers_desc">Followers (high → low)</option>
          <option value="reach_desc">Avg reach (high → low)</option>
          <option value="price_asc">Price (low → high)</option>
          <option value="price_desc">Price (high → low)</option>
          <option value="name_asc">Name (A → Z)</option>
        </select>
      </div>

      <div className="mt25">
        <button
          type="button"
          className="ud-btn btn-thm w-100"
          onClick={clearFilters}
        >
          Clear filters
        </button>
      </div>
    </>
  );

  return (
    <>
      <div className="wrapper ovh flex flex-col">
        <HeaderTraditional />
        <BreadcrumbBanner
          title="Bloggers"
          brief="Browse bloggers and their channel stats"
          compact
          items={[{ label: "Home", href: "/" }, { label: "Bloggers" }]}
        />

        <section className="pt20 pb90 bg-white">
          <div className="container">
            {/* Mobile Filters Slide-over */}
            {isMobileFiltersOpen ? (
              <div className="d-lg-none">
                <div
                  className="fixed inset-0 z-50"
                  role="dialog"
                  aria-modal="true"
                  aria-label="Filters"
                >
                  <div
                    className="absolute inset-0 bg-black/40"
                    onClick={() => setIsMobileFiltersOpen(false)}
                  />
                  <div className="absolute left-0 top-0 h-full w-[85vw] max-w-[380px] bg-white overflow-y-auto p-4">
                    <div className="d-flex align-items-center justify-content-between mb15">
                      <h4 className="mb-0">Filters</h4>
                      <button
                        type="button"
                        className="ud-btn btn-light-gray"
                        onClick={() => setIsMobileFiltersOpen(false)}
                        aria-label="Close filters"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <FiltersContent />
                  </div>
                </div>
              </div>
            ) : null}

            <div className="row wow fadeInUp" data-wow-delay="200ms">
              {/* Filters */}
              <div className="col-lg-3 d-none d-lg-block">
                <div className="sidebar-widget mb30 pb20 bdrs8">
                  <h4 className="widget-title">Filters</h4>
                  <FiltersContent />
                </div>
              </div>

              {/* Results */}
              <div className="col-lg-9">
                <div className="row align-items-center mb20">
                  <div className="col-12 d-flex align-items-center justify-content-between gap-3">
                    <div className="text-sm text-slate-600">
                      Showing{" "}
                      <span className="font-semibold">{filtered.length}</span>{" "}
                      result{filtered.length === 1 ? "" : "s"}
                      {isUsingMock ? " (mock)" : ""}
                    </div>
                    <div className="d-flex align-items-center gap-2">
                      <button
                        type="button"
                        className="open-btn filter-btn-left d-lg-none"
                        onClick={() => setIsMobileFiltersOpen(true)}
                      >
                        <Image
                          height={18}
                          width={18}
                          className="me-2"
                          src="/images/icon/all-filter-icon.svg"
                          alt="filters"
                        />
                        Filters
                      </button>
                      {isFetching && !isLoading ? (
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Updating…
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="row g-3">
                  {isLoading ? (
                    <>
                      {Array.from({ length: size }).map((_, i) => (
                        <BloggerCardSkeleton key={i} i={i} />
                      ))}
                    </>
                  ) : isError ? (
                    <div className="col-lg-12">
                      <div className="w-full rounded-lg border border-red-200 bg-red-50 px-4 py-4">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="font-semibold text-red-900">
                              Failed to load bloggers
                            </div>
                            <div className="text-sm text-red-800 mt-1">
                              {(error as any)?.message ??
                                "Something went wrong. Please try again."}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => refetch()}
                            className="inline-flex items-center gap-2 rounded-md bg-white px-3 py-2 text-sm font-medium text-red-900 border border-red-200 hover:bg-red-100"
                          >
                            <RefreshCcw className="h-4 w-4" />
                            Retry
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : filtered.length === 0 ? (
                    <div className="col-lg-12">
                      <Empty
                        title="No bloggers match your filters"
                        description="Try clearing filters or adjusting your search."
                      />
                    </div>
                  ) : (
                    <>
                      {filtered.map((b: any, i: number) => {
                        const avatarUrl = resolveAttachmentUrl(
                          b?.user?.avatar?.objectName
                        );
                        const title = b?.name || b?.user?.username || "Blogger";
                        const category = b?.category?.name;
                        const username = b?.user?.username
                          ? `@${b.user.username}`
                          : "";
                        const profileHref = `/${locale}/bloggers/${
                          b?.user?.id ?? ""
                        }`;
                        return (
                          <div
                            key={`${b?.user?.id ?? i}`}
                            className="col-sm-6 col-xl-4"
                          >
                            <div className="freelancer-style1 text-center bdr1 hover-box-shadow bdrs16 p20 h-100">
                              <div className="thumb w90 mb20 mx-auto position-relative rounded-circle">
                                {avatarUrl ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    src={avatarUrl}
                                    alt={title}
                                    className="rounded-circle mx-auto"
                                    style={{
                                      width: 90,
                                      height: 90,
                                      objectFit: "cover",
                                    }}
                                  />
                                ) : (
                                  <div
                                    className="rounded-circle mx-auto d-flex align-items-center justify-content-center"
                                    style={{
                                      width: 90,
                                      height: 90,
                                      background: "#f3f4f6",
                                      color: "#64748b",
                                      fontWeight: 700,
                                      fontSize: 20,
                                    }}
                                  >
                                    {title.slice(0, 1).toUpperCase()}
                                  </div>
                                )}
                              </div>

                              <div className="details">
                                <h5 className="title mb-1 text-truncate">
                                  <Link
                                    href={profileHref}
                                    className="text-[#051036] hover:text-(--primary-color)"
                                  >
                                    {title}
                                  </Link>
                                </h5>
                                {username ? (
                                  <p className="mb5 text-muted">{username}</p>
                                ) : (
                                  <p className="mb5 text-muted">&nbsp;</p>
                                )}
                                <p className="mb-0">{category || "—"}</p>

                                <hr className="opacity-100 mt20 mb15" />

                                <div className="fl-meta d-flex align-items-center justify-content-between">
                                  <div className="meta fw500 text-start">
                                    Followers
                                    <br />
                                    <span className="fz14 fw400 text-nowrap">
                                      {formatWithSpaces(
                                        Number(b?.followers_count ?? 0)
                                      )}
                                    </span>
                                  </div>
                                  <div className="meta fw500 text-start">
                                    Avg Reach
                                    <br />
                                    <span className="fz14 fw400 text-nowrap">
                                      {formatWithSpaces(
                                        Number(b?.average_reach ?? 0)
                                      )}
                                    </span>
                                  </div>
                                  <div className="meta fw500 text-start">
                                    Price
                                    <br />
                                    <span className="fz14 fw400 text-nowrap">
                                      $
                                      {formatWithSpaces(
                                        Number(b?.placement_price ?? 0),
                                        "-",
                                        2
                                      )}
                                    </span>
                                  </div>
                                </div>

                                <div className="d-grid mt15">
                                  <Link
                                    href={profileHref}
                                    className="ud-btn btn-light-thm"
                                  >
                                    View Profile
                                    <i className="fal fa-arrow-right-long" />
                                  </Link>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </>
                  )}
                </div>

                <div className="row">
                  <div className="col-lg-12">
                    <Pagination
                      page={page}
                      totalPages={totalPages}
                      onChange={onPageChange}
                      showSummary
                      totalElements={
                        isUsingMock ? undefined : data?.totalElements
                      }
                      pageSize={isUsingMock ? undefined : data?.size ?? size}
                      className="mt30"
                      disabled={isFetching || isUsingMock}
                    />
                    {isUsingMock ? (
                      <div className="text-center text-sm text-slate-500 mt-2">
                        Showing mock data (API returned empty list).
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        <Footer />
      </div>
    </>
  );
}
