import React from "react";
import { Shield } from "lucide-react";
import { useTranslations } from "next-intl";
import Button from "@/components/form-elements/Button";

type Props = {
  user: any;
  isEditing: boolean;
  isSaving?: boolean;
  showActions?: boolean;
  onEdit: () => void;
  onCancel: () => void;
  onSave: () => void;
};

export const ProfileHeader = ({
  user,
  isEditing,
  isSaving,
  showActions = true,
  onEdit,
  onCancel,
  onSave,
}: Props) => {
  const t = useTranslations();

  return (
    <div className="p-8 border-b border-slate-50 bg-white rounded-2xl shadow-sm">
      <div className="flex items-start gap-6">
        <div className="flex-1">
          <div className="flex items-center justify-between gap-4 mb-2">
            <h1 className="text-xl font-bold text-slate-800 truncate">
              {user?.username || t("Profile")}
            </h1>

            {showActions && (
              <div className="flex items-center gap-2">
                {isEditing ? (
                  <>
                    <Button
                      variant="outline"
                      onClick={onCancel}
                      disabled={!!isSaving}
                    >
                      {t("Cancel")}
                    </Button>
                    <Button onClick={onSave} isPending={!!isSaving}>
                      {t("Save Changes")}
                    </Button>
                  </>
                ) : (
                  <Button onClick={onEdit}>{t("Edit Profile")}</Button>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {(user?.roles || [])
              .filter((r: any) => !r?.deleted)
              .map((role: any) => (
                <span
                  key={role?.id || role?.code || role?.name}
                  className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium"
                >
                  <Shield className="w-3 h-3" />
                  {role?.name || role?.code}
                </span>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};
