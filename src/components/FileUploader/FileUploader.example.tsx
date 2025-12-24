"use client";

import { useForm } from "react-hook-form";
import FileUploader from "@/components/FileUploader";
import type { AttachmentDto } from "@/services/attachments/api";

type FormValues = {
  attachments: AttachmentDto[];
};

export default function FileUploaderExample() {
  const { control, handleSubmit, watch } = useForm<FormValues>({
    defaultValues: { attachments: [] },
  });

  const values = watch();

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4">
      <FileUploader
        name="attachments"
        control={control}
        type="DOCUMENT"
        maxFiles={3}
      />

      <button
        type="button"
        onClick={handleSubmit((data) => {
          // eslint-disable-next-line no-console
          console.log("Form submit:", data);
        })}
        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
      >
        Submit
      </button>

      <pre className="overflow-auto rounded-lg border border-gray-200 bg-gray-50 p-3 text-xs text-gray-800">
        {JSON.stringify(values, null, 2)}
      </pre>
    </div>
  );
}
