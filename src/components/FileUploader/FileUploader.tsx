"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Control, FieldValues, Path } from "react-hook-form";
import { useController } from "react-hook-form";
import clsx from "clsx";
import {
  Download,
  FileText,
  Image as ImageIcon,
  Loader2,
  Trash2,
  Upload,
} from "lucide-react";
import type { AttachmentDto, AttachmentType } from "@/services/attachments/api";
import useUploadAttachment from "@/hook/endpoints/attachments/useUploadAttachment";
import useDeleteAttachment from "@/hook/endpoints/attachments/useDeleteAttachment";
import HelperText from "@/components/form-elements/HelperText/HelperText";

function formatBytes(bytes: number) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"] as const;
  const i = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );
  const value = bytes / Math.pow(1024, i);
  return `${value.toFixed(value >= 10 || i === 0 ? 0 : 1)} ${units[i]}`;
}

function isProbablyUrl(value?: string | null) {
  if (!value) return false;
  return (
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("/")
  );
}

export type FileUploaderProps<TFieldValues extends FieldValues> = {
  name: Path<TFieldValues>;
  control: Control<TFieldValues>;
  type: AttachmentType;
  maxFiles?: 1 | 2 | 3 | number;
  accept?: string;
  disabled?: boolean;
  className?: string;
  /**
   * Optional: resolve download URL for an uploaded attachment.
   * If omitted, `objectName` is used if it looks like a URL/path.
   */
  getDownloadUrl?: (attachment: AttachmentDto) => string | null | undefined;
  /**
   * Optional: resolve preview URL for an uploaded attachment.
   * If omitted, local object URLs are used for newly uploaded images (best effort),
   * and `objectName` is used if it looks like a URL/path.
   */
  getPreviewUrl?: (attachment: AttachmentDto) => string | null | undefined;
};

export default function FileUploader<TFieldValues extends FieldValues>({
  name,
  control,
  type,
  maxFiles = 3,
  accept,
  disabled,
  className,
  getDownloadUrl,
  getPreviewUrl,
}: FileUploaderProps<TFieldValues>) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uiError, setUiError] = useState<string | null>(null);
  const [previewById, setPreviewById] = useState<Record<number, string>>({});
  const [uploadingKeys, setUploadingKeys] = useState<Record<string, true>>({});
  const [deletingIds, setDeletingIds] = useState<Record<number, true>>({});

  const uploadMutation = useUploadAttachment();
  const deleteMutation = useDeleteAttachment();

  const {
    field,
    fieldState: { error: fieldError },
  } = useController({
    name,
    control,
    defaultValue: [] as any,
  });

  const attachments = (field.value ?? []) as unknown as AttachmentDto[];
  const setAttachments = useCallback(
    (next: AttachmentDto[]) => {
      field.onChange(next as any);
    },
    [field]
  );
  const uploadingCount = Object.keys(uploadingKeys).length;

  const remainingSlots = Math.max(0, (maxFiles ?? 3) - attachments.length);
  const isAtMax = remainingSlots <= 0;
  const isDisabled = Boolean(disabled) || isAtMax;

  const resolveDownloadUrl = useCallback(
    (attachment: AttachmentDto) => {
      const custom = getDownloadUrl?.(attachment);
      if (custom) return custom;

      const objectName = attachment.objectName;
      if (isProbablyUrl(objectName)) {
        const base = process.env.NEXT_PUBLIC_SERVER_URL;
        if (objectName.startsWith("/") && base) return `${base}${objectName}`;
        return objectName;
      }
      return null;
    },
    [getDownloadUrl]
  );

  const resolvePreviewUrl = useCallback(
    (attachment: AttachmentDto) => {
      const local = previewById[attachment.id];
      if (local) return local;

      const custom = getPreviewUrl?.(attachment);
      if (custom) return custom;

      const objectName = attachment.objectName;
      if (isProbablyUrl(objectName)) {
        const base = process.env.NEXT_PUBLIC_SERVER_URL;
        if (objectName.startsWith("/") && base) return `${base}${objectName}`;
        return objectName;
      }
      return null;
    },
    [getPreviewUrl, previewById]
  );

  const revokePreview = useCallback((id: number) => {
    setPreviewById((prev) => {
      const url = prev[id];
      if (url) URL.revokeObjectURL(url);
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  useEffect(() => {
    // Cleanup previews for attachments removed externally (e.g., form reset)
    const ids = new Set(attachments.map((a) => a.id));
    setPreviewById((prev) => {
      let changed = false;
      const next: Record<number, string> = { ...prev };
      for (const id of Object.keys(prev)) {
        const numId = Number(id);
        if (!ids.has(numId)) {
          changed = true;
          URL.revokeObjectURL(prev[numId]);
          delete next[numId];
        }
      }
      return changed ? next : prev;
    });
  }, [attachments]);

  useEffect(() => {
    return () => {
      // on unmount, revoke any remaining object URLs
      for (const url of Object.values(previewById)) URL.revokeObjectURL(url);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openPicker = useCallback(() => {
    if (isDisabled) return;
    inputRef.current?.click();
  }, [isDisabled]);

  const uploadFiles = useCallback(
    async (files: File[]) => {
      if (isDisabled) return;
      setUiError(null);

      const toUpload = files.slice(0, remainingSlots);
      if (toUpload.length === 0) return;

      let nextAttachments = [...attachments];

      for (const file of toUpload) {
        const key = `${file.name}:${file.size}:${file.lastModified}`;
        setUploadingKeys((prev) => ({ ...prev, [key]: true }));

        const isImage = file.type?.startsWith("image/");
        const localPreviewUrl = isImage ? URL.createObjectURL(file) : null;

        try {
          const res = await uploadMutation.mutateAsync({
            type,
            attachment: file,
            validAttachments: true,
          });

          const uploaded = res.data;
          nextAttachments = [...nextAttachments, uploaded];
          setAttachments(nextAttachments);

          if (localPreviewUrl) {
            setPreviewById((prev) => ({
              ...prev,
              [uploaded.id]: localPreviewUrl,
            }));
          }
        } catch (e: any) {
          if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
          setUiError(e?.message || "Upload failed");
        } finally {
          setUploadingKeys((prev) => {
            const next = { ...prev };
            delete next[key];
            return next;
          });
        }
      }
    },
    [attachments, field, isDisabled, remainingSlots, type, uploadMutation]
  );

  const onInputChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files ? Array.from(e.target.files) : [];
      // allow re-picking same file
      e.target.value = "";
      await uploadFiles(files);
    },
    [uploadFiles]
  );

  const onDrop = useCallback(
    async (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      if (isDisabled) return;
      const files = Array.from(e.dataTransfer.files || []);
      await uploadFiles(files);
    },
    [isDisabled, uploadFiles]
  );

  const removeAttachment = useCallback(
    async (attachment: AttachmentDto) => {
      setUiError(null);
      setDeletingIds((prev) => ({ ...prev, [attachment.id]: true }));
      try {
        await deleteMutation.mutateAsync(attachment.id);
        const next = attachments.filter((a) => a.id !== attachment.id);
        setAttachments(next);
        revokePreview(attachment.id);
      } catch (e: any) {
        setUiError(e?.message || "Delete failed");
      } finally {
        setDeletingIds((prev) => {
          const next = { ...prev };
          delete next[attachment.id];
          return next;
        });
      }
    },
    [attachments, deleteMutation, field, revokePreview]
  );

  const errorText = useMemo(() => {
    return (
      fieldError?.message ||
      uiError ||
      uploadMutation.error?.message ||
      deleteMutation.error?.message ||
      null
    );
  }, [
    deleteMutation.error?.message,
    fieldError?.message,
    uiError,
    uploadMutation.error?.message,
  ]);

  return (
    <div className={clsx("w-full", className)}>
      <div
        role="button"
        tabIndex={0}
        onClick={openPicker}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") openPicker();
        }}
        onDragEnter={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (!isDisabled) setIsDragging(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (!isDisabled) setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragging(false);
        }}
        onDrop={onDrop}
        className={clsx(
          "relative flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-6 text-center transition",
          isDisabled ? "cursor-not-allowed opacity-60" : "hover:bg-gray-50",
          isDragging ? "border-blue-500 bg-blue-50" : "border-gray-300 bg-white"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          multiple={maxFiles > 1}
          accept={accept}
          onChange={onInputChange}
          disabled={isDisabled}
        />

        <div className="flex items-center gap-2 text-gray-900">
          {uploadingCount > 0 ? (
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          ) : (
            <Upload className="h-5 w-5" aria-hidden="true" />
          )}
          <span className="text-sm font-medium">
            {isAtMax
              ? `Max files reached (${maxFiles})`
              : "Drag & drop or click to upload"}
          </span>
        </div>
        <div className="text-xs text-gray-500">
          {accept ? `Accepted: ${accept}` : "Any file type"}
          {maxFiles
            ? ` • Up to ${maxFiles} file${maxFiles === 1 ? "" : "s"}`
            : null}
        </div>
      </div>

      {errorText ? (
        <HelperText variant="error" size="medium" className="">
          {String(errorText)}
        </HelperText>
      ) : null}

      {attachments.length > 0 ? (
        <ul className="mt-3 w-full space-y-2">
          {attachments.map((a) => {
            const isDeleting = Boolean(deletingIds[a.id]);
            const downloadUrl = resolveDownloadUrl(a);
            const canPreview = a.mimeType?.startsWith("image/");
            const previewUrl = canPreview ? resolvePreviewUrl(a) : null;
            const actionBtnClass = clsx(
              "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition",
              "border-gray-200 text-gray-700 hover:bg-gray-50"
            );

            return (
              <li
                key={a.id}
                className="flex w-full items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="h-12 w-12 overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                    {canPreview && previewUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={previewUrl}
                        alt={a.fileName}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-gray-500">
                        {canPreview ? (
                          <ImageIcon className="h-5 w-5" aria-hidden="true" />
                        ) : (
                          <FileText className="h-5 w-5" aria-hidden="true" />
                        )}
                      </div>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-gray-900">
                      {a.fileName}
                    </div>
                    <div className="text-xs text-gray-500">
                      {formatBytes(a.size)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={downloadUrl || undefined}
                    target="_blank"
                    rel="noreferrer"
                    className={clsx(
                      actionBtnClass,
                      downloadUrl
                        ? ""
                        : "pointer-events-none border-gray-100 text-gray-400"
                    )}
                    title={
                      downloadUrl ? "Download" : "Download URL not available"
                    }
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Download
                  </a>

                  <button
                    type="button"
                    onClick={() => removeAttachment(a)}
                    disabled={isDeleting}
                    className={clsx(
                      actionBtnClass,
                      isDeleting
                        ? "cursor-not-allowed border-gray-100 text-gray-400"
                        : ""
                    )}
                    title="Delete"
                  >
                    {isDeleting ? (
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    )}
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
