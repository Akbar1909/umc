"use client";
import React from "react";
import { Inbox } from "lucide-react";
import { useTranslations } from "next-intl";
import { twMerge } from "tailwind-merge";

export interface EmptyProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}

const DEFAULT_TITLE = "Nothing here yet";
const DEFAULT_DESCRIPTION =
  "There’s nothing to show right now. Try refreshing, changing filters, or coming back later.";

function safeT(
  t: ReturnType<typeof useTranslations>,
  key: string,
  fallback: string
) {
  const value = t(key);
  return value === key ? fallback : value;
}

export function Empty({
  title,
  description,
  icon,
  className,
  children,
}: EmptyProps) {
  const t = useTranslations();
  const resolvedTitle = title ?? safeT(t, "empty.title", DEFAULT_TITLE);
  const resolvedDescription =
    description ?? safeT(t, "empty.description", DEFAULT_DESCRIPTION);

  return (
    <div
      role="status"
      className={twMerge(
        "w-full rounded-20 border border-stroke-soft-200 bg-white px-5 py-10",
        className
      )}
    >
      <div className="mx-auto flex max-w-xl flex-col items-center text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-stroke-soft-200 bg-gray-50">
          {icon ?? <Inbox className="h-6 w-6 text-text-sub-600" />}
        </div>

        <h3 className="mb-2 text-stroke-strong-950 text-lg font-semibold">
          {resolvedTitle}
        </h3>

        <p className="mb-0 text-text-sub-600 text-sm">{resolvedDescription}</p>

        {children ? <div className="mt-5">{children}</div> : null}
      </div>
    </div>
  );
}

export default Empty;
