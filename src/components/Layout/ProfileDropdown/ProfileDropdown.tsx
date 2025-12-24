import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, LogOut, Settings } from "lucide-react";
import Show from "@/components/Show";
import ModalPro from "@/components/ModalPro";
import { useTranslations } from "next-intl";
import Button from "@/components/form-elements/Button";
import { useLogout } from "@/hook/helpers/useLogout";
import FloatingPanel from "@/components/FloatingPanel";
import { Link } from "@/i18n/navigation";

interface ProfileDropdownProps {
  onProfile?: () => void;
  onLogout?: () => void;
  onSettings?: () => void;
  avatarUrl?: string;
}

export default function ProfileDropdown({
  onProfile,
  onLogout,
  onSettings,
  avatarUrl,
}: ProfileDropdownProps) {
  const t = useTranslations();
  const [modal, setModal] = useState("closed");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const { mutate, isPending } = useLogout();

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, []);

  const hasAvatar = Boolean(avatarUrl);

  return (
    <div className="relative inline-block" ref={ref}>
      <FloatingPanel
        toggler={
          <button className="flex items-center justify-center w-9 h-9  rounded-full hover:bg-gray-100 transition border border-gray-200 bg-white">
            {hasAvatar ? (
              <img
                src={avatarUrl}
                alt="avatar"
                className="w-9 h-9 rounded-full object-cover"
              />
            ) : (
              <User size={18} className="text-gray-600" />
            )}
          </button>
        }
      >
        <div>
          <Link
            className="flex items-center gap-2 px-3 py-2.5 hover:bg-gray-100 w-full text-left text-sm transition"
            href="/profile"
          >
            <User size={16} /> {t("See Profile")}
          </Link>

          <button
            className="flex items-center gap-2 px-3 py-2.5 hover:bg-gray-100 w-full text-left text-sm transition text-red-600"
            onClick={() => {
              onLogout?.();
              setModal("logout");
            }}
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </FloatingPanel>

      <Show when={modal === "logout"}>
        <ModalPro open onClose={() => setModal("closed")} title={t("Logout")}>
          <form
            onSubmit={(e) => {
              e.preventDefault();

              mutate();
            }}
            className="space-y-4"
          >
            <p className="text-gray-700 text-sm">
              {t("Are you sure you want to logout?")}
            </p>

            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                type="button"
                onClick={() => setModal("closed")}
              >
                {t("Cancel")}
              </Button>

              <Button isPending={isPending} variant="danger" type="submit">
                {t("Logout")}
              </Button>
            </div>
          </form>
        </ModalPro>
      </Show>
    </div>
  );
}
