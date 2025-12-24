"use client";

import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { object, string, number } from "yup";
import { useTranslations } from "next-intl";

import TextField from "@/components/form-elements/TextField/TextField";
import NumberField from "@/components/form-elements/NumberField/NumberField";
import CustomSelect from "@/components/form-elements/Select";
import Button from "@/components/form-elements/Button/Button";

import { useMutation } from "@tanstack/react-query";
import request from "@/services/request";
import dynamic from "next/dynamic";

interface JobPostingFormProps {
  onSuccess: (data: any) => void;
}

const RichText = dynamic(
  () => import("@/components/form-elements/RichText/RichText"),
  {
    ssr: false,
  }
);

const JobPostingForm = ({ onSuccess }: JobPostingFormProps) => {
  const t = useTranslations();

  // Validation schema
  const schema = object().shape({
    name: string().required("Name is required"),
    description: string().required("Description is required"),
    deadline: number()
      .typeError("Deadline must be a number")
      .positive("Deadline must be positive")
      .required("Deadline is required"),
    deadline_type: string()
      .oneOf(["DAY", "WEEK", "MONTH"], "Invalid deadline type")
      .required("Deadline type is required"),
    visibility: string()
      .oneOf(["PUBLIC", "PRIVATE"], "Invalid visibility")
      .required("Visibility is required"),
  });

  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      name: "",
      description: "",
      deadline: "",
      deadline_type: "MONTH",
      visibility: "PUBLIC",
    },
  });

  const { mutate, isPending } = useMutation({
    mutationFn: (data) => request.post("/jobs/create", data),
    onSuccess,
  });

  return (
    <form onSubmit={handleSubmit(mutate)} className="w-full">
      <div className="grid gap-6">
        {/* Name */}
        <TextField
          id="name"
          label={t("name")}
          placeholder={t("enter_name")}
          error={errors.name?.message}
          {...register("name")}
        />

        {/* Description (Rich Text) */}
        <Controller
          name="description"
          control={control}
          render={({ field }) => (
            <RichText
              id="description"
              label={t("description")}
              value={field.value}
              onChange={field.onChange}
              error={errors.description?.message}
              placeholder={t("enter_description")}
            />
          )}
        />

        {/* Deadline + DeadlineType in one row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Controller
            name="deadline"
            control={control}
            render={({ field }) => (
              <NumberField
                id="deadline"
                label={t("deadline")}
                placeholder="12"
                error={errors.deadline?.message}
                {...field}
              />
            )}
          />

          <Controller
            name="deadline_type"
            control={control}
            render={({ field }) => (
              <CustomSelect
                id="deadline_type"
                label={t("deadline_type")}
                options={[
                  { label: t("day"), value: "DAY" },
                  { label: t("week"), value: "WEEK" },
                  { label: t("month"), value: "MONTH" },
                ]}
                error={errors.deadline_type?.message}
                {...field}
              />
            )}
          />
        </div>

        {/* Visibility */}
        <Controller
          name="visibility"
          control={control}
          render={({ field }) => (
            <CustomSelect
              id="visibility"
              label={t("visibility")}
              options={[
                { label: t("public"), value: "PUBLIC" },
                { label: t("private"), value: "PRIVATE" },
              ]}
              error={errors.visibility?.message}
              {...field}
            />
          )}
        />

        {/* Submit */}
        <div>
          <Button
            type="submit"
            fullWidth
            isPending={isPending}
            isLoading={isSubmitting}
          >
            {t("create")}
          </Button>
        </div>
      </div>
    </form>
  );
};

export default JobPostingForm;
