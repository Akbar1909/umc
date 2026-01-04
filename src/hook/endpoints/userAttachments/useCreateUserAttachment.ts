import { useMutation } from "@tanstack/react-query";
import {
  createUserAttachment,
  type CreateUserAttachmentInput,
  type CreateUserAttachmentResponse,
} from "@/services/userAttachments/api";
import type { NormalizedRequestError } from "@/hook/endpoints/attachments/useUploadAttachment";

const useCreateUserAttachment = () => {
  return useMutation<
    CreateUserAttachmentResponse,
    NormalizedRequestError,
    CreateUserAttachmentInput
  >({
    mutationFn: createUserAttachment,
  });
};

export default useCreateUserAttachment;
