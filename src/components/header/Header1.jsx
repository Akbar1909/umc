"use client";
import Link from "next/link";
import Image from "next/image";
import useStickyMenu from "@/hook/useStickyMenu";
import useAuth from "@/hook/helpers/useAuth";
import Show from "../Show";
import ProfileDropdown from "../Layout/ProfileDropdown";
import { useTranslations } from "next-intl";

export default function Header1() {
  const t = useTranslations();
  const sticky = useStickyMenu(50);
  const { isAuthenticated } = useAuth();

  return (
    <header
      className={`
         w-full z-50 transition-all duration-300
        bg-white/90 backdrop-blur
        ${sticky ? "shadow-md py-2" : "py-2"}
      `}
    >
      <nav>
        <div className="container-fluid px30 flex items-center justify-between">
          {/* LOGO */}
          <Link href="/" className="flex items-center">
            <Image
              height={40}
              width={133}
              src="/images/header-logo.svg"
              alt="Header Logo"
            />
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link
              href="/bloggers"
              className="font-medium transition-colors text-[#051036] hover:text-[var(--primary-color)]"
            >
              {t("Bloggers")}
            </Link>

            <Link
              href="/post-job"
              className="font-medium transition-colors text-[#051036] hover:text-[var(--primary-color)]"
            >
              {t("Post a Job")}
            </Link>

            <Show when={!isAuthenticated}>
              <>
                <Link
                  href="/login"
                  className="font-medium transition-colors text-[#051036] hover:text-[var(--primary-color)]"
                >
                  Sign in
                </Link>

                <Link
                  href="/register"
                  className="text-white font-semibold"
                  style={{
                    backgroundColor: "var(--primary-color)",
                    padding: "8px 18px",
                    borderRadius: "8px",
                  }}
                >
                  Join
                </Link>
              </>
            </Show>

            <Show when={isAuthenticated}>
              <ProfileDropdown />
            </Show>
          </div>

          {/* MOBILE */}
          <button className="md:hidden text-2xl" style={{ color: "#051036" }}>
            <i className="fas fa-bars" />
          </button>
        </div>
      </nav>
    </header>
  );
}
