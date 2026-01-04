"use client";
import React, { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import useGetUserFullInfo from "@/hook/endpoints/user/useGetUserFullInfo";
import { useMutation } from "@tanstack/react-query";
import request from "@/services/request";
import { notify } from "@/components/Alert/Alert";

import { ProfileHeader } from "./_components/ProfileHeader";
import { ProfileTypeToggle } from "./_components/ProfileTypeToggle";
import { EmployerForm } from "./_components/EmployerForm";
import { BloggerForm } from "./_components/BloggerForm";
import type {
  BloggerFormValues,
  EmployerFormValues,
  ProfileFormHandle,
  ProfileType,
} from "./_components/types";

import FreelancerForm from "./_components/FreelancerForm";

const ProfileUI = () => {
  const t = useTranslations();
  const [isEditing, setIsEditing] = useState(false);
  const [profileType, setProfileType] = useState<ProfileType>("Blogger");
  const [didInitType, setDidInitType] = useState(false);

  const {
    user,
    withBlogger,
    isLoading,
    withEmployer,
    withFreelancer,
    refetch,
  } = useGetUserFullInfo();

  const employerFormRef = useRef<ProfileFormHandle | null>(null);
  const bloggerFormRef = useRef<ProfileFormHandle | null>(null);

  useEffect(() => {
    if (didInitType) return;
    if (isLoading) return;

    const next: ProfileType = withEmployer
      ? "Employer"
      : withBlogger
      ? "Blogger"
      : withFreelancer
      ? "Freelancer"
      : "Blogger";

    setProfileType(next);
    setDidInitType(true);
  }, [didInitType, isLoading, withEmployer, withBlogger, withFreelancer]);

  const { mutate: employerMutate, isPending: employerUpdating } = useMutation<
    unknown,
    any,
    EmployerFormValues
  >({
    mutationFn: (data: EmployerFormValues) =>
      request.post("/api/employers/create", data),
    onSuccess: () => {
      notify.success("Saved", "Employer profile updated");
      refetch();
      setIsEditing(false);
    },
    onError: (err: any) => {
      notify.error("Save failed", err?.message || "Could not save changes");
    },
  });

  const { mutate: bloggerMutate, isPending: bloggerUpdating } = useMutation<
    unknown,
    any,
    BloggerFormValues
  >({
    mutationFn: (data: BloggerFormValues) =>
      request.post("/api/bloggers/create", data),
    onSuccess: () => {
      notify.success("Saved", "Blogger profile updated");
      refetch();
      setIsEditing(false);
    },
    onError: (err: any) => {
      notify.error("Save failed", err?.message || "Could not save changes");
    },
  });

  const onSubmitEmployer = (body: EmployerFormValues) => {
    employerMutate(body);
  };

  const onSubmitBlogger = (values: BloggerFormValues) => {
    bloggerMutate(values);
  };

  const isSaving = employerUpdating || bloggerUpdating;
  const showActions = profileType !== "Freelancer";

  const onCancel = () => {
    employerFormRef.current?.reset();
    bloggerFormRef.current?.reset();
    setIsEditing(false);
  };

  const onSave = () => {
    if (profileType === "Employer") employerFormRef.current?.submit();
    if (profileType === "Blogger") bloggerFormRef.current?.submit();
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-5xl mx-auto px-4 md:px-0 py-6 space-y-6">
        <ProfileTypeToggle
          value={profileType}
          onChange={(next) => {
            if (isEditing) return;
            setProfileType(next);
          }}
          disabled={isSaving || isEditing}
        />

        <ProfileHeader
          user={user}
          isEditing={isEditing}
          isSaving={isSaving}
          showActions={showActions}
          onEdit={() => setIsEditing(true)}
          onCancel={onCancel}
          onSave={onSave}
        />

        {isLoading ? (
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <p className="text-slate-600">{t("Loading")}...</p>
          </div>
        ) : profileType === "Employer" ? (
          <EmployerForm
            ref={employerFormRef}
            user={user}
            isEditing={isEditing}
            disabled={isSaving}
            onSubmit={onSubmitEmployer}
          />
        ) : profileType === "Blogger" ? (
          <BloggerForm
            ref={bloggerFormRef}
            user={user}
            isEditing={isEditing}
            disabled={isSaving}
            onSubmit={onSubmitBlogger}
          />
        ) : profileType === "Freelancer" ? (
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <FreelancerForm key="freelancer-form" />
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <p className="text-slate-600">{t("No data")}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfileUI;
