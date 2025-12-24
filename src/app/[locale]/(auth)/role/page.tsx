"use client";
import Footer from "@/components/footer/Footer";
import RoleForm from "./_components/RoleForm";
import { useRouter } from "@/i18n/navigation";

const RolePage = () => {
  const router = useRouter();

  return (
    <>
      <section className="our-register bg-primary">
        <div className="container">
          <div className="row">
            <div
              className="col-lg-6 m-auto wow fadeInUp"
              data-wow-delay="300ms"
            >
              <div className="main-title text-center">
                <h2 className="title">Choose Your Role</h2>
                <p className="paragraph">
                  Select one or more roles that best describe you. You can
                  change these later in your profile settings.
                </p>
              </div>
            </div>
          </div>
          <div className="row wow fadeInRight" data-wow-delay="300ms">
            <div className="col-xl-6 mx-auto">
              <div className="log-reg-form search-modal form-style1 bgc-white p50 p30-sm default-box-shadow1 bdrs12">
                <RoleForm
                  onSuccess={(roles) => {
                    console.log("Selected roles:", roles);
                    router.push("/profile");
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
};

export default RolePage;
