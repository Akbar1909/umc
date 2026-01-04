"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import clsx from "clsx";
import { Camera, Loader2, User } from "lucide-react";
import useUploadAttachment from "@/hook/endpoints/attachments/useUploadAttachment";
import type {
  AttachmentDto,
  UploadAttachmentResponse,
} from "@/services/attachments/api";
import { notify } from "@/components/Alert/Alert";

function resolveObjectNameToUrl(objectName?: string | null) {
  if (!objectName) return null;
  const base = process.env.NEXT_PUBLIC_SERVER_URL;
  if (objectName.startsWith("/") && base) return `${base}${objectName}`;
  if (objectName.startsWith("http://") || objectName.startsWith("https://"))
    return objectName;
  if (objectName.startsWith("/")) return objectName;
  return null;
}

export type AvatarProps = {
  /**
   * Remote preview URL (e.g. saved avatar). If provided, used as the default image.
   */
  previewUrl?: string | null;
  /**
   * If you already have an uploaded attachment, Avatar will try to resolve preview from `objectName`.
   */
  attachment?: AttachmentDto | null;
  /**
   * Avatar size in px.
   */
  size?: number;
  /**
   * Enable picking/uploading a new avatar.
   */
  editable?: boolean;
  disabled?: boolean;
  className?: string;
  /**
   * Accept attribute for input.
   */
  accept?: string;
  /**
   * Called after successful upload.
   */
  onUploaded?: (payload: {
    response: UploadAttachmentResponse;
    attachment: AttachmentDto;
    previewUrl: string | null;
  }) => void;
  onError?: (message: string) => void;
  alt?: string;

  isUploading?: boolean;
};

export default function Avatar({
  previewUrl,
  attachment,
  size = 96,
  editable = true,
  disabled,
  className,
  accept = "image/*",
  onUploaded,
  onError,
  alt = "Avatar",
  ...computedProps
}: AvatarProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const uploadMutation = useUploadAttachment();

  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [uploaded, setUploaded] = useState<AttachmentDto | null>(null);

  const isUploading = uploadMutation.isPending || computedProps.isUploading;
  const isDisabled = Boolean(disabled) || isUploading || !editable;

  const remoteFromAttachment = useMemo(() => {
    return resolveObjectNameToUrl(attachment?.objectName);
  }, [attachment?.objectName]);

  const remoteFromUploaded = useMemo(() => {
    return resolveObjectNameToUrl(uploaded?.objectName);
  }, [uploaded?.objectName]);

  const src =
    localPreview || previewUrl || remoteFromUploaded || remoteFromAttachment;

  useEffect(() => {
    return () => {
      if (localPreview) URL.revokeObjectURL(localPreview);
    };
  }, [localPreview]);

  const openPicker = useCallback(() => {
    if (isDisabled) return;
    inputRef.current?.click();
  }, [isDisabled]);

  const onPickFile = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      // allow re-picking same file
      e.target.value = "";
      if (!file) return;

      if (!file.type?.startsWith("image/")) {
        const msg = "Please choose an image file";
        notify.error("Invalid file", msg);
        onError?.(msg);
        return;
      }

      const nextPreview = URL.createObjectURL(file);
      setLocalPreview((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return nextPreview;
      });

      try {
        const res = await uploadMutation.mutateAsync({
          type: "AVATAR",
          attachment: file,
          validAttachments: true,
        });

        setUploaded(res.data);

        const resolved = resolveObjectNameToUrl(res.data?.objectName);
        notify.success("Uploaded", res?.result?.massage || "Avatar updated");
        onUploaded?.({
          response: res,
          attachment: res.data,
          previewUrl: resolved,
        });
      } catch (err: any) {
        const msg = err?.message || "Upload failed";
        notify.error("Upload failed", msg);
        onError?.(msg);
      }
    },
    [onError, onUploaded, uploadMutation]
  );

  const sizeStyle = useMemo(
    () => ({ width: `${size}px`, height: `${size}px` }),
    [size]
  );

  return (
    <div
      className={clsx(
        "relative inline-flex items-center justify-center rounded-full overflow-hidden",
        "border border-slate-200 bg-slate-100",
        className
      )}
      style={sizeStyle}
    >
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept={accept}
        onChange={onPickFile}
        disabled={isDisabled}
      />

      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          className={clsx(
            "h-full w-full object-cover transition",
            isUploading && "opacity-60 blur-[1px]"
          )}
          loading="lazy"
        />
      ) : (
        <div className="h-full w-full flex items-center justify-center text-slate-500">
          <User
            className="opacity-70"
            style={{
              width: `${Math.max(18, Math.floor(size * 0.42))}px`,
              height: `${Math.max(18, Math.floor(size * 0.42))}px`,
            }}
            aria-hidden="true"
          />
        </div>
      )}

      {editable && (
        <button
          type="button"
          onClick={openPicker}
          disabled={isDisabled}
          className={clsx(
            "absolute bottom-1 right-1 rounded-full p-2 shadow-md transition",
            "bg-white/95 border border-slate-200 hover:bg-white",
            isDisabled && "opacity-60 cursor-not-allowed"
          )}
          aria-label="Change avatar"
          title="Change avatar"
        >
          {isUploading ? (
            <Loader2 className="h-4 w-4 animate-spin text-slate-700" />
          ) : (
            <Camera className="h-4 w-4 text-slate-700" />
          )}
        </button>
      )}

      {isUploading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="rounded-full bg-white/70 px-3 py-1 text-xs font-medium text-slate-700">
            Uploading...
          </div>
        </div>
      )}
    </div>
  );
}
