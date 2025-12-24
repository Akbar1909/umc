"use client";

import Footer from "@/components/footer/Footer";
import HeaderTraditional from "@/components/header/HeaderTraditional";
import BreadcrumbBanner from "@/components/breadcumb/BreadcrumbBanner";
import Empty from "@/components/Empty/Empty";
import useGetOrder from "@/hook/endpoints/orders/useGetOrder";
import type { OrderDto } from "@/hook/endpoints/orders/useGetOrders";
import { formatWithSpaces } from "@/utils/common";
import { MessageCircle, RefreshCcw } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

function getMockOrder(id: string): OrderDto & { id: number } {
  const numId = Number(id);
  const safeId = Number.isFinite(numId) && numId > 0 ? numId : 1;
  return {
    id: safeId,
    title: `Vacancy #${safeId}`,
    description:
      "This is mock data shown because the API request failed or returned empty. Replace with real backend data when available.",
    deadline: Date.now() + 1000 * 60 * 60 * 24 * 14,
    deadline_type: "WEEK",
    status: "DRAFT",
    visibility: "PUBLIC",
    is_deleted: false,
  };
}

function DetailSkeleton() {
  return (
    <section className="pt20 pb90 bg-white">
      <div className="container">
        <div className="row g-4 animate-pulse">
          <div className="col-lg-8">
            <div className="px30 bdr1 pt30 pb30 bg-white bdrs12 default-box-shadow1 mb30">
              <div
                className="rounded mb15"
                style={{ width: "55%", height: 18, background: "#e5e7eb" }}
              />
              <div
                className="rounded mb10"
                style={{ height: 12, background: "#eef2f7" }}
              />
              <div
                className="rounded mb10"
                style={{ height: 12, background: "#eef2f7" }}
              />
              <div
                className="rounded"
                style={{ height: 12, background: "#eef2f7" }}
              />
            </div>
            <div className="px30 bdr1 pt30 pb30 bg-white bdrs12 default-box-shadow1">
              <div
                className="rounded mb15"
                style={{ width: "35%", height: 16, background: "#e5e7eb" }}
              />
              <div
                className="rounded mb10"
                style={{ height: 12, background: "#eef2f7" }}
              />
              <div
                className="rounded mb10"
                style={{ height: 12, background: "#eef2f7" }}
              />
              <div
                className="rounded"
                style={{ height: 12, background: "#eef2f7" }}
              />
            </div>
          </div>
          <div className="col-lg-4">
            <div className="px30 bdr1 pt30 pb30 bg-white bdrs12 default-box-shadow1">
              <div
                className="rounded mb15"
                style={{ width: "45%", height: 16, background: "#e5e7eb" }}
              />
              <div
                className="rounded mb10"
                style={{ height: 12, background: "#eef2f7" }}
              />
              <div
                className="rounded mb10"
                style={{ height: 12, background: "#eef2f7" }}
              />
              <div
                className="rounded mb20"
                style={{ height: 12, background: "#eef2f7" }}
              />
              <div
                className="rounded"
                style={{ height: 44, background: "#e5e7eb" }}
              />
              <div
                className="rounded mt10"
                style={{ height: 44, background: "#e5e7eb" }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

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

export default function VacancyDetailPage({
  params,
  searchParams,
}: {
  params: { id: string; locale: string };
  searchParams?: Record<string, string | string[] | undefined>;
}) {
  const id = params?.id;
  const locale = params?.locale;
  const applyMode = Boolean(searchParams?.apply);

  const { data, isLoading, isError, error, refetch } = useGetOrder({ id });
  const mock = useMemo(() => getMockOrder(id), [id]);
  const order = data ?? (isError ? mock : null);
  const isUsingMock = Boolean(isError && !data);
  const orderIdNum = Number(id);
  const [isApplied, setIsApplied] = useState(false);

  useEffect(() => {
    if (!Number.isFinite(orderIdNum) || orderIdNum <= 0) return;
    try {
      const raw = window.localStorage.getItem("appliedOrders");
      if (!raw) return;
      const ids = JSON.parse(raw) as unknown;
      if (!Array.isArray(ids)) return;
      setIsApplied(ids.map(Number).includes(orderIdNum));
    } catch {}
  }, [orderIdNum]);

  const toggleApplied = () => {
    if (!Number.isFinite(orderIdNum) || orderIdNum <= 0) return;
    setIsApplied((prev) => {
      const nextApplied = !prev;
      try {
        const raw = window.localStorage.getItem("appliedOrders");
        const ids = raw ? (JSON.parse(raw) as unknown) : [];
        const arr = Array.isArray(ids)
          ? ids.map(Number).filter((n) => Number.isFinite(n) && n > 0)
          : [];
        const set = new Set(arr);
        if (nextApplied) set.add(orderIdNum);
        else set.delete(orderIdNum);
        window.localStorage.setItem(
          "appliedOrders",
          JSON.stringify(Array.from(set))
        );
      } catch {}
      return nextApplied;
    });
  };

  const title = order?.title ?? `Vacancy #${id}`;

  return (
    <div className="wrapper ovh flex flex-col">
      <HeaderTraditional />
      <BreadcrumbBanner
        title={title}
        brief="Vacancy details"
        compact
        items={[
          { label: "Home", href: "/" },
          { label: "Vacancies", href: `/${locale}/vacancies` },
          { label: title },
        ]}
      />

      {isLoading ? (
        <DetailSkeleton />
      ) : !order ? (
        <section className="pt20 pb90 bg-white">
          <div className="container">
            <Empty
              title="Vacancy not found"
              description="This vacancy may have been removed or the link is incorrect."
            />
          </div>
        </section>
      ) : (
        <section className="pt20 pb90 bg-white">
          <div className="container">
            {isUsingMock ? (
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

            <div className="row g-4">
              <div className="col-lg-8">
                <div className="px30 bdr1 pt30 pb30 bg-white bdrs12 default-box-shadow1 mb30">
                  <div className="d-flex align-items-start justify-content-between gap-3 flex-wrap">
                    <div>
                      <h3 className="mb10">{order.title}</h3>
                      <div className="d-flex flex-wrap gap-2 mb15">
                        <span className={`badge ${badgeClass(order.status)}`}>
                          {order.status}
                        </span>
                        <span
                          className={`badge ${badgeClass(order.visibility)}`}
                        >
                          {order.visibility}
                        </span>
                        <span className="badge bg-light text-dark">
                          {order.deadline_type}:{" "}
                          <span className="text-nowrap">
                            {formatWithSpaces(Number(order.deadline))}
                          </span>
                        </span>
                      </div>
                    </div>
                    {applyMode ? (
                      <span className="badge bg-success-subtle text-success-emphasis align-self-start">
                        Apply mode
                      </span>
                    ) : null}
                  </div>
                  <p className="mb0">{order.description}</p>
                </div>

                <div className="px30 bdr1 pt30 pb30 bg-white bdrs12 default-box-shadow1">
                  <h4 className="mb15">How to apply</h4>
                  <p className="mb0">
                    Click “Apply” to start the application process. (For now
                    this is UI-only.)
                  </p>
                </div>
              </div>

              <div className="col-lg-4">
                <div className="px30 bdr1 pt30 pb30 bg-white bdrs12 default-box-shadow1">
                  <h4 className="mb15">Actions</h4>
                  <div className="d-grid gap-2">
                    <button
                      type="button"
                      className={
                        isApplied ? "ud-btn btn-light-gray" : "ud-btn btn-thm"
                      }
                      onClick={toggleApplied}
                    >
                      {isApplied ? "Applied" : "Apply"}
                      <i className="fal fa-arrow-right-long" />
                    </button>
                    <Link
                      href={`/${locale}/message?order=${encodeURIComponent(
                        String(id)
                      )}`}
                      className="ud-btn btn-light-thm text-center"
                    >
                      <span className="d-inline-flex align-items-center gap-2">
                        <MessageCircle className="h-4 w-4" />
                        Chat
                      </span>
                      <i className="fal fa-arrow-right-long" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
}
