"use client";
import useGetUserFullInfo from "@/hook/endpoints/user/useGetUserFullInfo";
import React, { Fragment } from "react";

const LayoutClient = ({ children }) => {
  const { isLoading } = useGetUserFullInfo();

  return <Fragment key={isLoading}>{children}</Fragment>;
};

export default LayoutClient;
