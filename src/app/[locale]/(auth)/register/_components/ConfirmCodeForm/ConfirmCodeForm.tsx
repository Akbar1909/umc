"use client";
import React, { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useTranslations } from "next-intl";
import Button from "@/components/form-elements/Button/Button";

const schema = yup.object().shape({
  code: yup
    .string()
    .required("Confirmation code is required")
    .length(6, "Code must be 6 digits")
    .matches(/^\d+$/, "Code must contain only numbers"),
});

interface ConfirmCodeFormProps {
  email?: string;
  onSubmit?: (code: string) => void | Promise<void>;
  onResend?: () => void | Promise<void>;
  isPending?: boolean;
}

const ConfirmCodeForm: React.FC<ConfirmCodeFormProps> = ({
  email,
  onSubmit: onSubmitProp,
  onResend: onResendProp,
  isPending = false,
}) => {
  const t = useTranslations();
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const {
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      code: "",
    },
  });

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    } else {
      setCanResend(true);
    }
  }, [timer]);

  useEffect(() => {
    // Auto-focus first input on mount
    inputRefs.current[0]?.focus();
  }, []);

  const handleChange = (index: number, value: string) => {
    // Only allow digits
    if (value && !/^\d$/.test(value)) return;

    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);

    // Update form value
    const fullCode = newCode.join("");
    setValue("code", fullCode);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace") {
      if (!code[index] && index > 0) {
        // Move to previous input if current is empty
        inputRefs.current[index - 1]?.focus();
      } else {
        // Clear current input
        const newCode = [...code];
        newCode[index] = "";
        setCode(newCode);
        setValue("code", newCode.join(""));
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").slice(0, 6);

    if (/^\d+$/.test(pastedData)) {
      const newCode = pastedData
        .split("")
        .concat(Array(6 - pastedData.length).fill(""));
      setCode(newCode.slice(0, 6));
      setValue("code", pastedData);

      // Focus last filled input or next empty
      const nextIndex = Math.min(pastedData.length, 5);
      inputRefs.current[nextIndex]?.focus();
    }
  };

  const onSubmit = async (data: { code: string }) => {
    if (onSubmitProp) {
      await onSubmitProp(data.code);
    }
  };

  const handleResend = async () => {
    if (!canResend) return;

    setTimer(60);
    setCanResend(false);
    setCode(["", "", "", "", "", ""]);
    setValue("code", "");
    inputRefs.current[0]?.focus();

    if (onResendProp) {
      await onResendProp();
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-semibold mb-2">
          {t("confirm_email") || "Confirm your email"}
        </h2>
        <p className="text-gray-600">
          {t("code_sent_to") || "We sent a code to"}{" "}
          <span className="font-medium">{email || "your email"}</span>
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="w-full">
        <div className="mb-6">
          <label className="block text-sm font-medium mb-3 text-center">
            {t("enter_code") || "Enter confirmation code"}
          </label>

          <div className="flex justify-center gap-2 mb-2">
            {code.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputRefs.current[index] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={index === 0 ? handlePaste : undefined}
                className={`w-12 h-14 text-center text-2xl font-semibold border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
                  errors.code
                    ? "border-red-500 focus:ring-red-500"
                    : "border-gray-300 focus:border-blue-500"
                }`}
              />
            ))}
          </div>

          {errors.code && (
            <p className="text-red-500 text-sm text-center mt-2">
              {errors.code.message}
            </p>
          )}
        </div>

        <Button type="submit" isLoading={isPending} fullWidth>
          {t("verify_code") || "Verify Code"}
        </Button>

        <div className="text-center mt-4">
          {canResend ? (
            <button
              type="button"
              onClick={handleResend}
              className="text-blue-600 hover:text-blue-700 font-medium text-sm"
            >
              {t("resend_code") || "Resend code"}
            </button>
          ) : (
            <p className="text-gray-500 text-sm">
              {t("resend_in") || "Resend code in"} {timer}s
            </p>
          )}
        </div>
      </form>
    </div>
  );
};

export default ConfirmCodeForm;
