"use client";

import { useTranslations } from "next-intl";
import { X } from "lucide-react";
import { useState } from "react";
import { Link } from "@/i18n/navigation";

const ProfileIncompleteBanner = () => {
  const t = useTranslations();
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <div className="sticky top-0 z-50 bg-yellow-400 border-b border-yellow-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center gap-4 py-0.5">
          <p className="text-xs text-gray-900 mb-0">
            {t("profile_incomplete_message")}{" "}
            <Link
              href="/fill-profile"
              className="font-semibold text-gray-900 hover:text-gray-700 underline"
            >
              {t("complete_now")}
            </Link>
          </p>
          <button
            onClick={() => setIsVisible(false)}
            className="text-gray-700 hover:text-gray-900"
            aria-label="Close"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfileIncompleteBanner;
