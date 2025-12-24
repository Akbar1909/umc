"use client";
import Footer from "@/components/footer/Footer";
import Header1 from "@/components/header/Header1";
import Tab from "@/components/Tab";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";

const BloggerForm = dynamic(() => import("./_components/BloggerForm"));
const EmployerForm = dynamic(() => import("./_components/EmployerForm"));
const EmployeeForm = dynamic(() => import("./_components/EmployeeForm"));

const RegisterPage = () => {
  const t = useTranslations();

  return (
    <>
      <div className="bgc-thm4">
        <Header1 />

        <section className="our-register">
          <div className="container">
            <div className="row">
              <div
                className="col-lg-6 m-auto wow fadeInUp"
                data-wow-delay="300ms"
              >
                <div className="main-title text-center">
                  <h2 className="title">{t("Complete Profile")}</h2>
                </div>
              </div>
            </div>
            <div className="row wow fadeInRight" data-wow-delay="300ms">
              <div className="col-xl-6 mx-auto">
                <div className="log-reg-form search-modal form-style1 bgc-white p50 p30-sm default-box-shadow1 bdrs12">
                  <Tab
                    items={[
                      {
                        label: t("Blogger"),
                        content: <BloggerForm />,
                        key: "blogger",
                      },
                      {
                        label: t("Employee"),
                        content: <EmployeeForm />,
                        key: "employee",
                      },
                      {
                        label: t("Employer"),
                        content: <EmployerForm />,
                        key: "employer",
                      },
                    ]}
                  />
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

export default RegisterPage;
