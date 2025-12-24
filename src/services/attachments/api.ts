import request from "@/services/request";

export type AttachmentType = string;

export type AttachmentDto = {
  id: number;
  fileName: string;
  size: number;
  objectName: string;
  type: string;
  mimeType: string;
};

export type ApiResult = {
  code: number;
  // backend returns "massage" (typo) based on provided spec
  massage?: string;
  message?: string;
};

export type UploadAttachmentResponse = {
  result: ApiResult;
  data: AttachmentDto;
};

export type UploadAttachmentInput = {
  type: AttachmentType;
  attachment: File;
  validAttachments?: boolean;
};

export async function uploadAttachment(input: UploadAttachmentInput) {
  const formData = new FormData();
  formData.append("type", input.type);
  formData.append("attachment", input.attachment);
  formData.append("validAttachments", String(input.validAttachments ?? true));

  const res = await request.post<UploadAttachmentResponse>(
    "/api/attachments/upload",
    formData,
    {
      headers: {
        // Let axios set the boundary; still ok to hint multipart
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return res.data;
}

export async function deleteAttachment(id: number) {
  const res = await request.delete(`/api/attachments/${id}`);
  return res.data;
}



