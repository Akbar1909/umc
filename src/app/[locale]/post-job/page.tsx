"use client";
import Footer from "@/components/footer/Footer";
import { useTranslations } from "next-intl";
import Link from "next/link";
import JobPostForm from "./_components/JobPostForm";
import Header1 from "@/components/header/Header1";
// import PostJobForm from "./_components/PostJobForm"; // create this component

const PostJobPage = () => {
  const t = useTranslations();

  return (
    <>
      <div className="bgc-thm4">
        <Header1 />
        <section className="our-login">
          <div className="container">
            {/* Title */}
            <div className="row">
              <div
                className="col-lg-6 m-auto wow fadeInUp"
                data-wow-delay="300ms"
              >
                <div className="main-title text-center">
                  <h2 className="title">{t("Post a Job")}</h2>
                  <p className="paragraph">
                    {t(
                      "Create a job listing and reach the right talent easily."
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="row wow fadeInRight" data-wow-delay="300ms">
              <div className="col-xl-6 mx-auto">
                <div className="log-reg-form search-modal form-style1 bgc-white p50 p30-sm default-box-shadow1 bdrs12">
                  <div className="mb30">
                    <h4>{t("Create Your Job Listing")}</h4>
                    <p className="text">
                      {t("Need candidates?")}
                      <Link href="/jobs" className="text-thm">
                        {t("Browse talents")}
                      </Link>
                    </p>
                  </div>

                  <JobPostForm onSuccess={() => {}} />
                </div>
              </div>
            </div>
          </div>
        </section>

        <Footer />
      </div>
    </>
  );
};

export default PostJobPage;
