"use client";
import React, { useEffect, useId, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { object } from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { twMerge } from "tailwind-merge";

import ModalPro from "@/components/ModalPro/ModalPro";
import Select from "@/components/form-elements/Select";
import Button from "@/components/form-elements/Button";
import useAppValidations from "@/hook/helpers/useAppValidations";
import type { OrderStatus } from "@/services/orders";

type StatusOption = { label: string; value: OrderStatus };

const STATUS_OPTIONS: StatusOption[] = [
  { label: "DRAFT", value: "DRAFT" },
  { label: "POSTED", value: "POSTED" },
  { label: "AGREED", value: "AGREED" },
  { label: "IN_PROGRESS", value: "IN_PROGRESS" },
  { label: "FINISHED", value: "FINISHED" },
];

const getOptionLabel = (opt: any) => String(opt?.label ?? "");
const getOptionValue = (opt: any) => String(opt?.value ?? "");

const statusChipClasses = (status?: string) => {
  const base =
    "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium";
  const map: Record<string, string> = {
    DRAFT: "bg-slate-100 text-slate-700",
    POSTED: "bg-indigo-100 text-indigo-700",
    AGREED: "bg-violet-100 text-violet-700",
    IN_PROGRESS: "bg-blue-100 text-blue-700",
    FINISHED: "bg-green-100 text-green-700",
  };
  return twMerge(base, map[String(status)] ?? "bg-slate-100 text-slate-700");
};

type FormValues = {
  status: string | { label?: string; value?: string } | null;
};

export default function ChangeOrderStatusModal(props: {
  open: boolean;
  onClose: () => void;
  orderTitle?: string | null;
  currentStatus?: string | null;
  isPending?: boolean;
  onSubmit: (nextStatus: OrderStatus) => void;
}) {
  const { open, onClose, orderTitle, currentStatus, isPending, onSubmit } =
    props;
  const t = useTranslations();
  const formId = useId();

  const { getSelectValidation } = useAppValidations();

  const schema = useMemo(
    () =>
      object().shape({
        status: getSelectValidation(),
      }),
    [getSelectValidation]
  );

  const defaultOption = useMemo(() => {
    const cur = String(currentStatus ?? "");
    return (
      STATUS_OPTIONS.find((o) => String(o.value) === cur) ??
      (cur ? { label: cur, value: cur as OrderStatus } : null)
    );
  }, [currentStatus]);

  const {
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<any>({
    resolver: yupResolver(schema) as any,
    defaultValues: { status: defaultOption },
  });

  useEffect(() => {
    if (!open) return;
    reset({ status: defaultOption });
  }, [open, defaultOption, reset]);

  const submit = handleSubmit((values) => {
    const next = values?.status?.value;
    if (!next) return;
    onSubmit(next);
  });

  return (
    <ModalPro
      open={open}
      onClose={onClose}
      title={t("Change status")}
      description={undefined}
      size="sm"
      withPadding={false}
      footerClassName="px-4 py-3"
      footer={
        <>
          <Button
            type="submit"
            form={formId}
            isPending={Boolean(isPending)}
            disabled={Boolean(isPending)}
            fullWidth
          >
            {t("Update")}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} className="p-4 space-y-4">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-medium text-slate-500">
                {t("Order")}
              </div>
              <div className="mt-1 truncate text-sm font-semibold text-slate-900">
                {orderTitle ? String(orderTitle) : "-"}
              </div>
            </div>
            <div className="shrink-0 text-right">
              <div className="text-xs font-medium text-slate-500">
                {t("Current")}
              </div>
              <div className="mt-1">
                <span className={statusChipClasses(currentStatus ?? undefined)}>
                  {currentStatus ? String(currentStatus) : "-"}
                </span>
              </div>
            </div>
          </div>
        </div>

        <Controller
          name="status"
          control={control}
          render={({ field }) => (
            <Select
              id="status"
              name="status"
              label={t("New status")}
              helperText=""
              placeholder={t("Select status")}
              options={STATUS_OPTIONS}
              menuPosition="fixed"
              error={
                errors?.status?.message ? String(errors.status.message) : ""
              }
              isClearable={false}
              {...field}
            />
          )}
        />
      </form>
    </ModalPro>
  );
}
