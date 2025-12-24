import { ComponentPropsWithoutRef, ReactNode } from "react";
import { twMerge } from "tailwind-merge";

import Show from "../Show";

export interface EmptyProps extends ComponentPropsWithoutRef<"div"> {
  title?: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  actions?: ReactNode;
  centered?: boolean;
}

const Empty = ({
  title,
  description,
  icon,
  actions,
  centered = true,
  className,
  children,
  ...props
}: EmptyProps) => {
  const hasMeta = Boolean(title || description || icon || actions);
  const hasChildren = children !== undefined && children !== null;

  return (
    <div
      className={twMerge(
        "w-full rounded-lg border border-dashed border-gray-200 p-6",
        centered && "text-center",
        className
      )}
      {...props}
    >
      <Show when={hasChildren}>{children}</Show>

      <Show when={!hasChildren && hasMeta}>
        <Show when={Boolean(icon)}>
          <div
            className={twMerge(
              "mb-3 flex w-fit items-center justify-center rounded-full bg-gray-50 p-3",
              centered ? "mx-auto" : ""
            )}
          >
            {icon}
          </div>
        </Show>

        <Show when={Boolean(title)}>
          <div className="text-sm font-semibold text-gray-900">{title}</div>
        </Show>

        <Show when={Boolean(description)}>
          <div className="mt-1 text-sm text-gray-500">{description}</div>
        </Show>

        <Show when={Boolean(actions)}>
          <div
            className={twMerge(
              "mt-4 flex flex-wrap gap-2",
              centered ? "justify-center" : "justify-start"
            )}
          >
            {actions}
          </div>
        </Show>
      </Show>
    </div>
  );
};

export default Empty;
