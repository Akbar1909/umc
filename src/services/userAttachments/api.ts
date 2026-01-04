import request from "@/services/request";

export type ApiResult = {
  code: number;
  // backend may return "massage" (typo) or "message"
  massage?: string;
  message?: string;
};

export type UserAttachmentDto = {
  id: number;
};

export type CreateUserAttachmentInput = {
  attachmentId: number;
};

export type CreateUserAttachmentResponse = {
  result: ApiResult;
  data: UserAttachmentDto;
};

/**
 * Links an uploaded attachment to the current user.
 * Backend: POST /api/user-attachments
 */
export async function createUserAttachment(input: CreateUserAttachmentInput) {
  const res = await request.post<CreateUserAttachmentResponse>(
    "/api/user-attachments",
    {
      attachmentId: input.attachmentId,
    }
  );

  return res.data;
}
