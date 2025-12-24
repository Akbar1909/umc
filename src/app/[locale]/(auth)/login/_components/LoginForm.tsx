import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { string, object } from "yup";
import { useTranslations } from "next-intl";
import TextField from "@/components/form-elements/TextField/TextField";
import Button from "@/components/form-elements/Button/Button";
import { useMutation } from "@tanstack/react-query";
import request from "@/services/request";
import Link from "next/link";
import { signIn } from "next-auth/react";
import useAppNavigation from "@/hook/helpers/useAppNavigation";

interface LoginFormProps {
  onSuccess: (data: any) => void;
}

const LoginForm = ({ onSuccess }: LoginFormProps) => {
  const t = useTranslations();
  const { router, createQueryParams, pushToRouter, pathname } =
    useAppNavigation();

  const schema = object().shape({
    email: string()
      .required("Email is required")
      .email("Enter a valid email address"),
    password: string()
      .required("Password is required")
      .min(8, "Password must be at least 8 characters"),
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      email: "tech.bobomurodov@gmail.com",
      password: "123456789",
    },
  });

  const { mutate, isPending } = useMutation({
    mutationFn: (data: { email: string; password: string }) =>
      signIn("email-login", { ...data, redirect: false }),
    onSuccess: (response) => {
      console.log(response);
      if (response?.ok) {
        router.replace("/");
      }
    },
    onError: (err) => {
      console.log(err);
    },
  });

  return (
    <form onSubmit={handleSubmit(mutate)} className="w-full">
      <div className="grid gap-4">
        <TextField
          id="email"
          type="email"
          label={t("email")}
          placeholder="john@example.com"
          wrapperClassName="mb-2"
          error={errors.email?.message}
          {...register("email")}
        />

        <TextField
          id="password"
          type="password"
          label={t("password")}
          placeholder="••••••••"
          wrapperClassName="mb-2"
          error={errors.password?.message}
          {...register("password")}
        />

        <div className="pt-2">
          <Button
            isPending={isPending}
            type="submit"
            isLoading={isSubmitting}
            fullWidth
          >
            {t("login")}
          </Button>
        </div>
      </div>
    </form>
  );
};

export default LoginForm;
