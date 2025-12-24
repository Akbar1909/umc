"use client";
import Footer from "@/components/footer/Footer";
import Show from "@/components/Show";
import dynamic from "next/dynamic";
import RegForm from "./_components/RegFrom";
import useAppNavigation from "@/hook/helpers/useAppNavigation";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { signIn } from "next-auth/react";
import Header1 from "@/components/header/Header1";
import Header2 from "@/components/header/Header2";
import Breadcumb2 from "@/components/breadcumb/Breadcumb2";
import Breadcumb1 from "@/components/breadcumb/Breadcumb1";

const ConfirmCodeForm = dynamic(() => import("./_components/ConfirmCodeForm"));

const RegisterPage = () => {
  const { searchParams, pushToRouter, router } = useAppNavigation();

  const [email, setEmail] = useState(() => searchParams.get("email") || "");

  const step = (searchParams.get("step") || "reg") as "reg" | "confirm-code";

  const { mutate: verifyMutate, isPending: isVerifying } = useMutation({
    mutationFn: async (data: Record<string, any>) => {
      // Call NextAuth instead of request.post
      return await signIn("code-login", {
        verificationCode: data.verificationCode,
        redirect: false,
      });
    },

    onSuccess: (result) => {
      console.log("NextAuth SignIn Result: ", result);

      if (result?.error) {
        console.log("Login failed:", result.error);
        return;
      }

      // Redirect to role selection page after successful registration
      router.push("/role");

      // 🎉 SUCCESS → user is logged in
    },
    onError: (e) => {
      console.log(e);
    },
  });

  return (
    <>
      <>
        <section className="our-register bg-primary">
          <div className="container">
            <div className="row">
              <div
                className="col-lg-6 m-auto wow fadeInUp"
                data-wow-delay="300ms"
              >
                <div className="main-title text-center">
                  <h2 className="title">Register</h2>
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
                  <Show when={step === "reg"}>
                    <RegForm
                      onSuccess={(email) => {
                        setEmail(email);
                        const params = new URLSearchParams(
                          searchParams.toString()
                        );
                        params.set("step", "confirm-code");

                        params.set("email", email);

                        pushToRouter(params, { scroll: true });
                      }}
                    />
                  </Show>
                  <Show when={step === "confirm-code"}>
                    <ConfirmCodeForm
                      onSubmit={(code) => {
                        verifyMutate({ verificationCode: code });
                      }}
                      email={email}
                      isPending={isVerifying}
                    />
                  </Show>
                  {/* <Tab
                    items={[
                      {
                        label: t("Blogger"),
                        content: <BloggerForm />,
                        key: "blogger",
                      },
                      {
                        label: t("Employee"),
                        content: <BloggerForm />,
                        key: "employee",
                      },
                      {
                        label: t("Employer"),
                        content: <EmployerForm />,
                        key: "employer",
                      },
                    ]}
                  /> */}
                </div>
              </div>
            </div>
          </div>
        </section>
        <Footer />
      </>
    </>
  );
};

export default RegisterPage;
