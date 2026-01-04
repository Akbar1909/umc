"use client";
import React, { useEffect } from "react";
import {
  Calendar,
  X,
  Save,
  FileText,
  Globe,
  Link,
  DollarSign,
  Tag,
  Briefcase,
} from "lucide-react";
import { useTranslations } from "next-intl";
import Button from "@/components/form-elements/Button";
import TextField from "@/components/form-elements/TextField";
import { Controller, useForm, useWatch } from "react-hook-form";
import Select from "@/components/form-elements/Select";
import RichText from "@/components/form-elements/RichText";
import useAppValidations from "@/hook/helpers/useAppValidations";
import { array, mixed, object } from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import FileUploader from "@/components/FileUploader";
import type { AttachmentDto } from "@/services/attachments/api";
import type { UseMutationResult } from "@tanstack/react-query";

interface OrderFormProps {
  title: string;
  mutationResult: UseMutationResult;
}

const OrderForm = ({ title, mutationResult }: OrderFormProps) => {
  const t = useTranslations();

  const { getStringValidation, getSelectValidation, getNumberValidation } =
    useAppValidations();

  const isFullTimeEmployment = (employmentType: any) =>
    String(employmentType?.value ?? employmentType) === "FULL time";

  const schema = object().shape({
    title: getStringValidation(),
    description: getStringValidation(),
    employment_type: getSelectValidation(),
    amount: getNumberValidation(),
    category: mixed().nullable().notRequired().default(null),
    deadline: mixed()
      .nullable()
      .when("employment_type", (employmentType) =>
        isFullTimeEmployment(employmentType)
          ? mixed().nullable().notRequired()
          : getSelectValidation()
      ),
    deadline_type: mixed()
      .nullable()
      .when("employment_type", (employmentType) =>
        isFullTimeEmployment(employmentType)
          ? mixed().nullable().notRequired()
          : getSelectValidation()
      ),
    visibility: getSelectValidation(),
    attachments: array().max(1, "Only 1 attachment is allowed").default([]),
  });

  const getOptionLabel = (opt: any) => String(opt?.label ?? "");
  const getOptionValue = (opt: any) => String(opt?.value ?? "");

  const {
    handleSubmit,
    formState: { errors },
    register,
    control,
    setValue,
  } = useForm<any>({
    resolver: yupResolver(schema),
    defaultValues: {
      attachments: [] as AttachmentDto[],
      category: null,
      employment_type: null,
    },
  });

  const { mutate, isPending } = mutationResult;

  const employmentType = useWatch({ control, name: "employment_type" });
  const isFullTime = isFullTimeEmployment(employmentType);

  useEffect(() => {
    if (!isFullTime) return;
    setValue("deadline", null, { shouldValidate: true });
    setValue("deadline_type", null, { shouldValidate: true });
  }, [isFullTime, setValue]);

  const onSubmit = handleSubmit((values: any) => {
    const {
      attachments = [],
      deadline,
      deadline_type,
      visibility,
      category,
      employment_type,
      ...rest
    } = values || {};

    const employmentTypeValue = employment_type?.value;
    const fullTime = employmentTypeValue === "FULL time";

    const body: any = {
      ...rest,
      status: "DRAFT",
      employment_type: employmentTypeValue,
      category: category?.value ?? null,
      visibility: visibility?.value,
      // send ids to backend (typically expected); form still stores full DTOs
      attachments: (attachments as AttachmentDto[]).map((a) => a.id),
    };

    if (!fullTime) {
      body.deadline = deadline?.value;
      body.deadline_type = deadline_type?.value;
    }

    mutate(body);
  });

  return (
    <form onSubmit={onSubmit} className="bg-white rounded-2xl">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-slate-800">{title}</h2>
        <button
          onClick={() => {}}
          className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <X className="w-5 h-5 text-slate-600" />
        </button>
      </div>

      <div className="space-y-6">
        {/* Title */}
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-2">
            <span>
              <FileText className="w-4 h-4" />
            </span>
            <span> {t("Title")}</span>
          </div>
          <TextField
            type="text"
            {...register("title")}
            placeholder={t("Enter order title...")}
            error={errors?.title?.message ? String(errors.title.message) : ""}
          />
        </div>

        {/* Description */}
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-2">
            <span>
              <FileText className="w-4 h-4" />
            </span>
            <span>{t("Description")}</span>
          </div>
          <Controller
            control={control}
            name="description"
            render={({ field }) => (
              <RichText
                {...field}
                error={
                  errors?.description?.message
                    ? String(errors.description.message)
                    : ""
                }
                placeholder={t("Enter order description...")}
              />
            )}
          />
        </div>

        {/* Employment type + Amount */}
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-2">
              <span>
                <Briefcase className="w-4 h-4" />
              </span>
              <span>{t("Employment type")}</span>
            </div>
            <Controller
              name="employment_type"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  id="employment_type"
                  label=""
                  helperText=""
                  className=""
                  wrapperClassName=""
                  getOptionLabel={getOptionLabel}
                  getOptionValue={getOptionValue}
                  error={errors?.employment_type?.message}
                  placeholder={t("Employment type")}
                  options={[
                    { label: "FULL time", value: "FULL time" },
                    { label: "ONe project", value: "one project" },
                  ]}
                />
              )}
            />
          </div>

          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-2">
              <span>
                <DollarSign className="w-4 h-4" />
              </span>
              <span>{t("Amount")}</span>
            </div>
            <TextField
              type="text"
              inputMode="decimal"
              {...register("amount")}
              placeholder={t("Enter amount...")}
              error={
                errors?.amount?.message ? String(errors.amount.message) : ""
              }
            />
          </div>
        </div>

        {/* Category */}
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-2">
            <span>
              <Tag className="w-4 h-4" />
            </span>
            <span>{t("Category")}</span>
          </div>
          <Controller
            name="category"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                id="category"
                label=""
                helperText=""
                className=""
                wrapperClassName=""
                getOptionLabel={getOptionLabel}
                getOptionValue={getOptionValue}
                error={errors?.category?.message}
                placeholder={t("Category")}
                options={[]}
              />
            )}
          />
        </div>

        {/* Deadline and Type */}
        {!isFullTime ? (
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-2">
                <span>
                  <Calendar className="w-4 h-4" />
                </span>
                {t("Deadline")}
              </div>
              <div className="flex items-center gap-x-2">
                <Controller
                  name="deadline"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      id="deadline"
                      label=""
                      helperText=""
                      className=""
                      wrapperClassName=""
                      getOptionLabel={getOptionLabel}
                      getOptionValue={getOptionValue}
                      error={errors?.deadline?.message}
                      placeholder={t("Deadline")}
                      options={[
                        {
                          label: 1,
                          value: 1,
                        },
                        {
                          label: 2,
                          value: 2,
                        },
                      ]}
                    />
                  )}
                />
                <Controller
                  name="deadline_type"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      id="deadline_type"
                      label=""
                      helperText=""
                      className=""
                      wrapperClassName=""
                      getOptionLabel={getOptionLabel}
                      getOptionValue={getOptionValue}
                      error={errors?.deadline_type?.message}
                      placeholder={t("Deadline type")}
                      options={[
                        {
                          label: t("Day"),
                          value: "DAY",
                        },
                        {
                          label: t("Week"),
                          value: "WEEK",
                        },
                        {
                          label: t("Month"),
                          value: "MONTH",
                        },
                        {
                          label: t("Year"),
                          value: "YEAR",
                        },
                      ]}
                    />
                  )}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-2">
                <span>
                  {" "}
                  <Globe className="w-4 h-4" />
                </span>
                <span>{t("Visibility")}</span>
              </div>
              <Controller
                name="visibility"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    id="visibility"
                    label=""
                    helperText=""
                    className=""
                    wrapperClassName=""
                    getOptionLabel={getOptionLabel}
                    getOptionValue={getOptionValue}
                    error={errors?.visibility?.message}
                    placeholder={t("Visibility")}
                    options={[
                      {
                        label: t("Public"),
                        value: "PUBLIC",
                      },
                    ]}
                  />
                )}
              />
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-2">
              <span>
                {" "}
                <Globe className="w-4 h-4" />
              </span>
              <span>{t("Visibility")}</span>
            </div>
            <Controller
              name="visibility"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  id="visibility"
                  label=""
                  helperText=""
                  className=""
                  wrapperClassName=""
                  getOptionLabel={getOptionLabel}
                  getOptionValue={getOptionValue}
                  error={errors?.visibility?.message}
                  placeholder={t("Visibility")}
                  options={[
                    {
                      label: t("Public"),
                      value: "PUBLIC",
                    },
                  ]}
                />
              )}
            />
          </div>
        )}

        {/* Attachment */}
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-2">
            <span>
              <Link className="w-4 h-4" />
            </span>
            <span>{t("Attachment")}</span>
          </div>
          <FileUploader<any>
            name="attachments"
            control={control as any}
            type="DOCUMENT"
            maxFiles={1}
          />
          {errors?.attachments?.message ? (
            <div className="mt-2 text-sm text-red-600">
              {String(errors.attachments.message)}
            </div>
          ) : null}
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            className="px-6 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 font-medium transition-colors"
          >
            {t("Cancel")}
          </button>

          <Button
            isPending={isPending}
            type="submit"
            startIcon={<Save className="w-4 h-4" />}
          >
            {t("Create order")}
          </Button>
        </div>
      </div>
    </form>
  );
};

export default OrderForm;
