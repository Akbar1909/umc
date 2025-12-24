import { useMutation } from "@tanstack/react-query";
import {
  uploadAttachment,
  type UploadAttachmentInput,
  type UploadAttachmentResponse,
} from "@/services/attachments/api";

export type NormalizedRequestError = {
  message: string;
  status?: number | null;
  data?: unknown;
};

const useUploadAttachment = () => {
  return useMutation<
    UploadAttachmentResponse,
    NormalizedRequestError,
    UploadAttachmentInput
  >({
    mutationFn: uploadAttachment,
  });
};

export default useUploadAttachment;
