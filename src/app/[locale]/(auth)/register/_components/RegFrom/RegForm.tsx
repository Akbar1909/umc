import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { string, object } from "yup";
import { useTranslations } from "next-intl";
import TextField from "@/components/form-elements/TextField/TextField";
import MaskedField from "@/components/form-elements/MaskedField/MaskedField";
import Button from "@/components/form-elements/Button/Button";
import { useMutation } from "@tanstack/react-query";
import request from "@/services/request";
import { notify } from "@/components/Alert";

interface RegFormProps {
  onSuccess: ({ email }: { email: string }) => void;
}

const RegForm = ({ onSuccess }: RegFormProps) => {
  const t = useTranslations();

  const schema = object().shape({
    username: string()
      .required("Username is required")
      .min(3, "Username must be at least 3 characters")
      .max(30, "Username must be at most 30 characters"),
    password: string()
      .required("Password is required")
      .min(8, "Password must be at least 8 characters"),
    phoneNumber: string()
      .required("Phone number is required")
      .test("is-complete", "Phone number is incomplete", (value) => {
        return value ? !value.includes("_") : false;
      }),
    email: string()
      .required("Email is required")
      .email("Enter a valid email address"),
  });

  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      username: "akbar1",
      password: "123456789",
      phoneNumber: "998998026456",
      email: "akbarbobomurodov19092000@gmail.com",
    },
  });

  const { mutate, isPending } = useMutation({
    mutationFn: (data) => request.post("/auth/sign-in", data),
    onSuccess: (_, variables) => {
      onSuccess(variables?.email);
    },
    onError: (e) => {
      notify.error(e?.message);
    },
  });

  return (
    <form onSubmit={handleSubmit(mutate)} className="w-full">
      <div className="grid gap-4">
        <TextField
          id="username"
          label={t("username")}
          placeholder="johndoe"
          wrapperClassName="mb-2"
          error={errors.username?.message}
          {...register("username")}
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

        <Controller
          name="phoneNumber"
          control={control}
          render={({ field }) => (
            <MaskedField
              variant="phone-number"
              error={errors.phoneNumber?.message}
              id={field.name}
              label={t("phone_number")}
              {...field}
            />
          )}
        />

        <TextField
          id="email"
          type="email"
          label={t("email")}
          placeholder="john@example.com"
          wrapperClassName="mb-2"
          error={errors.email?.message}
          {...register("email")}
        />

        <div className="pt-2">
          <Button
            isPending={isPending}
            type="submit"
            isLoading={isSubmitting}
            fullWidth
          >
            {t("register")}
          </Button>
        </div>
      </div>
    </form>
  );
};

export default RegForm;
