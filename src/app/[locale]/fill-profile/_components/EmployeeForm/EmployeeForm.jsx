"use client";

import React, { useCallback, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import Avatar from "@/components/Avatar";
import Button from "@/components/form-elements/Button";
import useCreateUserAttachment from "@/hook/endpoints/userAttachments/useCreateUserAttachment";
import { notify } from "@/components/Alert/Alert";

const EmployeeForm = () => {
  const t = useTranslations();
  const createUserAttachmentMutation = useCreateUserAttachment();

  const { handleSubmit, setValue, watch } = useForm({
    defaultValues: {
      userAttachmentId: null,
    },
  });

  const userAttachmentId = watch("userAttachmentId");
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState(null);

  const onUploaded = useCallback(
    async ({ attachment, previewUrl }) => {
      try {
        const res = await createUserAttachmentMutation.mutateAsync({
          attachmentId: attachment.id,
        });

        setValue("userAttachmentId", res?.data?.id ?? null);
        if (previewUrl) setAvatarPreviewUrl(previewUrl);

        notify.success(
          "Saved",
          res?.result?.massage || res?.result?.message || "Avatar saved"
        );
      } catch (e) {
        notify.error("Save failed", e?.message || "Could not save avatar");
      }
    },
    [createUserAttachmentMutation, setValue]
  );

  const onSubmit = useCallback((values) => {
    // This is where you'd submit the rest of Employee profile data.
    // For now, we ensure the userAttachmentId is available.
    if (!values.userAttachmentId) {
      notify.warning("Missing photo", "Please upload a photo first");
      return;
    }

    notify.success("Ready", `userAttachmentId: ${values.userAttachmentId}`);
  }, []);

  const isSaving = createUserAttachmentMutation.isPending;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full">
      <div className="grid gap-4">
        <div className="flex items-center gap-4">
          <Avatar
            size={96}
            previewUrl={avatarPreviewUrl}
            editable
            disabled={isSaving}
            onUploaded={onUploaded}
          />

          <div className="min-w-0">
            <div className="text-sm font-medium text-slate-800">
              {t("Profile Photo") || "Profile Photo"}
            </div>
            <div className="text-xs text-slate-500">
              {t("Upload a photo to complete your profile") ||
                "Upload a photo to complete your profile"}
            </div>
            {userAttachmentId ? (
              <div className="mt-1 text-xs text-slate-600">
                Saved ID:{" "}
                <span className="font-semibold">{userAttachmentId}</span>
              </div>
            ) : null}
          </div>
        </div>

        <div className="pt-2">
          <Button type="submit" isPending={isSaving} fullWidth>
            {t("Save") || "Save"}
          </Button>
        </div>
      </div>
    </form>
  );
};

export default EmployeeForm;
