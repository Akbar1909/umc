import { useMutation } from "@tanstack/react-query";
import { deleteAttachment } from "@/services/attachments/api";
import type { NormalizedRequestError } from "./useUploadAttachment";

type DeleteAttachmentInput = number;

const useDeleteAttachment = () => {
  return useMutation<unknown, NormalizedRequestError, DeleteAttachmentInput>({
    mutationFn: deleteAttachment,
  });
};

export default useDeleteAttachment;
