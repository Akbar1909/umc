import React from "react";
import { Building2, User } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ProfileType } from "./types";

type Props = {
  value: ProfileType;
  onChange: (next: ProfileType) => void;
  disabled?: boolean;
};

const ToggleButton = ({
  active,
  disabled,
  children,
  onClick,
}: {
  active: boolean;
  disabled?: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className={[
      "px-6 py-3 rounded-lg font-medium transition-all flex items-center gap-2",
      disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer",
      active
        ? "bg-[#5bbb7b] text-white shadow-md"
        : "text-slate-600 hover:text-slate-800 hover:bg-slate-50",
    ].join(" ")}
  >
    {children}
  </button>
);

export const ProfileTypeToggle = ({ value, onChange, disabled }: Props) => {
  const t = useTranslations();

  return (
    <div className="mb-6 flex justify-center">
      <div className="inline-flex p-1 rounded-xl bg-white border border-slate-100 shadow-sm">
        <ToggleButton
          active={value === "Employer"}
          disabled={disabled}
          onClick={() => onChange("Employer")}
        >
          <Building2 className="w-4 h-4" />
          {t("Employer")}
        </ToggleButton>
        <ToggleButton
          active={value === "Blogger"}
          disabled={disabled}
          onClick={() => onChange("Blogger")}
        >
          <User className="w-4 h-4" />
          {t("Blogger")}
        </ToggleButton>
        <ToggleButton
          active={value === "Freelancer"}
          disabled={disabled}
          onClick={() => onChange("Freelancer")}
        >
          <User className="w-4 h-4" />
          {t("Freelancer")}
        </ToggleButton>
      </div>
    </div>
  );
};
