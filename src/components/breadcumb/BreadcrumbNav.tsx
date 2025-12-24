"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

export type BreadcrumbItem = {
  label: string;
  href?: string;
};

type BreadcrumbNavProps = {
  items: BreadcrumbItem[];
  /** When placed on a dark banner background, use light text. */
  variant?: "default" | "light";
  /** Render only the breadcrumb content (no surrounding section/container). */
  wrapSection?: boolean;
};

function getLocalePrefix(locale?: string) {
  if (!locale) return "";
  return `/${locale}`;
}

function withLocalePrefix(href: string, locale?: string) {
  if (!href.startsWith("/")) return href;
  const prefix = getLocalePrefix(locale);
  if (!prefix) return href;
  if (href === "/" || href === "") return prefix;
  if (href.startsWith(prefix + "/") || href === prefix) return href;
  return `${prefix}${href}`;
}

export default function BreadcrumbNav({
  items,
  variant = "default",
  wrapSection = true,
}: BreadcrumbNavProps) {
  const params = useParams();
  const locale = typeof params?.locale === "string" ? params.locale : undefined;

  const linkStyle =
    variant === "light" ? ({ color: "#fff" } as const) : undefined;

  const Content = (
    <div className="breadcumb-style1">
      <div className="breadcumb-list">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          const key = `${item.label}-${idx}`;

          // CSS already renders separators via `.breadcumb-list a:after`.
          // Also, `a:last-child` styling requires anchors to be direct children.
          if (item.href) {
            return (
              <Link
                key={key}
                href={withLocalePrefix(item.href, locale)}
                style={linkStyle}
              >
                {item.label}
              </Link>
            );
          }

          return (
            <a
              key={key}
              aria-current={isLast ? "page" : undefined}
              style={{ cursor: "default", ...(linkStyle ?? {}) }}
            >
              {item.label}
            </a>
          );
        })}
      </div>
    </div>
  );

  if (!wrapSection) return Content;

  return (
    <section className="breadcumb-section">
      <div className="container">
        <div className="row">
          <div className="col-lg-12">{Content}</div>
        </div>
      </div>
    </section>
  );
}
