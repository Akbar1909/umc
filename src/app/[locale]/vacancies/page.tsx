"use client";

import Footer from "@/components/footer/Footer";
import HeaderTraditional from "@/components/header/HeaderTraditional";
import BreadcrumbBanner from "@/components/breadcumb/BreadcrumbBanner";
import Empty from "@/components/Empty/Empty";
import Pagination from "@/components/Pagination/Pagination";
import useGetOrders from "@/hook/endpoints/orders/useGetOrders";
import type {
  DeadlineType,
  OrderDto,
  OrderStatus,
  OrderVisibility,
} from "@/hook/endpoints/orders/useGetOrders";
import { formatWithSpaces } from "@/utils/common";
import { RefreshCcw, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";

type SortKey = "deadline_asc" | "deadline_desc" | "title_asc";

function VacanciesSkeleton({ count }: { count: number }) {
  return (
    <div className="row g-3 animate-pulse">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="col-12">
          <div className="px30 bdr1 pt25 pb25 bg-white bdrs12 default-box-shadow1">
            <div
              className="rounded mb10"
              style={{ width: "45%", height: 16, background: "#e5e7eb" }}
            />
            <div
              className="rounded mb15"
              style={{ height: 12, background: "#eef2f7" }}
            />
            <div className="d-flex align-items-center justify-content-between gap-3">
              <div className="d-flex gap-2">
                <div
                  className="rounded"
                  style={{ width: 90, height: 28, background: "#eef2f7" }}
                />
                <div
                  className="rounded"
                  style={{ width: 90, height: 28, background: "#eef2f7" }}
                />
                <div
                  className="rounded"
                  style={{ width: 90, height: 28, background: "#eef2f7" }}
                />
              </div>
              <div
                className="rounded"
                style={{ width: 130, height: 40, background: "#e5e7eb" }}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

const MOCK_ORDERS: OrderDto[] = [
  {
    id: 1,
    title: "Website redesign",
    description: "Need a modern redesign for a corporate site + landing pages.",
    deadline: Date.now() + 1000 * 60 * 60 * 24 * 30,
    deadline_type: "MONTH",
    status: "DRAFT",
    visibility: "PUBLIC",
    is_deleted: false,
  },
  {
    id: 2,
    title: "Mobile app UI kit",
    description: "Create Figma UI kit for iOS/Android e-commerce application.",
    deadline: Date.now() + 1000 * 60 * 60 * 24 * 14,
    deadline_type: "WEEK",
    status: "IN_PROGRESS",
    visibility: "PUBLIC",
    is_deleted: false,
  },
  {
    id: 3,
    title: "Brand identity",
    description: "Logo + brand guidelines + social media templates.",
    deadline: Date.now() + 1000 * 60 * 60 * 24 * 7,
    deadline_type: "DAY",
    status: "DRAFT",
    visibility: "PUBLIC",
    is_deleted: false,
  },
];

function badgeClass(value: string) {
  switch (value) {
    case "PUBLIC":
      return "bg-success-subtle text-success-emphasis";
    case "PRIVATE":
      return "bg-secondary-subtle text-secondary-emphasis";
    case "DRAFT":
      return "bg-warning-subtle text-warning-emphasis";
    case "IN_PROGRESS":
      return "bg-info-subtle text-info-emphasis";
    case "COMPLETED":
      return "bg-success-subtle text-success-emphasis";
    case "CANCELLED":
      return "bg-danger-subtle text-danger-emphasis";
    default:
      return "bg-light text-dark";
  }
}

export default function VacanciesPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const params = useParams();
  const locale = typeof params?.locale === "string" ? params.locale : "uz";

  const page = useMemo(() => {
    const raw = Number(searchParams.get("page") ?? 1);
    return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 1;
  }, [searchParams]);

  const size = useMemo(() => {
    const raw = Number(searchParams.get("size") ?? 8);
    return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 8;
  }, [searchParams]);

  const { data, isLoading, isFetching, isError, error, refetch } = useGetOrders(
    {
      page,
      size,
    }
  );

  // Fallback to mock if server errors or returns empty
  const apiOrders = data?.content ?? [];
  const isEmptyFromApi = !isLoading && !isError && apiOrders.length === 0;
  const isUsingMock = isError || isEmptyFromApi;

  const orders = useMemo(() => {
    if (!isUsingMock) return apiOrders;
    // Prefer existing service mock if available
    return MOCK_ORDERS;
  }, [apiOrders, isUsingMock]);

  const totalPages = isUsingMock ? 1 : data?.totalPages ?? 0;

  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [appliedIds, setAppliedIds] = useState<Record<number, true>>(() => {
    if (typeof window === "undefined") return {};
    try {
      const raw = window.localStorage.getItem("appliedOrders");
      if (!raw) return {};
      const ids = JSON.parse(raw) as unknown;
      if (!Array.isArray(ids)) return {};
      const next: Record<number, true> = {};
      for (const v of ids) {
        const n = Number(v);
        if (Number.isFinite(n) && n > 0) next[n] = true;
      }
      return next;
    } catch {
      return {};
    }
  });
  const [filters, setFilters] = useState<{
    q: string;
    status: "" | OrderStatus;
    visibility: "" | OrderVisibility;
    deadline_type: "" | DeadlineType;
    sort: SortKey;
  }>({
    q: "",
    status: "",
    visibility: "",
    deadline_type: "",
    sort: "deadline_desc",
  });

  const clearFilters = () =>
    setFilters({
      q: "",
      status: "",
      visibility: "",
      deadline_type: "",
      sort: "deadline_desc",
    });

  const filtered = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    let next = [...orders].filter((o) => !o.is_deleted);

    if (q) {
      next = next.filter((o) => o.title.toLowerCase().includes(q));
    }
    if (filters.status) next = next.filter((o) => o.status === filters.status);
    if (filters.visibility)
      next = next.filter((o) => o.visibility === filters.visibility);
    if (filters.deadline_type)
      next = next.filter((o) => o.deadline_type === filters.deadline_type);

    switch (filters.sort) {
      case "deadline_asc":
        next.sort((a, b) => Number(a.deadline) - Number(b.deadline));
        break;
      case "deadline_desc":
        next.sort((a, b) => Number(b.deadline) - Number(a.deadline));
        break;
      case "title_asc":
        next.sort((a, b) => a.title.localeCompare(b.title));
        break;
    }

    return next;
  }, [filters, orders]);

  const onPageChange = (nextPage: number) => {
    if (isUsingMock) return;
    const next = Math.max(1, Math.min(totalPages || 1, nextPage));
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(next));
    params.set("size", String(size));
    router.push(`${pathname}?${params.toString()}`);
  };

  const toggleApplied = (orderId: number) => {
    setAppliedIds((prev) => {
      const next = { ...prev };
      if (next[orderId]) delete next[orderId];
      else next[orderId] = true;
      try {
        window.localStorage.setItem(
          "appliedOrders",
          JSON.stringify(Object.keys(next).map((k) => Number(k)))
        );
      } catch {}
      return next;
    });
  };

  const FiltersContent = () => (
    <>
      <div className="mt20">
        <label className="form-label mb10">Search</label>
        <input
          className="form-control"
          placeholder="Search by title"
          value={filters.q}
          onChange={(e) => setFilters((p) => ({ ...p, q: e.target.value }))}
        />
      </div>

      <div className="mt20">
        <label className="form-label mb10">Status</label>
        <select
          className="form-select"
          value={filters.status}
          onChange={(e) =>
            setFilters((p) => ({ ...p, status: e.target.value as any }))
          }
        >
          <option value="">All</option>
          <option value="DRAFT">DRAFT</option>
          <option value="IN_PROGRESS">IN_PROGRESS</option>
          <option value="COMPLETED">COMPLETED</option>
          <option value="CANCELLED">CANCELLED</option>
        </select>
      </div>

      <div className="mt20">
        <label className="form-label mb10">Visibility</label>
        <select
          className="form-select"
          value={filters.visibility}
          onChange={(e) =>
            setFilters((p) => ({ ...p, visibility: e.target.value as any }))
          }
        >
          <option value="">All</option>
          <option value="PUBLIC">PUBLIC</option>
          <option value="PRIVATE">PRIVATE</option>
        </select>
      </div>

      <div className="mt20">
        <label className="form-label mb10">Deadline type</label>
        <select
          className="form-select"
          value={filters.deadline_type}
          onChange={(e) =>
            setFilters((p) => ({ ...p, deadline_type: e.target.value as any }))
          }
        >
          <option value="">All</option>
          <option value="DAY">DAY</option>
          <option value="WEEK">WEEK</option>
          <option value="MONTH">MONTH</option>
          <option value="YEAR">YEAR</option>
        </select>
      </div>

      <div className="mt20">
        <label className="form-label mb10">Sort</label>
        <select
          className="form-select"
          value={filters.sort}
          onChange={(e) =>
            setFilters((p) => ({ ...p, sort: e.target.value as any }))
          }
        >
          <option value="deadline_desc">Deadline (latest)</option>
          <option value="deadline_asc">Deadline (soonest)</option>
          <option value="title_asc">Title (A → Z)</option>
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
    <div className="wrapper ovh flex flex-col">
      <HeaderTraditional />
      <BreadcrumbBanner
        title="Vacancies"
        brief="Browse orders and apply"
        compact
        items={[{ label: "Home", href: "/" }, { label: "Vacancies" }]}
      />

      <section className="pt20 pb90 bg-white">
        <div className="container">
          {/* Mobile filters slide-over */}
          {isMobileFiltersOpen ? (
            <div className="d-lg-none">
              <div
                className="fixed inset-0 z-50"
                role="dialog"
                aria-modal="true"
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
            {/* Desktop filters */}
            <div className="col-lg-3 d-none d-lg-block">
              <div className="sidebar-widget mb30 pb20 bdrs8">
                <h4 className="widget-title">Filters</h4>
                <FiltersContent />
              </div>
            </div>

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

                    {(isFetching || isLoading) && !isUsingMock ? (
                      <span className="text-sm text-slate-500">Updating…</span>
                    ) : null}
                  </div>
                </div>
              </div>

              {isUsingMock && isError ? (
                <div className="alert alert-warning d-flex align-items-center justify-content-between gap-3 mb20">
                  <div>
                    Showing mock data because the API request failed.
                    <div className="small">
                      {(error as any)?.message
                        ? `Error: ${(error as any).message}`
                        : null}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="ud-btn btn-light-gray"
                    onClick={() => refetch()}
                  >
                    <span className="d-inline-flex align-items-center gap-2">
                      <RefreshCcw className="h-4 w-4" />
                      Retry
                    </span>
                  </button>
                </div>
              ) : null}

              {isLoading && !isUsingMock ? (
                <VacanciesSkeleton count={size} />
              ) : filtered.length === 0 ? (
                <Empty
                  title="No vacancies found"
                  description="Try clearing filters or come back later."
                />
              ) : (
                <div className="row g-3">
                  {filtered.map((o, idx) => {
                    const id = o.id ?? idx + 1;
                    const href = `/${locale}/vacancies/${id}`;
                    const isApplied = Boolean(appliedIds[id]);
                    return (
                      <div key={id} className="col-12">
                        <div
                          role="button"
                          tabIndex={0}
                          onClick={() => router.push(href)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              router.push(href);
                            }
                          }}
                          className="px30 bdr1 pt25 pb25 bg-white bdrs12 default-box-shadow1 cursor-pointer"
                        >
                          <div className="d-flex align-items-start justify-content-between gap-3 flex-wrap">
                            <div className="min-w-0">
                              <h5 className="mb5 text-truncate">
                                <Link
                                  href={href}
                                  className="text-[#051036] hover:text-(--primary-color)"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {o.title}
                                </Link>
                              </h5>
                              <p className="mb10 text-muted">
                                {o.description?.slice(0, 140)}
                                {o.description?.length > 140 ? "…" : ""}
                              </p>
                              <div className="d-flex flex-wrap gap-2">
                                <span
                                  className={`badge ${badgeClass(o.status)}`}
                                >
                                  {o.status}
                                </span>
                                <span
                                  className={`badge ${badgeClass(
                                    o.visibility
                                  )}`}
                                >
                                  {o.visibility}
                                </span>
                                <span className="badge bg-light text-dark">
                                  {o.deadline_type}:{" "}
                                  <span className="text-nowrap">
                                    {formatWithSpaces(Number(o.deadline))}
                                  </span>
                                </span>
                              </div>
                            </div>

                            <div className="d-flex align-items-center gap-2">
                              <button
                                type="button"
                                className={
                                  isApplied
                                    ? "ud-btn btn-light-gray"
                                    : "ud-btn btn-thm"
                                }
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleApplied(id);
                                }}
                              >
                                {isApplied ? "Applied" : "Apply"}
                                <i className="fal fa-arrow-right-long" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="mt30">
                <Pagination
                  page={page}
                  totalPages={totalPages}
                  onChange={onPageChange}
                  showSummary
                  totalElements={isUsingMock ? undefined : data?.totalElements}
                  pageSize={isUsingMock ? undefined : data?.size ?? size}
                  disabled={isFetching || isUsingMock}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
