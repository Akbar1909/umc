"use client";
import React, { useState, useCallback } from "react";
import { Controller, useForm, useFieldArray } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useTranslations } from "next-intl";
import TextField from "@/components/form-elements/TextField";
import Textarea from "@/components/form-elements/Textarea";
import Button from "@/components/form-elements/Button";
import NumberField from "@/components/form-elements/NumberField";
import Select from "@/components/form-elements/Select";
import { useMutation } from "@tanstack/react-query";
import request from "@/services/request";
import { notify } from "@/components/Alert";
import { Plus, Trash2 } from "lucide-react";

const schema = yup.object().shape({
  firstName: yup.string().required("First name is required"),
  lastName: yup.string().required("Last name is required"),
  middleName: yup.string().nullable(),
  about: yup.string().nullable(),
  experience: yup
    .object()
    .shape({
      id: yup.number().nullable(),
      name: yup.string().nullable(),
      description: yup.string().nullable(),
      type: yup.string().nullable(),
    })
    .nullable(),
  skills: yup.array().of(
    yup.object().shape({
      id: yup.number().nullable(),
      description: yup.string().nullable(),
      experience: yup.number().nullable(),
      skill: yup
        .object()
        .shape({
          id: yup.number().nullable(),
          name: yup.string().nullable(),
          description: yup.string().nullable(),
        })
        .nullable()
        .test("skill-required", "Skill name is required", function (value) {
          // Only validate if the skill object exists
          if (!value) return true;
          return !!value.name;
        }),
      freelancerId: yup.number().nullable(),
    })
  ),
  level: yup
    .object()
    .shape({
      id: yup.number().nullable(),
      name: yup.string().nullable(),
      description: yup.string().nullable(),
      type: yup.string().nullable(),
    })
    .nullable(),
  category: yup
    .object()
    .shape({
      id: yup.number().nullable(),
      name: yup.string().nullable(),
      description: yup.string().nullable(),
      type: yup.string().nullable(),
    })
    .nullable(),
  portfolioLink: yup.string().url("Must be a valid URL").nullable(),
  averageRate: yup.number().min(0, "Rate must be positive").nullable(),
  rateCurrency: yup
    .string()
    .oneOf(["UZS", "USD", "EUR"], "Invalid currency")
    .default("UZS"),
  typeOfEmployment: yup
    .object()
    .shape({
      id: yup.number().nullable(),
      name: yup.string().nullable(),
      description: yup.string().nullable(),
      type: yup.string().nullable(),
    })
    .nullable(),
});

const FreelancerForm = () => {
  const t = useTranslations();

  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onBlur",
    shouldUnregister: false,
    defaultValues: {
      firstName: "",
      lastName: "",
      middleName: "",
      about: "",
      experience: null,
      skills: [{}],
      level: null,
      category: null,
      portfolioLink: "",
      averageRate: null,
      rateCurrency: "UZS",
      typeOfEmployment: null,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "skills",
    shouldUnregister: false,
  });

  const { mutate, isPending } = useMutation({
    mutationFn: (data: any) => {
      // Transform data to match API structure
      const payload = {
        firstName: data.firstName,
        lastName: data.lastName,
        middleName: data.middleName || null,
        about: data.about || null,
        experience: data.experience || null,
        skills: data.skills || [],
        level: data.level || null,
        category: data.category || null,
        portfolioLink: data.portfolioLink || null,
        averageRate: data.averageRate || null,
        rateCurrency: data.rateCurrency || "UZS",
        typeOfEmployment: data.typeOfEmployment || null,
      };
      return request.post("/api/freelancers/create", payload);
    },
    onSuccess: () => {
      notify.success("Freelancer profile created successfully");
    },
    onError: (e: any) => {
      notify.error(e?.message || "Failed to create freelancer profile");
    },
  });

  const onSubmit = (data: any) => {
    mutate(data);
  };

  // Mock options - replace with actual API calls
  const experienceOptions = [
    { value: 1, label: "Beginner" },
    { value: 2, label: "Intermediate" },
    { value: 3, label: "Advanced" },
    { value: 4, label: "Expert" },
  ];

  const levelOptions = [
    { value: 1, label: "Junior" },
    { value: 2, label: "Mid-level" },
    { value: 3, label: "Senior" },
  ];

  const categoryOptions = [
    { value: 1, label: "Web Development" },
    { value: 2, label: "Mobile Development" },
    { value: 3, label: "Design" },
    { value: 4, label: "Marketing" },
  ];

  const skillOptions = [
    { value: 1, label: "JavaScript" },
    { value: 2, label: "React" },
    { value: 3, label: "Node.js" },
    { value: 4, label: "Python" },
  ];

  const employmentOptions = [
    { value: 1, label: "Full-time" },
    { value: 2, label: "Part-time" },
    { value: 3, label: "Contract" },
    { value: 4, label: "Freelance" },
  ];

  const currencyOptions = [
    { value: "UZS", label: "UZS" },
    { value: "USD", label: "USD" },
    { value: "EUR", label: "EUR" },
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full">
      <div className="grid gap-6">
        {/* Personal Information */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">
            {t("Personal Information") || "Personal Information"}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <TextField
              id="firstName"
              label={t("First Name") || "First Name"}
              placeholder="John"
              wrapperClassName="mb-2"
              error={errors.firstName?.message}
              {...register("firstName")}
            />

            <TextField
              id="middleName"
              label={t("Middle Name") || "Middle Name"}
              placeholder="Michael"
              wrapperClassName="mb-2"
              error={errors.middleName?.message}
              {...register("middleName")}
            />

            <TextField
              id="lastName"
              label={t("Last Name") || "Last Name"}
              placeholder="Doe"
              wrapperClassName="mb-2"
              error={errors.lastName?.message}
              {...register("lastName")}
            />
          </div>

          <Textarea
            id="about"
            label={t("About") || "About"}
            placeholder={
              t("Tell us about yourself") || "Tell us about yourself"
            }
            rows={4}
            wrapperClassName="mb-2"
            error={errors.about?.message}
            {...register("about")}
          />
        </div>

        {/* Professional Information */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">
            {t("Professional Information") || "Professional Information"}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Controller
              name="experience"
              control={control}
              render={({ field }) => (
                <Select
                  id="experience"
                  label={t("Experience") || "Experience"}
                  options={experienceOptions}
                  placeholder={
                    t("Select experience level") || "Select experience level"
                  }
                  value={
                    experienceOptions.find(
                      (opt) => opt.value === field.value?.id
                    ) || null
                  }
                  onChange={(selected) => {
                    field.onChange(
                      selected
                        ? {
                            id: selected.value,
                            name: selected.label,
                            description: "",
                            type: "SPECIALISATIONS",
                          }
                        : null
                    );
                  }}
                  error={errors.experience?.message}
                />
              )}
            />

            <Controller
              name="level"
              control={control}
              render={({ field }) => (
                <Select
                  id="level"
                  label={t("Level") || "Level"}
                  options={levelOptions}
                  placeholder={t("Select level") || "Select level"}
                  value={
                    levelOptions.find((opt) => opt.value === field.value?.id) ||
                    null
                  }
                  onChange={(selected) => {
                    field.onChange(
                      selected
                        ? {
                            id: selected.value,
                            name: selected.label,
                            description: "",
                            type: "SPECIALISATIONS",
                          }
                        : null
                    );
                  }}
                  error={errors.level?.message}
                />
              )}
            />

            <Controller
              name="category"
              control={control}
              render={({ field }) => (
                <Select
                  id="category"
                  label={t("Category") || "Category"}
                  options={categoryOptions}
                  placeholder={t("Select category") || "Select category"}
                  value={
                    categoryOptions.find(
                      (opt) => opt.value === field.value?.id
                    ) || null
                  }
                  onChange={(selected) => {
                    field.onChange(
                      selected
                        ? {
                            id: selected.value,
                            name: selected.label,
                            description: "",
                            type: "SPECIALISATIONS",
                          }
                        : null
                    );
                  }}
                  error={errors.category?.message}
                />
              )}
            />

            <Controller
              name="typeOfEmployment"
              control={control}
              render={({ field }) => (
                <Select
                  id="typeOfEmployment"
                  label={t("Type of Employment") || "Type of Employment"}
                  options={employmentOptions}
                  placeholder={
                    t("Select employment type") || "Select employment type"
                  }
                  value={
                    employmentOptions.find(
                      (opt) => opt.value === field.value?.id
                    ) || null
                  }
                  onChange={(selected) => {
                    field.onChange(
                      selected
                        ? {
                            id: selected.value,
                            name: selected.label,
                            description: "",
                            type: "SPECIALISATIONS",
                          }
                        : null
                    );
                  }}
                  error={errors.typeOfEmployment?.message}
                />
              )}
            />
          </div>
        </div>

        {/* Skills */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 flex-1">
              {t("Skills") || "Skills"}
            </h3>
            <Button
              type="button"
              variant="outline"
              size="small"
              startIcon={<Plus className="w-4 h-4" />}
              onClick={() => append({})}
            >
              {t("Add Skill") || "Add Skill"}
            </Button>
          </div>

          {fields.map((field, index) => (
            <div
              key={field.id}
              className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 border rounded-lg bg-gray-50"
            >
              <Controller
                name={`skills.${index}.skill`}
                control={control}
                render={({ field: skillField }) => (
                  <Select
                    id={`skill-${index}`}
                    label={t("Skill") || "Skill"}
                    options={skillOptions}
                    placeholder={t("Select skill") || "Select skill"}
                    value={[]}
                    onChange={(selected) => {
                      skillField.onChange(
                        selected
                          ? {
                              id: selected.value,
                              name: selected.label,
                              description: "",
                            }
                          : null
                      );
                    }}
                    error={errors.skills?.[index]?.skill?.message}
                  />
                )}
              />

              <Controller
                name={`skills.${index}.experience`}
                control={control}
                render={({ field: expField }) => (
                  <NumberField
                    id={`experience-${index}`}
                    label={t("Years of Experience") || "Years of Experience"}
                    placeholder="0"
                    thousandSeparator={false}
                    error={errors.skills?.[index]?.experience?.message}
                    {...expField}
                  />
                )}
              />

              <div className="flex items-end">
                <Button
                  type="button"
                  variant="danger"
                  size="small"
                  startIcon={<Trash2 className="w-4 h-4" />}
                  onClick={(e) => {
                    remove(index);
                  }}
                  className="w-full"
                >
                  {t("Remove") || "Remove"}
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Rate & Portfolio */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">
            {t("Rate & Portfolio") || "Rate & Portfolio"}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="grid grid-cols-2 gap-4">
              <Controller
                name="averageRate"
                control={control}
                render={({ field }) => (
                  <NumberField
                    id="averageRate"
                    label={t("Average Rate") || "Average Rate"}
                    placeholder="0"
                    thousandSeparator={true}
                    error={errors.averageRate?.message}
                    {...field}
                  />
                )}
              />

              <Controller
                name="rateCurrency"
                control={control}
                render={({ field }) => (
                  <Select
                    id="rateCurrency"
                    label={t("Currency") || "Currency"}
                    options={currencyOptions}
                    placeholder={t("Select currency") || "Select currency"}
                    value={
                      currencyOptions.find(
                        (opt) => opt.value === field.value
                      ) || null
                    }
                    onChange={(selected) => {
                      field.onChange(selected?.value || "UZS");
                    }}
                    error={errors.rateCurrency?.message}
                  />
                )}
              />
            </div>

            <TextField
              id="portfolioLink"
              label={t("Portfolio Link") || "Portfolio Link"}
              placeholder="https://portfolio.example.com"
              wrapperClassName="mb-2"
              error={errors.portfolioLink?.message}
              {...register("portfolioLink")}
            />
          </div>
        </div>
      </div>
    </form>
  );
};

export default FreelancerForm;
