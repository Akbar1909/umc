"use client";
import Footer from "@/components/footer/Footer";
import Header1 from "@/components/header/Header1";
import useAppNavigation from "@/hook/helpers/useAppNavigation";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { twMerge } from "tailwind-merge";

const ProfileLayout = ({ children }) => {
  const t = useTranslations();

  const { pathname } = useAppNavigation();

  console.log({ pathname });

  const links = [
    {
      label: t("Profile"),
      href: "/profile",
      isActive: pathname === "/profile",
    },
    {
      label: t("Orders"),
      href: "/profile/employer/order",
    },
  ];

  return (
    <>
      <div className="wrapper ovh flex flex-col">
        <Header1 />
        <div className="min-h-screen bg-white container flex gap-x-4 mb-16 mt-12">
          <aside className="rounded-xl flex flex-col p-2 border border-slate-50 w-80 h-fit">
            {links.map(({ href, label, ...rest }, i) => {
              const isActive =
                typeof rest.isActive === "boolean"
                  ? rest.isActive
                  : pathname.startsWith(href);

              return (
                <div
                  key={i}
                  className={twMerge(
                    "p-2 rounded-xl hover:[&_a]:text-[#5bbb7b]! transition-colors duration-150 cursor-pointer",
                    isActive &&
                      "[&_a]:text-[#5bbb7b]! font-medium bg-[#5bbb7b]/20"
                  )}
                >
                  <Link href={href}>{label}</Link>
                </div>
              );
            })}
          </aside>

          <div className="border border-slate-50 p-4 rounded-xl h-fit flex-1 bg-white">
            {children}
          </div>
        </div>
        <Footer />
      </div>
    </>
  );
};

export default ProfileLayout;
