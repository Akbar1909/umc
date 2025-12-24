"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams, useParams } from "next/navigation";
import { Bell, ChevronDown, Globe, Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";

import useStickyMenu from "@/hook/useStickyMenu";
import useAuth from "@/hook/helpers/useAuth";
import Show from "@/components/Show";
import ProfileDropdown from "@/components/Layout/ProfileDropdown";

const LOCALES = [
  { code: "en", label: "EN" },
  { code: "uz", label: "UZ" },
  { code: "ru", label: "RU" },
] as const;

function buildLocaleHref(args: {
  currentLocale: string;
  targetLocale: string;
  pathname: string;
  searchParams: URLSearchParams;
}) {
  const { currentLocale, targetLocale, pathname, searchParams } = args;

  // pathname includes `/[locale]` prefix in this app
  const prefix = `/${currentLocale}`;
  const rest =
    pathname === prefix
      ? "/"
      : pathname.startsWith(prefix + "/")
      ? pathname.slice(prefix.length)
      : pathname;

  const base = `/${targetLocale}${rest === "/" ? "" : rest}`;
  const qs = searchParams.toString();
  return qs ? `${base}?${qs}` : base;
}

export default function HeaderTraditional() {
  const t = useTranslations();
  const sticky = useStickyMenu(50);
  const { isAuthenticated } = useAuth();

  const pathname = usePathname();
  const searchParams = useSearchParams();
  const params = useParams();
  const locale = typeof params?.locale === "string" ? params.locale : "uz";

  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isLocaleOpen, setIsLocaleOpen] = useState(false);
  const localeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (localeRef.current && !localeRef.current.contains(e.target as Node)) {
        setIsLocaleOpen(false);
      }
    };
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, []);

  useEffect(() => {
    // close menus on route changes
    setIsMobileOpen(false);
    setIsLocaleOpen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, searchParams?.toString()]);

  const navItems = useMemo(
    () => [
      {
        href: `/${locale}/bloggers`,
        matchPrefix: `/${locale}/bloggers`,
        label: t("Bloggers"),
      },
      {
        href: `/${locale}/vacancies`,
        matchPrefix: `/${locale}/vacancies`,
        label: t("Vacancies"),
      },
      {
        href: `/${locale}/specialities`,
        matchPrefix: `/${locale}/specialities`,
        label: t("Specialities"),
      },
    ],
    [locale, t]
  );

  const isActive = (matchPrefix: string) =>
    pathname === matchPrefix || pathname.startsWith(matchPrefix + "/");

  const notificationsCount = 0; // TODO: wire real notifications

  return (
    <header
      className={`
        w-full z-50 transition-all duration-300
        bg-white/95 backdrop-blur
        ${sticky ? "shadow-md" : ""}
      `}
    >
      <nav className="border-b border-slate-100">
        <div className="container flex items-center justify-between py-3">
          {/* Logo */}
          <Link href={`/${locale}`} className="flex items-center">
            <span className="text-xl font-extrabold tracking-tight text-[#051036]">
              Freeio
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden lg:flex items-center gap-8">
            {navItems.map((item) => {
              const active = isActive(item.matchPrefix);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="font-medium transition-colors border-b-2 pb-1 hover:text-(--primary-color)"
                  style={{
                    color: active ? "var(--primary-color)" : "#051036",
                    borderColor: active
                      ? "var(--primary-color)"
                      : "transparent",
                  }}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          {/* Right side */}
          <div className="hidden lg:flex items-center gap-3">
            {/* Locale toggle */}
            <div className="relative" ref={localeRef}>
              <button
                type="button"
                onClick={() => setIsLocaleOpen((v) => !v)}
                className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-[#051036] hover:bg-slate-50"
                aria-label="Change language"
              >
                <Globe className="h-4 w-4" />
                <span className="uppercase">{locale}</span>
                <ChevronDown className="h-4 w-4" />
              </button>

              {isLocaleOpen ? (
                <div className="absolute right-0 mt-2 w-40 rounded-md border border-slate-200 bg-white shadow-lg overflow-hidden">
                  {LOCALES.map((l) => {
                    const href = buildLocaleHref({
                      currentLocale: locale,
                      targetLocale: l.code,
                      pathname,
                      searchParams,
                    });
                    const active = l.code === locale;
                    return (
                      <Link
                        key={l.code}
                        href={href}
                        className={`block px-3 py-2 text-sm hover:bg-slate-50 ${
                          active
                            ? "text-(--primary-color) font-semibold"
                            : "text-slate-700"
                        }`}
                      >
                        {l.label}
                      </Link>
                    );
                  })}
                </div>
              ) : null}
            </div>

            {/* Notifications */}
            <button
              type="button"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white hover:bg-slate-50"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5 text-slate-700" />
              {notificationsCount > 0 ? (
                <span className="absolute -top-1 -right-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-bold text-white">
                  {notificationsCount}
                </span>
              ) : null}
            </button>

            <Show when={!isAuthenticated}>
              <div className="flex items-center gap-3">
                <Link
                  href={`/${locale}/login`}
                  className="font-medium transition-colors text-[#051036] hover:text-(--primary-color)"
                >
                  {t("Sign in")}
                </Link>
                <Link
                  href={`/${locale}/register`}
                  className="text-white font-semibold"
                  style={{
                    backgroundColor: "var(--primary-color)",
                    padding: "8px 18px",
                    borderRadius: "8px",
                  }}
                >
                  {t("Join")}
                </Link>
              </div>
            </Show>

            <Show when={isAuthenticated}>
              <ProfileDropdown />
            </Show>
          </div>

          {/* Mobile */}
          <button
            type="button"
            className="lg:hidden inline-flex items-center justify-center rounded-md border border-slate-200 bg-white h-10 w-10"
            onClick={() => setIsMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5 text-slate-800" />
          </button>
        </div>
      </nav>

      {/* Mobile drawer */}
      {isMobileOpen ? (
        <div
          className="lg:hidden fixed inset-0 z-50"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setIsMobileOpen(false)}
          />
          <div className="absolute right-0 top-0 h-full w-[85vw] max-w-[420px] bg-white p-5 overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <Link href={`/${locale}`} className="flex items-center">
                <span className="text-lg font-extrabold tracking-tight text-[#051036]">
                  Freeio
                </span>
              </Link>
              <button
                type="button"
                className="inline-flex items-center justify-center rounded-md border border-slate-200 bg-white h-10 w-10"
                onClick={() => setIsMobileOpen(false)}
                aria-label="Close menu"
              >
                <X className="h-5 w-5 text-slate-800" />
              </button>
            </div>

            <div className="space-y-3">
              {navItems.map((item) => {
                const active = isActive(item.matchPrefix);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="block rounded-md px-3 py-2 font-medium hover:bg-slate-50 border-l-2"
                    style={{
                      color: active ? "var(--primary-color)" : "#051036",
                      borderColor: active
                        ? "var(--primary-color)"
                        : "transparent",
                      backgroundColor: active
                        ? "rgba(241,245,249,1)"
                        : undefined,
                    }}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>

            <hr className="my-5" />

            <div className="space-y-3">
              <div>
                <div className="text-sm font-semibold text-slate-700 mb-2">
                  {t("Language")}
                </div>
                <div className="flex flex-wrap gap-2">
                  {LOCALES.map((l) => {
                    const href = buildLocaleHref({
                      currentLocale: locale,
                      targetLocale: l.code,
                      pathname,
                      searchParams,
                    });
                    const active = l.code === locale;
                    return (
                      <Link
                        key={l.code}
                        href={href}
                        className={`inline-flex items-center rounded-md border px-3 py-2 text-sm font-medium ${
                          active
                            ? "border-(--primary-color) text-(--primary-color)"
                            : "border-slate-200 text-slate-700"
                        }`}
                      >
                        {l.label}
                      </Link>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                className="w-full inline-flex items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-medium hover:bg-slate-50"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {t("Notifications")}
              </button>

              <Show when={!isAuthenticated}>
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    href={`/${locale}/login`}
                    className="ud-btn btn-light-gray w-100 text-center"
                  >
                    {t("Sign in")}
                  </Link>
                  <Link
                    href={`/${locale}/register`}
                    className="ud-btn btn-thm w-100 text-center"
                  >
                    {t("Join")}
                  </Link>
                </div>
              </Show>
              <Show when={isAuthenticated}>
                <div className="pt-1">
                  <ProfileDropdown />
                </div>
              </Show>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
