"use client";

import BreadcrumbNav, { type BreadcrumbItem } from "./BreadcrumbNav";

export default function BreadcrumbBanner({
  title,
  brief,
  items,
  compact = true,
}: {
  title: string;
  brief?: string;
  items: BreadcrumbItem[];
  /** Use a smaller banner height so content isn't pushed too far down. */
  compact?: boolean;
}) {
  const paddingClass = compact ? "pt30 pb30" : "pt120 pb120";
  const marginClass = compact ? "mt15" : "mt40";

  return (
    <section className={`breadcumb-section ${marginClass}`}>
      <div className="container">
        <div
          className={`cta-about-v1 ${paddingClass} bdrs16 position-relative overflow-hidden d-flex align-items-center`}
          style={{
            // `.cta-about-v1` defines a fixed height + background image in CSS; override both.
            height: "auto",
            backgroundImage: "none",
            background: `linear-gradient(135deg, var(--primary-color) 0%, #0f8a55 100%)`,
          }}
        >
          {/* subtle highlight blobs */}
          <div
            className="position-absolute"
            style={{
              inset: 0,
              pointerEvents: "none",
              background:
                "radial-gradient(600px 220px at 15% 30%, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 60%), radial-gradient(500px 200px at 85% 35%, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0) 60%)",
            }}
          />

          {/* `cta-about-v1` is a flex container; ensure content spans full width */}
          <div className="w-100 position-relative px-3 px-lg-5">
            <div className="row">
              <div className="col-xl-7">
                <div className="position-relative">
                  <BreadcrumbNav
                    items={items}
                    variant="light"
                    wrapSection={false}
                  />
                  <h2 className="text-white mt15 mb10">{title}</h2>
                  {brief ? (
                    <p className="text-white mb0" style={{ maxWidth: 560 }}>
                      {brief}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
