"use client";
import React from "react";
import OrderForm from "../_components/OrderForm";
import { useTranslations } from "next-intl";
import { useMutation } from "@tanstack/react-query";
import request from "@/services/request";
import useAppNavigation from "@/hook/helpers/useAppNavigation";

const CreateOrderPage = () => {
  const t = useTranslations();
  const { router } = useAppNavigation();

  const mutation = useMutation({
    mutationFn: (data) => request.post("/api/orders/create", data),
    onSuccess: () => {
      router.replace("/profile/employer/order");
    },
  });

  return <OrderForm mutationResult={mutation} title={t("Create Order")} />;
};

export default CreateOrderPage;
