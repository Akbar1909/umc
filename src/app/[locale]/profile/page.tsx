"use client";
import React, { useEffect, useState } from "react";
import {
  User,
  Building2,
  Calendar,
  Globe,
  DollarSign,
  Mail,
  Phone,
  Shield,
  Camera,
  Instagram,
  Users,
  TrendingUp,
  MapPin,
  FileText,
  Briefcase,
} from "lucide-react";
import { useTranslations } from "next-intl";
import TextField from "@/components/form-elements/TextField";
import MaskedField from "@/components/form-elements/MaskedField";
import Textarea from "@/components/form-elements/Textarea";
import useGetUserFullInfo from "@/hook/endpoints/user/useGetUserFullInfo";
import { twMerge } from "tailwind-merge";
import { Controller, useForm } from "react-hook-form";
import NumberField from "@/components/form-elements/NumberField";
import { cleanPhoneNumber, formatWithSpaces } from "@/utils/common";
import useAppValidations from "@/hook/helpers/useAppValidations";
import { object } from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation } from "@tanstack/react-query";
import request from "@/services/request";
import Button from "@/components/form-elements/Button";
import Show from "@/components/Show";
import Select from "@/components/form-elements/Select";

const ProfileUI = () => {
  const t = useTranslations();
  const [profileType, setProfileType] = useState("company"); // 'company' or 'blogger'
  const [isEditing, setIsEditing] = useState(false);

  const { getStringValidation } = useAppValidations();

  const {
    user,
    withBlogger,
    isLoading,
    withEmployer,
    withFreelancer,
    refetch,
  } = useGetUserFullInfo();

  const [companyProfile, setCompanyProfile] = useState({});

  const [bloggerProfile, setBloggerProfile] = useState({});

  const currentProfile =
    profileType === "company" ? companyProfile : bloggerProfile;

  const handleInputChange = (section, field, value) => {
    const setter =
      profileType === "company" ? setCompanyProfile : setBloggerProfile;

    if (section === "user") {
      setter((prev) => ({
        ...prev,
        user: { ...prev.user, [field]: value },
      }));
    } else {
      setter((prev) => ({
        ...prev,
        [field]: value,
      }));
    }
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat().format(num);
  };

  const bloggerValidationSchema = object().shape({
    followers_count: getStringValidation(),
    average_reach: getStringValidation(),
    placement_price: getStringValidation(),
    instagram_url: getStringValidation(),
    audience_geo: getStringValidation(),
    about_channel: getStringValidation(),
    about_self: getStringValidation(),
  });

  const {
    register: bloggerRegister,
    control: bloggerControl,
    handleSubmit: bloggerHandleSubmit,
    setValue: bloggerSetValue,
    formState: { errors: bloggerErrors },
  } = useForm({
    defaultValues: {
      email: user?.email,
      mainPhoneNumber: cleanPhoneNumber(user?.mainPhoneNumber || ""),
    },
    resolver: yupResolver(bloggerValidationSchema),
  });

  const companyValidationSchema = object().shape({
    company_name: getStringValidation(),
    email: getStringValidation(),
    business_area: getStringValidation(),
    founded_year: getStringValidation(),
    registration_country: getStringValidation(),
    description: getStringValidation(),
    budget_preference: getStringValidation(),
  });

  const {
    register: companyRegister,
    control: companyControl,
    handleSubmit: companyHandleSubmit,
    setValue: companySetValue,
    formState: { errors: companyErrors },
  } = useForm({
    defaultValues: {
      email: user?.email,
      mainPhoneNumber: cleanPhoneNumber(user?.mainPhoneNumber || ""),
    },
    resolver: yupResolver(companyValidationSchema),
  });

  const { mutate: employerMutate, isPending: employerUpdating } = useMutation({
    mutationFn: (data) => request.post("/api/employers/create", data),
    onSuccess: () => {
      refetch();
      setIsEditing(false);
    },
  });

  const { mutate: bloggerMutate, isPending: bloggerUpdating } = useMutation({
    mutationFn: (data) => request.post("/api/bloggers/create", data),
    onSuccess: () => {
      refetch();
      setIsEditing(false);
    },
  });

  const companyOnSubmit = companyHandleSubmit((values) => {
    const body = {
      company_name: values?.company_name,
      business_area: values?.business_area,
      founded_year: values.founded_year,
      description: values.description,
      registration_country: values.registration_country,
      budget_preference: values.budget_preference,
    };

    employerMutate(body);
  });

  const bloggerOnSubmit = bloggerHandleSubmit((values) => {
    console.log(values);

    const body = values;

    bloggerMutate(body);
  });

  return (
    <div className="min-h-screen ">
      <div className="max-w-5xl mx-auto ">
        {/* Profile Type Toggle */}
        <div className="mb-6 flex justify-center">
          <div className="inline-flex  p-1">
            <button
              type="button"
              onClick={() => {
                setProfileType("company");
              }}
              className={`px-6 py-3 rounded-lg font-medium transition-all flex items-center gap-2 ${
                profileType === "company"
                  ? "bg-[#5bbb7b] text-white shadow-md"
                  : "text-slate-600 hover:text-slate-800"
              }`}
            >
              <Building2 className="w-4 h-4" />
              {t("Employer")}
            </button>
            <button
              type="button"
              onClick={() => {
                setProfileType("blogger");
              }}
              className={`px-6 py-3 rounded-lg font-medium transition-all flex items-center gap-2 ${
                profileType === "blogger"
                  ? "bg-[#5bbb7b] text-white shadow-md"
                  : "text-slate-600 hover:text-slate-800"
              }`}
            >
              <User className="w-4 h-4" />
              {t("Blogger")}
            </button>
            <button
              type="button"
              onClick={() => setProfileType("freelancer")}
              className={`px-6 py-3 rounded-lg font-medium transition-all flex items-center gap-2 ${
                profileType === "employee"
                  ? "bg-[#5bbb7b] text-white shadow-md"
                  : "text-slate-600 hover:text-slate-800"
              }`}
            >
              <User className="w-4 h-4" />
              {t("Freelancer")}
            </button>
          </div>
        </div>

        {/* Header */}
        <div className="p-8 border-b border-slate-50">
          <div className="flex items-start gap-6">
            {/* Profile Photo */}
            {/* <div className="relative group">
              <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-xl">
                <img
                  src={currentProfile?.user?.photoUrl?.url}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              </div>
              <button className="absolute bottom-0 right-0 bg-blue-600 text-white p-2 rounded-full shadow-lg hover:bg-blue-700 transition-colors">
                <Camera className="w-4 h-4" />
              </button>
            </div> */}

            {/* User Info */}
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center justify-between">
                  <h1 className="text-xl font-bold text-slate-800">
                    {user?.username}
                  </h1>
                </div>
                <Button
                  onClick={() => {
                    if (!isEditing) {
                      setIsEditing(true);
                      return;
                    }

                    if (profileType === "company") {
                      companyOnSubmit();
                    }

                    if (profileType === "blogger") {
                      bloggerOnSubmit();
                    }
                  }}
                  isPending={employerUpdating || bloggerUpdating}
                >
                  {isEditing ? "Save Changes" : "Edit Profile"}
                </Button>
              </div>

              {/* Roles */}
              <div className="flex items-center gap-2 flex-wrap">
                {currentProfile?.user?.roles
                  .filter((r) => !r.deleted)
                  .map((role) => (
                    <span
                      key={role.id}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium"
                    >
                      <Shield className="w-3 h-3" />
                      {role.name}
                    </span>
                  ))}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div>
          {profileType === "company" ? (
            // Company Profile Content
            <form
              onSubmit={companyOnSubmit}
              className={twMerge(
                "grid md:grid-cols-2 gap-8",
                !withEmployer && !isEditing && "blur-xs"
              )}
            >
              {/* Personal Information */}
              <div className="space-y-6">
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2 pb-3 border-b border-slate-200">
                  <User className="w-5 h-5 text-blue-600" />
                  {t("Personal Information")}
                </h2>

                <div className="space-y-4">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-medium text-slate-600 mb-2">
                      <span>
                        <Mail className="w-4 h-4" />
                      </span>
                      <span>{t("Email Address")}</span>
                    </div>
                    {isEditing ? (
                      <TextField
                        type="email"
                        readOnly
                        placeholder={t("Enter email")}
                        {...companyRegister("email")}
                      />
                    ) : (
                      <p className="text-slate-800 px-4 py-2 bg-slate-50 rounded-lg">
                        {user?.email}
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
                        control={companyControl}
                        render={({ field }) => (
                          <MaskedField
                            variant="phone-number"
                            id={field.name}
                            readOnly
                            {...field}
                          />
                        )}
                      />
                    ) : (
                      <p className="text-slate-800 px-4 py-2 bg-slate-50 rounded-lg">
                        {user?.mainPhoneNumber}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Company Information */}
              <div className="space-y-6">
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2 pb-3 border-b border-slate-200">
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
                        placeholder={t("Enter company name")}
                        {...companyRegister("company_name")}
                        error={companyErrors?.company_name?.message}
                      />
                    ) : (
                      <p className="text-slate-800 px-4 py-2 bg-slate-50 rounded-lg">
                        {currentProfile.company_name}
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
                        placeholder={t("Enter business area")}
                        error={companyErrors?.business_area?.message}
                        {...companyRegister("business_area")}
                      />
                    ) : (
                      <p className="text-slate-800 px-4 py-2 bg-slate-50 rounded-lg">
                        {currentProfile.business_area}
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
                          control={companyControl}
                          name="founded_year"
                          render={({ field }) => (
                            <NumberField
                              thousandSeparator={false}
                              placeholder={t("Enter founded year")}
                              error={companyErrors?.founded_year?.message}
                              {...field}
                            />
                          )}
                        />
                      ) : (
                        <p className="text-slate-800 px-4 py-2 bg-slate-50 rounded-lg">
                          {currentProfile.founded_year}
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
                          placeholder={t("Enter country")}
                          error={companyErrors?.registration_country?.message}
                          {...companyRegister("registration_country")}
                        />
                      ) : (
                        <p className="text-slate-800 px-4 py-2 bg-slate-50 rounded-lg">
                          {currentProfile.registration_country}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="md:col-span-2 space-y-4">
                <h2 className="text-xl font-bold text-slate-800 pb-3 border-b border-slate-200">
                  {t("Description")}
                </h2>
                {isEditing ? (
                  <Textarea
                    placeholder={t("Enter description")}
                    error={companyErrors?.description?.message}
                    {...companyRegister("description")}
                  />
                ) : (
                  <p className="text-slate-700 px-4 py-3 bg-slate-50 rounded-lg leading-relaxed">
                    {currentProfile.description}
                  </p>
                )}
              </div>

              {/* Budget Preference */}
              <div className="md:col-span-2 space-y-4">
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2 pb-3 border-b border-slate-200">
                  <DollarSign className="w-5 h-5 text-blue-600" />
                  {t("Budget Preference")}
                </h2>
                {isEditing ? (
                  <TextField
                    type="text"
                    placeholder={t("Enter budget preference")}
                    error={companyErrors?.budget_preference?.message}
                    {...companyRegister("budget_preference")}
                  />
                ) : (
                  <p className="text-slate-800 px-4 py-2 bg-slate-50 rounded-lg inline-block">
                    {currentProfile.budget_preference}
                  </p>
                )}
              </div>
            </form>
          ) : (
            // Blogger Profile Content
            <form onSubmit={bloggerOnSubmit} className="space-y-8">
              {/* Contact Information */}
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2 pb-3 border-b border-slate-200">
                    <User className="w-5 h-5 text-blue-600" />
                    {t("Contact Information")}
                  </h2>

                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center gap-2 text-sm font-medium text-slate-600 mb-2">
                        <Mail className="w-4 h-4" />
                        <span>{t("Email Address")}</span>
                      </div>
                      {isEditing ? (
                        <TextField
                          type="email"
                          {...bloggerRegister("email")}
                          readOnly
                        />
                      ) : (
                        <p className="text-slate-800 px-4 py-2 bg-slate-50 rounded-lg">
                          {user.email}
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
                          control={companyControl}
                          render={({ field }) => (
                            <MaskedField
                              readOnly
                              variant="phone-number"
                              id={field.name}
                              {...field}
                            />
                          )}
                        />
                      ) : (
                        <p className="text-slate-800 px-4 py-2 bg-slate-50 rounded-lg">
                          {user.mainPhoneNumber}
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
                          placeholder={t("Enter instagram url")}
                          error={bloggerErrors?.instagram_url?.message}
                          {...bloggerRegister("instagram_url")}
                        />
                      ) : (
                        <a
                          href={user.instagram_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-700 px-4 py-2 bg-slate-50 rounded-lg block truncate"
                        >
                          {user.instagram_url}
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {/* Statistics */}
                <div className="space-y-6">
                  <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2 pb-3 border-b border-slate-200">
                    <TrendingUp className="w-5 h-5 text-blue-600" />
                    {t("Channel Statistics")}
                  </h2>

                  <div className="grid grid-cols-2 gap-3">
                    <Show when={!isEditing}>
                      <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-xl">
                        <Users className="w-8 h-8 text-blue-600 mb-2" />
                        <p className="text-sm text-slate-600 mb-1">
                          {t("Followers")}
                        </p>
                        <p className="text-2xl font-bold text-slate-800">
                          {formatWithSpaces(currentProfile.followers_count)}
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
                          control={bloggerControl}
                          render={({ field }) => (
                            <NumberField
                              {...field}
                              error={bloggerErrors?.followers_count?.message}
                              thousandSeparator={true}
                              placeholder={t("Enter followers count")}
                            />
                          )}
                        />
                      </div>
                    </Show>

                    <Show when={!isEditing}>
                      <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-xl">
                        <TrendingUp className="w-8 h-8 text-green-600 mb-2" />
                        <p className="text-sm text-slate-600 mb-1">
                          {t("Avg. Reach")}
                        </p>
                        <p className="text-2xl font-bold text-slate-800">
                          {formatWithSpaces(currentProfile.average_reach)}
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
                          control={bloggerControl}
                          render={({ field }) => (
                            <NumberField
                              {...field}
                              error={bloggerErrors?.average_reach?.message}
                              thousandSeparator={true}
                              placeholder={t("Enter avg.reach")}
                            />
                          )}
                        />
                      </div>
                    </Show>

                    <Show when={!isEditing}>
                      <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-xl col-span-2">
                        <DollarSign className="w-8 h-8 text-purple-600 mb-2" />
                        <p className="text-sm text-slate-600 mb-1">
                          {t("Placement Price")}
                        </p>
                        <p className="text-2xl font-bold text-slate-800">
                          $
                          {formatWithSpaces(
                            currentProfile.placement_price,
                            "-",
                            2
                          )}
                        </p>
                      </div>
                    </Show>

                    <Show when={isEditing}>
                      <div className="flex flex-col">
                        <span className="flex items-center gap-2 text-sm font-medium text-slate-600 mb-2">
                          {t("Placement Pride")}
                        </span>

                        <Controller
                          name="placement_price"
                          control={bloggerControl}
                          render={({ field }) => (
                            <NumberField
                              {...field}
                              error={bloggerErrors?.placement_price?.message}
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

              {/* Category */}
              <div>
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2 pb-3 border-b border-slate-200 mb-4">
                  <Briefcase className="w-5 h-5 text-blue-600" />
                  {t("Category")}
                </h2>

                <Show when={isEditing}>
                  <Controller
                    control={bloggerControl}
                    name={"category"}
                    render={({ field }) => (
                      <Select
                        options={[]}
                        placeholder={t("Choose a category")}
                      />
                    )}
                  />
                </Show>
              </div>

              {/* Audience Geography */}
              <div>
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2 pb-3 border-b border-slate-200 mb-4">
                  <MapPin className="w-5 h-5 text-blue-600" />
                  {t("Audience Geography")}
                </h2>
                {isEditing ? (
                  <TextField
                    error={bloggerErrors?.audience_geo?.message}
                    type="text"
                    {...bloggerRegister("audience_geo")}
                  />
                ) : (
                  <p className="text-slate-700 px-4 py-3 bg-slate-50 rounded-lg">
                    {user.audience_geo}
                  </p>
                )}
              </div>

              {/* About Channel */}
              <div>
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2 pb-3 border-b border-slate-200 mb-4">
                  <FileText className="w-5 h-5 text-blue-600" />
                  {t("About Channel")}
                </h2>
                {isEditing ? (
                  <Textarea
                    rows="4"
                    error={bloggerErrors?.about_channel?.message}
                    placeholder={t("Enter about channel")}
                    {...bloggerRegister("about_channel")}
                  />
                ) : (
                  <p className="text-slate-700 px-4 py-3 bg-slate-50 rounded-lg leading-relaxed">
                    {user.about_channel}
                  </p>
                )}
              </div>

              {/* About Self */}
              <div>
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2 pb-3 border-b border-slate-200 mb-4">
                  <User className="w-5 h-5 text-blue-600" />
                  {t("About Me")}
                </h2>
                {isEditing ? (
                  <Textarea
                    error={bloggerErrors?.about_self?.message}
                    placeholder={t("Enter about yourself")}
                    {...bloggerRegister("about_self")}
                  />
                ) : (
                  <p className="text-slate-700 px-4 py-3 bg-slate-50 rounded-lg leading-relaxed">
                    {user.about_self}
                  </p>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfileUI;
