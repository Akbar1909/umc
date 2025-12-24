// ...existing code...
import React from "react";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useTranslations } from "next-intl";
import clsx from "clsx";
import TextField from "@/components/form-elements/TextField";
import Textarea from "@/components/form-elements/Textarea";
import Button from "@/components/form-elements/Button";
import NumberField from "@/components/form-elements/NumberField";
import { useMutation } from "@tanstack/react-query";
import request from "@/services/request";
import { removeSpaces } from "@/utils";

const instagramRegex =
  /^(https?:\/\/)?(www\.)?instagram\.com\/[A-Za-z0-9._%-]+\/?$/;

const schema = yup.object().shape({
  instagram_url: yup
    .string()
    .required("Instagram URL is required")
    .matches(instagramRegex, "Enter a valid Instagram URL"),
  category: yup.string().required("Category is required"),
  followers_count: yup
    .number()
    .typeError("Followers count must be a number")
    .integer("Followers count must be an integer")
    .min(0, "Must be 0 or greater")
    .required("Followers count is required"),
  average_reach: yup
    .number()
    .typeError("Average reach must be a number")
    .min(0, "Must be 0 or greater")
    .required("Average reach is required"),
  placement_price: yup
    .number()
    .typeError("Placement price must be a number")
    .min(0, "Must be 0 or greater")
    .required("Placement price is required"),
  audience_geo: yup.string().required("Audience geo is required"),
  about_channel: yup.string().max(1000, "Max 1000 characters").nullable(),
  about_self: yup.string().max(1000, "Max 1000 characters").nullable(),
});

const BloggerForm = () => {
  const t = useTranslations();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    control,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      instagram_url: "",
      category: "",
      followers_count: "",
      average_reach: "",
      placement_price: "",
      audience_geo: "",
      about_channel: "",
      about_self: "",
    },
  });

  const {mutate, isPending} = useMutation({
    mutationFn:(data)=>request.post("/registration/blogger", data),
    onSuccess:(res)=>{
     debugger;
    }
  })

  const onSubmit = (data) => {
    // replace with API call
    console.log("Blogger form submit:", data);
    mutate({
      ...data,
      average_reach:removeSpaces(data.average_reach,true),
      placement_price:removeSpaces(data.placement_price, true),
      followers_count:removeSpaces(data?.followers_count, true)
    })
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-2xl">
      <div className="grid grid-cols-1 gap-4">
        <TextField
          id="instagram_url"
          label={t("instagram_url") || "Instagram URL"}
          placeholder="https://instagram.com/your_profile"
          error={errors.instagram_url?.message}
          {...register("instagram_url")}
        />

        <TextField
          id="category"
          label={t("category") || "Category"}
          placeholder="e.g. Fashion, Tech"
          error={errors.category?.message}
          {...register("category")}
        />

        <Controller
          control={control}
          name="followers_count"
          render={({ field }) => {
            return (
              <NumberField
                id="followers_count"
                label={t("followers_count") || "Followers count"}
                error={errors.followers_count?.message}
                {...field}
              />
            );
          }}
        />

        <Controller
          control={control}
          name="average_reach"
          render={({ field }) => {
            return (
              <NumberField
                id="average_reach"
                label={t("average_reach") || "Average reach"}
                error={errors.average_reach?.message}
                {...field}
              />
            );
          }}
        />
        <Controller
          control={control}
          name="placement_price"
          render={({ field }) => {
            return (
              <NumberField
                id="placement_price"
                label={t("placement_price") || "Average reach"}
          
                error={errors.placement_price?.message}
                {...field}
              />
            );
          }}
        />



        <TextField
          id="audience_geo"
          label={t("audience_geo") || "Audience geo"}
          placeholder="e.g. US, UK"
          error={errors.audience_geo?.message}
          {...register("audience_geo")}
        />

        <Textarea
          id="about_channel"
          label={t("about_channel") || "About channel"}
          placeholder="Describe the channel"
          error={errors.about_channel?.message}
          maxLength={1000}
          showCount
          {...register("about_channel")}
        />

        <Textarea
          id="about_self"
          label={t("about_self") || "About yourself"}
          placeholder="Tell us about yourself"
          error={errors.about_self?.message}
          maxLength={1000}
          showCount
          {...register("about_self")}
        />

        <div >
          <Button
            type="submit"
            disabled={isSubmitting}
            isLoading={isPending}
            fullWidth
            className={clsx(
              "inline-flex items-center justify-center rounded-md px-4 py-2 text-white",
              "bg-primary hover:bg-primary-dark disabled:opacity-60"
            )}
          >
            {t("submit") || "Submit"}
          </Button>
        </div>
      </div>
    </form>
  );
};

export default BloggerForm;
// ...existing code...
