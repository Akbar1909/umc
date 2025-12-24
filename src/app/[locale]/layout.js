import "./globals.css";
import BottomToTop from "@/components/button/BottomToTop";
import SearchModal1 from "@/components/modal/SearchModal1";
import localFont from "next/font/local";
import "react-tooltip/dist/react-tooltip.css";
import "rc-slider/assets/index.css";
import NavSidebar from "@/components/sidebar/NavSidebar";
import TanProvider from "@/providers/TanProvider";
import LocaleProvider from "@/providers/LocaleProvider";
import SessionProvider from "@/providers/SessionProvider";
import { getServerSession } from "next-auth";
import { authOptions } from "../api/auth/[...nextauth]/route";
import ProfileIncompleteBanner from "@/components/Layout/ProfileIncompleteBanner";
import LayoutClient from "@/components/Layout/LayoutClient";
import toast, { Toaster } from "react-hot-toast";

if (typeof window !== "undefined") {
  import("bootstrap");
}

const stolz = localFont({
  src: [
    {
      path: "../../../public/fonts/Stolzl/stolzl_thin.otf",
      weight: "100",
      style: "normal",
    },
    {
      path: "../../../public/fonts/Stolzl/stolzl_light.otf",
      weight: "300",
      style: "normal",
    },
    {
      path: "../../../public/fonts/Stolzl/stolzl_book.otf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../../public/fonts/Stolzl/stolzl_regular.otf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../../public/fonts/Stolzl/stolzl_medium.otf",
      weight: "600",
      style: "normal",
    },
    {
      path: "../../../public/fonts/Stolzl/stolzl_bold.otf",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-stolzl",
  display: "swap",
});

export default async function RootLayout({ children, params }) {
  // const path = usePathname();
  const { locale } = await params;
  const messages = (await import(`../../../messages/${locale}.json`)).default;
  const session = await getServerSession(authOptions);

  // wow js
  // useEffect(() => {
  //   const WOW = require("@/utils/wow");
  //   const wow = new WOW.default({
  //     mobile: false,
  //     live: false,
  //   });
  //   wow.init();
  // }, [path]);

  return (
    <html lang={locale} className={stolz.variable}>
      <SessionProvider session={session}>
        <TanProvider>
          <LocaleProvider locale={locale} messages={messages}>
            <LayoutClient>
              <Toaster />
              <body className={`${stolz.className}`}>
                <SearchModal1 />
                {/* <ProfileIncompleteBanner /> */}
                {children}

                {/* bottom to top */}
                <BottomToTop />

                {/* sidebar mobile navigation */}
                <NavSidebar />
              </body>
            </LayoutClient>
          </LocaleProvider>
        </TanProvider>
      </SessionProvider>
    </html>
  );
}
