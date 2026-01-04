import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useState,
} from "react";
import { Controller, useForm } from "react-hook-form";
import { mixed, object } from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  Briefcase,
  DollarSign,
  FileText,
  Instagram,
  Mail,
  MapPin,
  Phone,
  TrendingUp,
  User,
  Users,
} from "lucide-react";
import { useTranslations } from "next-intl";

import TextField from "@/components/form-elements/TextField";
import Textarea from "@/components/form-elements/Textarea";
import NumberField from "@/components/form-elements/NumberField";
import MaskedField from "@/components/form-elements/MaskedField";
import Select from "@/components/form-elements/Select";
import Show from "@/components/Show";
import Avatar from "@/components/Avatar";
import useAppValidations from "@/hook/helpers/useAppValidations";
import { cleanPhoneNumber, formatWithSpaces } from "@/utils/common";
import useCreateUserAttachment from "@/hook/endpoints/userAttachments/useCreateUserAttachment";
import { notify } from "@/components/Alert/Alert";

import type { BloggerFormValues, ProfileFormHandle } from "./types";
import useGetUserFullInfo from "@/hook/endpoints/user/useGetUserFullInfo";

type Props = {
  user: any;
  isEditing: boolean;
  disabled?: boolean;
  onSubmit: (values: BloggerFormValues) => void;
};

export const BloggerForm = forwardRef<ProfileFormHandle, Props>(
  ({ isEditing, disabled, onSubmit }, ref) => {
    const t = useTranslations();
    const { getStringValidation } = useAppValidations();

    const { blogger, user } = useGetUserFullInfo();
    const createUserAttachmentMutation = useCreateUserAttachment();
    const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(
      null
    );
    const [savedUserAttachmentId, setSavedUserAttachmentId] = useState<
      number | null
    >(null);

    const onAvatarUploaded = useCallback(
      async ({ attachment, previewUrl }: any) => {
        try {
          const res = await createUserAttachmentMutation.mutateAsync({
            attachmentId: attachment.id,
          });
          setSavedUserAttachmentId(res?.data?.id ?? null);
          if (previewUrl) setAvatarPreviewUrl(previewUrl);

          notify.success(
            "Saved",
            res?.result?.massage || res?.result?.message || "Avatar saved"
          );
        } catch (e: any) {
          notify.error("Save failed", e?.message || "Could not save avatar");
        }
      },
      [createUserAttachmentMutation]
    );

    // Repo has JS type-checking enabled; these JS components otherwise get overly-strict inferred prop requirements.
    const TextareaAny = Textarea as any;
    const NumberFieldAny = NumberField as any;
    const SelectAny = Select as any;

    const validationSchema = useMemo(
      () =>
        object().shape({
          name: getStringValidation(),
          email: getStringValidation(),
          mainPhoneNumber: getStringValidation(),
          // these can come as numbers from NumberField, so we validate as mixed()
          followers_count: mixed().required(),
          average_reach: mixed().required(),
          placement_price: mixed().required(),
          instagram_url: getStringValidation(),
          category: mixed().nullable(),
          audience_geo: getStringValidation(),
          about_channel: getStringValidation(),
          about_self: getStringValidation(),
        }),
      [getStringValidation]
    );

    const defaultValues = useMemo(
      () => ({
        name: blogger?.name,
        email: user?.email || "",
        mainPhoneNumber: cleanPhoneNumber(user?.mainPhoneNumber || ""),
        instagram_url: blogger?.instagram_url || "",
        followers_count: blogger?.followers_count || "",
        average_reach: blogger?.average_reach || "",
        placement_price: blogger?.placement_price || "",
        category: blogger?.category || null,
        audience_geo: blogger?.audience_geo || "",
        about_channel: blogger?.about_channel || "",
        about_self: blogger?.about_self || "",
      }),
      [blogger, user]
    );

    const {
      register,
      control,
      handleSubmit,
      reset,
      formState: { errors },
    } = useForm<any>({
      defaultValues,
      resolver: yupResolver(validationSchema),
    });

    useEffect(() => {
      reset(defaultValues);
    }, [defaultValues, reset]);

    const submit = handleSubmit((values) => {
      // `name` is currently UI-only (avoid sending unknown fields to backend).
      // If backend supports updating name, we can include it in payload later.

      onSubmit(values as BloggerFormValues);
    });

    useImperativeHandle(
      ref,
      () => ({
        submit: () => submit(),
        reset: () => reset(defaultValues),
      }),
      [defaultValues, reset, submit]
    );

    return (
      <form onSubmit={submit} className="space-y-8">
        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-6 bg-white rounded-2xl shadow-sm p-6">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 pb-3 border-b border-slate-100">
              <User className="w-5 h-5 text-blue-600" />
              {t("Contact Information")}
            </h2>

            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <Avatar
                  size={88}
                  editable={isEditing}
                  disabled={disabled || createUserAttachmentMutation.isPending}
                  previewUrl={
                    avatarPreviewUrl ||
                    (user as any)?.photoUrl?.url ||
                    (user as any)?.photoUrl ||
                    (user as any)?.avatarUrl ||
                    (user as any)?.avatar?.url ||
                    null
                  }
                  alt={
                    user?.username ? `${user.username} avatar` : "User avatar"
                  }
                  onUploaded={onAvatarUploaded}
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
                  {savedUserAttachmentId ? (
                    <div className="mt-1 text-xs text-slate-600">
                      Saved ID:{" "}
                      <span className="font-semibold">
                        {savedUserAttachmentId}
                      </span>
                    </div>
                  ) : null}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 text-sm font-medium text-slate-600 mb-2">
                  <User className="w-4 h-4" />
                  <span>{t("Name")}</span>
                </div>
                {isEditing ? (
                  <TextField
                    type="text"
                    placeholder={t("@username")}
                    error={errors?.name?.message as string}
                    {...register("name")}
                  />
                ) : (
                  <p className="text-slate-800 px-4 py-2 bg-slate-50 rounded-lg">
                    {blogger?.name || "-"}
                  </p>
                )}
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
                        readOnly
                        disabled={disabled}
                        variant="phone-number"
                        id={field.name}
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

              <div>
                <div className="flex items-center gap-2 text-sm font-medium text-slate-600 mb-2">
                  <Instagram className="w-4 h-4" />
                  <span>{t("Instagram URL")}</span>
                </div>
                {isEditing ? (
                  <TextField
                    type="url"
                    disabled={disabled}
                    placeholder={t("Enter instagram url")}
                    error={errors?.instagram_url?.message as string}
                    {...register("instagram_url")}
                  />
                ) : blogger?.instagram_url ? (
                  <a
                    href={blogger.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-700 px-4 py-2 bg-slate-50 rounded-lg block truncate"
                  >
                    {blogger.instagram_url}
                  </a>
                ) : (
                  <p className="text-slate-800 px-4 py-2 bg-slate-50 rounded-lg">
                    -
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-6 bg-white rounded-2xl shadow-sm p-6">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 pb-3 border-b border-slate-100">
              <TrendingUp className="w-5 h-5 text-blue-600" />
              {t("Channel Statistics")}
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <Show when={!isEditing}>
                <div className="bg-linear-to-br from-blue-50 to-blue-100 p-4 rounded-xl">
                  <Users className="w-8 h-8 text-blue-600 mb-2" />
                  <p className="text-sm text-slate-600 mb-1">
                    {t("Followers")}
                  </p>
                  <p className="text-2xl font-bold text-slate-800">
                    {formatWithSpaces(blogger?.followers_count)}
                  </p>
                </div>
              </Show>

              <Show when={isEditing}>
                <div className="flex flex-col">
                  <span className="flex items-center gap-2 text-sm font-medium text-slate-600 mb-2">
                    {t("Followers")}
                  </span>
                  <Controller
                    name="followers_count"
                    control={control}
                    render={({ field }) => (
                      <NumberFieldAny
                        {...field}
                        disabled={disabled}
                        error={errors?.followers_count?.message as string}
                        thousandSeparator={true}
                        placeholder={t("Enter followers count")}
                      />
                    )}
                  />
                </div>
              </Show>

              <Show when={!isEditing}>
                <div className="bg-linear-to-br from-green-50 to-green-100 p-4 rounded-xl">
                  <TrendingUp className="w-8 h-8 text-green-600 mb-2" />
                  <p className="text-sm text-slate-600 mb-1">
                    {t("Avg. Reach")}
                  </p>
                  <p className="text-2xl font-bold text-slate-800">
                    {formatWithSpaces(blogger?.average_reach)}
                  </p>
                </div>
              </Show>

              <Show when={isEditing}>
                <div className="flex flex-col">
                  <span className="flex items-center gap-2 text-sm font-medium text-slate-600 mb-2">
                    {t("Avg. Reach")}
                  </span>
                  <Controller
                    name="average_reach"
                    control={control}
                    render={({ field }) => (
                      <NumberFieldAny
                        {...field}
                        disabled={disabled}
                        error={errors?.average_reach?.message as string}
                        thousandSeparator={true}
                        placeholder={t("Enter avg.reach")}
                      />
                    )}
                  />
                </div>
              </Show>

              <Show when={!isEditing}>
                <div className="bg-linear-to-br from-purple-50 to-purple-100 p-4 rounded-xl col-span-2">
                  <DollarSign className="w-8 h-8 text-purple-600 mb-2" />
                  <p className="text-sm text-slate-600 mb-1">
                    {t("Placement Price")}
                  </p>
                  <p className="text-2xl font-bold text-slate-800">
                    ${formatWithSpaces(blogger?.placement_price, "-", 2)}
                  </p>
                </div>
              </Show>

              <Show when={isEditing}>
                <div className="flex flex-col col-span-2">
                  <span className="flex items-center gap-2 text-sm font-medium text-slate-600 mb-2">
                    {t("Placement Price")}
                  </span>
                  <Controller
                    name="placement_price"
                    control={control}
                    render={({ field }) => (
                      <NumberFieldAny
                        {...field}
                        disabled={disabled}
                        error={errors?.placement_price?.message as string}
                        thousandSeparator={true}
                        placeholder={t("Enter price")}
                      />
                    )}
                  />
                </div>
              </Show>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 pb-3 border-b border-slate-100 mb-4">
            <Briefcase className="w-5 h-5 text-blue-600" />
            {t("Category")}
          </h2>

          <Show when={isEditing}>
            <Controller
              control={control}
              name="category"
              render={({ field }) => (
                <SelectAny
                  options={[]}
                  placeholder={t("Choose a category")}
                  value={field.value}
                  onChange={field.onChange}
                  disabled={disabled}
                />
              )}
            />
          </Show>

          <Show when={!isEditing}>
            <p className="text-slate-700 px-4 py-3 bg-slate-50 rounded-lg">
              {user?.category?.label || user?.category?.name || "-"}
            </p>
          </Show>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 pb-3 border-b border-slate-100 mb-4">
            <MapPin className="w-5 h-5 text-blue-600" />
            {t("Audience Geography")}
          </h2>
          {isEditing ? (
            <TextField
              disabled={disabled}
              error={errors?.audience_geo?.message as string}
              type="text"
              {...register("audience_geo")}
            />
          ) : (
            <p className="text-slate-700 px-4 py-3 bg-slate-50 rounded-lg">
              {blogger?.audience_geo || "-"}
            </p>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 pb-3 border-b border-slate-100 mb-4">
            <FileText className="w-5 h-5 text-blue-600" />
            {t("About Channel")}
          </h2>
          {isEditing ? (
            <TextareaAny
              rows={4}
              disabled={disabled}
              error={errors?.about_channel?.message as string}
              placeholder={t("Enter about channel")}
              {...register("about_channel")}
            />
          ) : (
            <p className="text-slate-700 px-4 py-3 bg-slate-50 rounded-lg leading-relaxed">
              {blogger?.about_channel || "-"}
            </p>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 pb-3 border-b border-slate-100 mb-4">
            <User className="w-5 h-5 text-blue-600" />
            {t("About Me")}
          </h2>
          {isEditing ? (
            <TextareaAny
              disabled={disabled}
              error={errors?.about_self?.message as string}
              placeholder={t("Enter about yourself")}
              {...register("about_self")}
            />
          ) : (
            <p className="text-slate-700 px-4 py-3 bg-slate-50 rounded-lg leading-relaxed">
              {blogger?.about_self || "-"}
            </p>
          )}
        </div>
      </form>
    );
  }
);

BloggerForm.displayName = "BloggerForm";
