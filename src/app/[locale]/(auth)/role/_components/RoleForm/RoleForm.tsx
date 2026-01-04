"use client";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { array, object, string } from "yup";
import { useTranslations } from "next-intl";
import Button from "@/components/form-elements/Button/Button";
import { useMutation } from "@tanstack/react-query";
import request from "@/services/request";
import { notify } from "@/components/Alert";
import { useRouter } from "@/i18n/navigation";
import { PenTool, Briefcase, User, Check } from "lucide-react";
import clsx from "clsx";

interface RoleFormProps {
  onSuccess?: (roles: string[]) => void;
}

const roles = [
  {
    value: "BLOGGER",
    icon: PenTool,
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
    textColor: "text-blue-700",
    selectedBg: "bg-blue-100",
    selectedBorder: "border-blue-500",
    iconColor: "text-blue-600",
    checkBg: "bg-blue-500",
  },
  {
    value: "EMPLOYER",
    icon: Briefcase,
    bgColor: "bg-purple-50",
    borderColor: "border-purple-200",
    textColor: "text-purple-700",
    selectedBg: "bg-purple-100",
    selectedBorder: "border-purple-500",
    iconColor: "text-purple-600",
    checkBg: "bg-purple-500",
  },
  {
    value: "FREELANCER",
    icon: User,
    bgColor: "bg-green-50",
    borderColor: "border-green-200",
    textColor: "text-green-700",
    selectedBg: "bg-green-100",
    selectedBorder: "border-green-500",
    iconColor: "text-green-600",
    checkBg: "bg-green-500",
  },
];

const RoleForm = ({ onSuccess }: RoleFormProps) => {
  const t = useTranslations();
  const router = useRouter();

  const schema = object().shape({
    roles: array()
      .of(string())
      .min(1, "Please select at least one role")
      .required("Please select at least one role"),
  });

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      roles: [] as string[],
    },
  });

  const { mutate, isPending } = useMutation({
    mutationFn: (data: { roles: string[] }) => {
      // Send array of role codes as strings (e.g., ["BLOGGER", "EMPLOYER"])
      return request.patch("/api/roles/user", data.roles);
    },
    onSuccess: (_, variables) => {
      notify.success("Roles selected successfully");
      if (onSuccess) {
        onSuccess(variables.roles);
      } else {
        router.push("/profile");
      }
    },
    onError: (e: any) => {
      notify.error(e?.message || "Failed to save roles");
    },
  });

  const toggleRole = (role: string, currentRoles: string[]) => {
    if (currentRoles.includes(role)) {
      return currentRoles.filter((r) => r !== role);
    } else {
      return [...currentRoles, role];
    }
  };

  const onSubmit = (data: { roles: string[] }) => {
    mutate(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full">
      <div className="grid gap-4">
        <div className="mb-4">
          <label className="form-label fw500 fz16 dark-color mb-4 block">
            {t("select_roles") || "Select Your Roles"}
            <span className="text-danger">*</span>
          </label>
          <Controller
            name="roles"
            control={control}
            render={({ field }) => (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {roles.map((roleItem, index) => {
                  const isSelected =
                    field.value?.includes(roleItem.value) || false;
                  const Icon = roleItem.icon;

                  return (
                    <label
                      key={index}
                      className={clsx(
                        "relative cursor-pointer rounded-lg border-2 p-6 transition-all duration-300",
                        "flex flex-col items-center justify-center gap-3 min-h-[140px]",
                        "hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]",
                        isSelected
                          ? clsx(
                              roleItem.selectedBg,
                              roleItem.selectedBorder,
                              "shadow-md"
                            )
                          : clsx(
                              "bg-gray-50",
                              "border-gray-200",
                              "hover:border-gray-300"
                            )
                      )}
                    >
                      <input
                        type="checkbox"
                        className="absolute opacity-0 w-0 h-0"
                        checked={isSelected}
                        onChange={() => {
                          const newRoles = toggleRole(
                            roleItem.value,
                            field.value || []
                          );
                          field.onChange(newRoles);
                        }}
                      />
                      <div
                        className={clsx(
                          "w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300",
                          isSelected
                            ? "bg-white shadow-sm scale-110"
                            : "bg-white/50"
                        )}
                      >
                        <Icon
                          className={clsx(
                            "w-6 h-6 transition-colors duration-300",
                            isSelected ? roleItem.iconColor : "text-gray-600"
                          )}
                        />
                      </div>
                      <span
                        className={clsx(
                          "font-semibold text-base text-center transition-colors duration-300",
                          isSelected ? "text-gray-900" : "text-gray-700"
                        )}
                      >
                        {t(roleItem.value.toLowerCase()) || roleItem.value}
                      </span>
                      {isSelected && (
                        <div
                          className={clsx(
                            "absolute top-3 right-3 w-6 h-6 rounded-full flex items-center justify-center",
                            "transition-all duration-300 transform scale-100",
                            roleItem.checkBg,
                            "ring-2 ring-white shadow-sm"
                          )}
                        >
                          <Check
                            className="w-4 h-4 text-white"
                            strokeWidth={3}
                          />
                        </div>
                      )}
                    </label>
                  );
                })}
              </div>
            )}
          />
          {errors.roles && (
            <p className="text-danger mt-3 text-sm font-medium">
              {errors.roles.message}
            </p>
          )}
        </div>

        <div className="pt-2">
          <Button
            isPending={isPending}
            type="submit"
            isLoading={isSubmitting}
            fullWidth
          >
            {t("continue") || "Continue"}
          </Button>
        </div>
      </div>
    </form>
  );
};

export default RoleForm;
