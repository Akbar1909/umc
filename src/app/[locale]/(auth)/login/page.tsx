"use client";
import Footer from "@/components/footer/Footer";
import Link from "next/link";
import LoginForm from "./_components/LoginForm";
import Header1 from "@/components/header/Header1";

const LoginPage = () => {
  return (
    <>
      <div className="bgc-thm4">
        <Header1 />
        <section className="our-login">
          <div className="container">
            <div className="row">
              <div
                className="col-lg-6 m-auto wow fadeInUp"
                data-wow-delay="300ms"
              >
                <div className="main-title text-center">
                  <h2 className="title">Log In</h2>
                  <p className="paragraph">
                    Give your visitor a smooth online experience with a solid UX
                    design
                  </p>
                </div>
              </div>
            </div>
            <div className="row wow fadeInRight" data-wow-delay="300ms">
              <div className="col-xl-6 mx-auto">
                <div className="log-reg-form search-modal form-style1 bgc-white p50 p30-sm default-box-shadow1 bdrs12">
                  <div className="mb30">
                    <h4>We're glad to see you again!</h4>
                    <p className="text">
                      Don't have an account?{" "}
                      <Link href="/register" className="text-thm">
                        Sign Up!
                      </Link>
                    </p>
                  </div>
                  <LoginForm onSuccess={() => {}} />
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

export default LoginPage;
