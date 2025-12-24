"use client";

import Footer from "@/components/footer/Footer";
import HeaderTraditional from "@/components/header/HeaderTraditional";
import BreadcrumbBanner from "@/components/breadcumb/BreadcrumbBanner";
import Empty from "@/components/Empty/Empty";

export default function SpecialitiesPage() {
  return (
    <div className="wrapper ovh flex flex-col">
      <HeaderTraditional />
      <BreadcrumbBanner
        title="Specialities"
        brief="Browse categories and specialities"
        compact
        items={[{ label: "Home", href: "/" }, { label: "Specialities" }]}
      />

      <section className="pt20 pb90 bg-white">
        <div className="container">
          <Empty
            title="Coming soon"
            description="This page will list specialities and categories."
          />
        </div>
      </section>

      <Footer />
    </div>
  );
}
