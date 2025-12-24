"use client";

import Footer from "@/components/footer/Footer";
import HeaderTraditional from "@/components/header/HeaderTraditional";
import BreadcrumbBanner from "@/components/breadcumb/BreadcrumbBanner";
import Empty from "@/components/Empty/Empty";
import useGetBlogger from "@/hook/endpoints/bloggers/useGetBlogger";
import { formatWithSpaces } from "@/utils/common";
import { MessageCircle, RefreshCcw } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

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

function getMockBlogger(id: string) {
  const numId = Number(id);
  const safeId = Number.isFinite(numId) && numId > 0 ? numId : 1;
  return {
    user: {
      id: safeId,
      username: `blogger_${safeId}`,
      email: `blogger_${safeId}@example.com`,
      mainPhoneNumber: "",
      avatar: null,
      roles: [{ id: 1, name: "Blogger", code: "BLOGGER", deleted: false }],
    },
    name: `Blogger ${safeId}`,
    instagram_url: "https://instagram.com/",
    category: {
      id: 1,
      name: "Lifestyle",
      description: "",
      type: "SPECIALISATIONS",
    },
    followers_count: 125000,
    average_reach: 56000,
    placement_price: 250,
    audience_geo: "Global",
    about_channel:
      "This is mock data shown because the API request failed. Replace with real backend data when available.",
    about_self:
      "Mock bio: experienced creator focused on high-quality content and brand collaborations.",
  };
}

function DetailSkeleton() {
  return (
    <section className="pt20 pb90 bg-white">
      <div className="container">
        <div className="row g-4 animate-pulse">
          <div className="col-lg-4">
            <div className="px30 bdr1 pt30 pb30 bg-white bdrs12 default-box-shadow1">
              <div
                className="rounded-circle mx-auto mb20"
                style={{ width: 110, height: 110, background: "#e5e7eb" }}
              />
              <div
                className="rounded mx-auto mb10"
                style={{ width: "70%", height: 16, background: "#e5e7eb" }}
              />
              <div
                className="rounded mx-auto mb20"
                style={{ width: "50%", height: 12, background: "#e5e7eb" }}
              />

              <div className="row g-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="col-4">
                    <div
                      className="rounded"
                      style={{ height: 54, background: "#eef2f7" }}
                    />
                  </div>
                ))}
              </div>

              <div className="mt20">
                <div
                  className="rounded"
                  style={{ height: 44, background: "#e5e7eb" }}
                />
              </div>
            </div>
          </div>

          <div className="col-lg-8">
            <div className="px30 bdr1 pt30 pb30 bg-white bdrs12 default-box-shadow1 mb30">
              <div
                className="rounded mb15"
                style={{ width: "40%", height: 16, background: "#e5e7eb" }}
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
                style={{ width: "40%", height: 16, background: "#e5e7eb" }}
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
        </div>
      </div>
    </section>
  );
}

export default function BloggerDetailPage({
  params,
}: {
  params: { id: string; locale: string };
}) {
  const id = params?.id;
  const locale = params?.locale;

  const { data, isLoading, isError, error, refetch } = useGetBlogger({ id });
  const mock = useMemo(() => getMockBlogger(id), [id]);
  const blogger = data ?? (isError ? mock : null);
  const isUsingMock = Boolean(isError && !data);

  const avatarUrl = useMemo(
    () => resolveAttachmentUrl(blogger?.user?.avatar?.objectName),
    [blogger?.user?.avatar?.objectName]
  );

  const title = blogger?.name || blogger?.user?.username || "Blogger";
  const username = blogger?.user?.username ? `@${blogger.user.username}` : null;

  return (
    <div className="wrapper ovh flex flex-col">
      <HeaderTraditional />
      <BreadcrumbBanner
        title={title}
        brief={
          blogger?.category?.name
            ? `Category: ${blogger.category.name}`
            : undefined
        }
        compact
        items={[
          { label: "Home", href: "/" },
          { label: "Bloggers", href: `/${locale}/bloggers` },
          { label: title },
        ]}
      />

      {isLoading ? (
        <DetailSkeleton />
      ) : !blogger ? (
        <section className="pt20 pb90 bg-white">
          <div className="container">
            <Empty
              title="Blogger not found"
              description="This profile may have been removed or the link is incorrect."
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
              {/* Left profile card */}
              <div className="col-lg-4">
                <div className="px30 bdr1 pt30 pb30 bg-white bdrs12 default-box-shadow1">
                  <div className="text-center">
                    {avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={avatarUrl}
                        alt={title}
                        className="rounded-circle mx-auto mb20"
                        style={{ width: 110, height: 110, objectFit: "cover" }}
                      />
                    ) : (
                      <div
                        className="rounded-circle mx-auto mb20 d-flex align-items-center justify-content-center"
                        style={{
                          width: 110,
                          height: 110,
                          background: "#f3f4f6",
                          color: "#64748b",
                          fontWeight: 800,
                          fontSize: 28,
                        }}
                      >
                        {title.slice(0, 1).toUpperCase()}
                      </div>
                    )}

                    <h4 className="mb5">{title}</h4>
                    {username ? (
                      <div className="text-muted mb10">{username}</div>
                    ) : null}
                    {blogger?.category?.name ? (
                      <div className="mb15">{blogger.category.name}</div>
                    ) : null}

                    <div className="row g-2 text-start">
                      <div className="col-4">
                        <div className="bdrs8 bg-light p-3">
                          <div className="text-xs text-muted">Followers</div>
                          <div className="fw700 text-nowrap">
                            {formatWithSpaces(
                              Number(blogger.followers_count ?? 0)
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="col-4">
                        <div className="bdrs8 bg-light p-3">
                          <div className="text-xs text-muted">Avg Reach</div>
                          <div className="fw700 text-nowrap">
                            {formatWithSpaces(
                              Number(blogger.average_reach ?? 0)
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="col-4">
                        <div className="bdrs8 bg-light p-3">
                          <div className="text-xs text-muted">Price</div>
                          <div className="fw700 text-nowrap">
                            $
                            {formatWithSpaces(
                              Number(blogger.placement_price ?? 0),
                              "-",
                              2
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="d-grid mt20">
                      <Link
                        href={`/${locale}/message?to=${encodeURIComponent(
                          String(id)
                        )}`}
                        className="ud-btn btn-thm"
                      >
                        <span className="d-inline-flex align-items-center gap-2">
                          <MessageCircle className="h-4 w-4" />
                          Chat
                        </span>
                        <i className="fal fa-arrow-right-long" />
                      </Link>
                    </div>

                    {blogger?.instagram_url ? (
                      <div className="mt15">
                        <a
                          href={blogger.instagram_url}
                          target="_blank"
                          rel="noreferrer"
                          className="ud-btn btn-light-thm w-100 text-center"
                        >
                          View Instagram
                          <i className="fal fa-arrow-right-long" />
                        </a>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>

              {/* Right details */}
              <div className="col-lg-8">
                <div className="px30 bdr1 pt30 pb30 bg-white bdrs12 default-box-shadow1 mb30">
                  <h4 className="mb15">About the channel</h4>
                  <p className="mb0">
                    {blogger.about_channel?.trim()
                      ? blogger.about_channel
                      : "No description provided yet."}
                  </p>
                </div>

                <div className="px30 bdr1 pt30 pb30 bg-white bdrs12 default-box-shadow1 mb30">
                  <h4 className="mb15">About the blogger</h4>
                  <p className="mb0">
                    {blogger.about_self?.trim()
                      ? blogger.about_self
                      : "No bio provided yet."}
                  </p>
                </div>

                <div className="px30 bdr1 pt30 pb30 bg-white bdrs12 default-box-shadow1">
                  <h4 className="mb15">Audience geography</h4>
                  <p className="mb0">
                    {blogger.audience_geo?.trim()
                      ? blogger.audience_geo
                      : "Not specified."}
                  </p>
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
