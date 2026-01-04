import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
} from "react";
import { Controller, useForm } from "react-hook-form";
import { object } from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { Building2, Calendar, Globe, Mail, Phone, User } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { useTranslations } from "next-intl";

import Avatar from "@/components/Avatar";
import TextField from "@/components/form-elements/TextField";
import Textarea from "@/components/form-elements/Textarea";
import NumberField from "@/components/form-elements/NumberField";
import MaskedField from "@/components/form-elements/MaskedField";
import useAppValidations from "@/hook/helpers/useAppValidations";
import { cleanPhoneNumber } from "@/utils/common";

import type { EmployerFormValues, ProfileFormHandle } from "./types";
import useGetUserFullInfo from "@/hook/endpoints/user/useGetUserFullInfo";
import { useMutation } from "@tanstack/react-query";
import request from "@/services/request";

type Props = {
  user: any;
  isEditing: boolean;
  disabled?: boolean;
  onSubmit: (body: EmployerFormValues) => void;
};

export const EmployerForm = forwardRef<ProfileFormHandle, Props>(
  ({ isEditing, disabled, onSubmit }, ref) => {
    const t = useTranslations();
    const { getStringValidation } = useAppValidations();

    const { employer, user } = useGetUserFullInfo();

    console.log(user);

    // Repo has JS type-checking enabled; these JS components otherwise get overly-strict inferred prop requirements.
    const TextareaAny = Textarea as any;
    const NumberFieldAny = NumberField as any;

    const validationSchema = object().shape({
      company_name: getStringValidation(),
      email: getStringValidation(),
      business_area: getStringValidation(),
      founded_year: getStringValidation(),
      registration_country: getStringValidation(),
      description: getStringValidation(),
    });

    const defaultValues = useMemo(
      () => ({
        email: user?.email || "",
        mainPhoneNumber: cleanPhoneNumber(user?.mainPhoneNumber || ""),
        company_name: employer?.company_name || "",
        business_area: employer?.business_area || "",
        founded_year: employer?.founded_year || "",
        registration_country: employer?.registration_country || "",
        description: employer?.description || "",
        budget_preference: employer?.budget_preference || "",
      }),
      [employer]
    );

    const {
      register,
      control,
      handleSubmit,
      reset,
      formState: { errors },
      setValue,
    } = useForm<any>({
      defaultValues,
      resolver: yupResolver(validationSchema),
    });

    useEffect(() => {
      reset(defaultValues);
    }, [defaultValues, reset]);

    const submit = handleSubmit((values) => {
      const body: EmployerFormValues = {
        company_name: values?.company_name,
        business_area: values?.business_area,
        founded_year: values?.founded_year,
        description: values?.description,
        registration_country: values?.registration_country,
        budget_preference: values?.budget_preference,
        logo: {
          id: values?.logo,
        },
      };

      onSubmit(body as EmployerFormValues);
    });

    useImperativeHandle(
      ref,
      () => ({
        submit: () => submit(),
        reset: () => reset(defaultValues),
      }),
      [defaultValues, reset, submit]
    );

    const {
      mutate: updateUserAttachment,
      isPending: isUpdatingUserAttachment,
    } = useMutation({
      mutationFn: (id: number) =>
        request.post(`/api/user-attachments`, {
          attachment: { id },
          user: { id: user?.id },
        }),
    });

    return (
      <form onSubmit={submit} className={twMerge("grid md:grid-cols-2 gap-8")}>
        <div className="space-y-6 bg-white rounded-2xl shadow-sm p-6">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 pb-3 border-b border-slate-100">
            <User className="w-5 h-5 text-blue-600" />
            {t("Personal Information")}
          </h2>

          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <Avatar
                size={88}
                editable={isEditing}
                disabled={disabled}
                isUploading={isUpdatingUserAttachment}
                onUploaded={({ response }) => {
                  const id = response?.data?.id;

                  setValue("logo", id);

                  updateUserAttachment(id);
                }}
                previewUrl={
                  (user as any)?.photoUrl?.url ||
                  (user as any)?.photoUrl ||
                  (user as any)?.avatarUrl ||
                  (user as any)?.avatar?.url ||
                  null
                }
                alt={user?.username ? `${user.username} avatar` : "User avatar"}
              />
              <div className="min-w-0">
                <div className="text-sm font-medium text-slate-800 truncate">
                  {user?.username || t("Profile")}
                </div>
                <div className="text-xs text-slate-500">
                  {isEditing
                    ? t("Click the camera icon to upload a new photo")
                    : t("Enable edit mode to change your photo")}
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-slate-600 mb-2">
                <Mail className="w-4 h-4" />
                <span>{t("Email Address")}</span>
              </div>
              {isEditing ? (
                <TextField
                  type="email"
                  readOnly
                  disabled={disabled}
                  placeholder={t("Enter email")}
                  {...register("email")}
                />
              ) : (
                <p className="text-slate-800 px-4 py-2 bg-slate-50 rounded-lg">
                  {user?.email || "-"}
                </p>
              )}
            </div>

            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-slate-600 mb-2">
                <Phone className="w-4 h-4" />
                <span>{t("Phone Number")}</span>
              </div>
              {isEditing ? (
                <Controller
                  name="mainPhoneNumber"
                  control={control}
                  render={({ field }) => (
                    <MaskedField
                      variant="phone-number"
                      id={field.name}
                      readOnly
                      disabled={disabled}
                      {...field}
                    />
                  )}
                />
              ) : (
                <p className="text-slate-800 px-4 py-2 bg-slate-50 rounded-lg">
                  {user?.mainPhoneNumber || "-"}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6 bg-white rounded-2xl shadow-sm p-6">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 pb-3 border-b border-slate-100">
            <Building2 className="w-5 h-5 text-blue-600" />
            {t("Company Information")}
          </h2>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-600 mb-2 block">
                {t("Company Name")}
              </label>
              {isEditing ? (
                <TextField
                  type="text"
                  disabled={disabled}
                  placeholder={t("Enter company name")}
                  {...register("company_name")}
                  error={errors?.company_name?.message as string}
                />
              ) : (
                <p className="text-slate-800 px-4 py-2 bg-slate-50 rounded-lg">
                  {employer?.company_name || "-"}
                </p>
              )}
            </div>

            <div>
              <label className="text-sm font-medium text-slate-600 mb-2 block">
                {t("Business Area")}
              </label>
              {isEditing ? (
                <TextField
                  type="text"
                  disabled={disabled}
                  placeholder={t("Enter business area")}
                  error={errors?.business_area?.message as string}
                  {...register("business_area")}
                />
              ) : (
                <p className="text-slate-800 px-4 py-2 bg-slate-50 rounded-lg">
                  {employer?.business_area || "-"}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="flex items-center gap-2 text-sm font-medium text-slate-600 mb-2">
                  <Calendar className="w-4 h-4" />
                  <span>{t("Founded")}</span>
                </div>
                {isEditing ? (
                  <Controller
                    control={control}
                    name="founded_year"
                    render={({ field }) => (
                      <NumberFieldAny
                        thousandSeparator={false}
                        disabled={disabled}
                        placeholder={t("Enter founded year")}
                        error={errors?.founded_year?.message as string}
                        {...field}
                      />
                    )}
                  />
                ) : (
                  <p className="text-slate-800 px-4 py-2 bg-slate-50 rounded-lg">
                    {employer?.founded_year || "-"}
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center gap-2 text-sm font-medium text-slate-600 mb-2">
                  <Globe className="w-4 h-4" />
                  <span>{t("Country")}</span>
                </div>
                {isEditing ? (
                  <TextField
                    type="text"
                    disabled={disabled}
                    placeholder={t("Enter country")}
                    error={errors?.registration_country?.message as string}
                    {...register("registration_country")}
                  />
                ) : (
                  <p className="text-slate-800 px-4 py-2 bg-slate-50 rounded-lg">
                    {employer?.registration_country || "-"}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="md:col-span-2 bg-white rounded-2xl shadow-sm p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-800 pb-3 border-b border-slate-100">
            {t("Description")}
          </h2>
          {isEditing ? (
            <TextareaAny
              placeholder={t("Enter description")}
              disabled={disabled}
              error={errors?.description?.message as string}
              {...register("description")}
            />
          ) : (
            <p className="text-slate-700 px-4 py-3 bg-slate-50 rounded-lg leading-relaxed">
              {employer?.description || "-"}
            </p>
          )}
        </div>
      </form>
    );
  }
);

EmployerForm.displayName = "EmployerForm";
