import React from "react";
import clsx from "clsx";

const sizeClasses = {
  small: "h-9 text-sm px-3",
  medium: "h-11 text-base px-4",
  large: "h-12 text-lg px-5",
} as const;

const spinnerSizes = {
  small: 14,
  medium: 16,
  large: 18,
} as const;

type ButtonSize = keyof typeof sizeClasses;
type ButtonType = "button" | "submit" | "reset";

const variantClasses = {
  primary: "bg-primary text-white hover:bg-primary-dark",
  danger: "bg-red-600 text-white hover:bg-red-700",
  secondary: "bg-gray-200 text-gray-800 hover:bg-gray-300",
  outline: "border border-gray-300 text-gray-700 hover:bg-gray-100",
} as const;

type ButtonVariant = keyof typeof variantClasses;

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children?: React.ReactNode;
  type?: ButtonType;
  size?: ButtonSize;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  isLoading?: boolean;
  isPending?: boolean;
  disabled?: boolean;
  className?: string;
  fullWidth?: boolean;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  variant?: ButtonVariant;
}

const Button: React.FC<ButtonProps> = ({
  children,
  type = "button",
  size = "medium",
  startIcon,
  endIcon,
  isLoading = false,
  isPending = false,
  disabled = false,
  className,
  fullWidth = false,
  onClick,
  variant = "primary",
  ...props
}) => {
  const showSpinner = isLoading || isPending;
  const isDisabled = disabled || showSpinner;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      aria-busy={showSpinner}
      className={clsx(
        "inline-flex items-center cursor-pointer justify-center rounded-md font-medium transition",
        variantClasses[variant],
        sizeClasses[size],
        fullWidth && "w-full",
        className
      )}
      {...props}
    >
      {showSpinner && (
        <svg
          className="animate-spin mr-2"
          width={spinnerSizes[size]}
          height={spinnerSizes[size]}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <circle
            cx="12"
            cy="12"
            r="10"
            stroke="rgba(255,255,255,0.25)"
            strokeWidth="4"
          />
          <path
            d="M22 12a10 10 0 00-10-10"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </svg>
      )}

      {!showSpinner && startIcon && (
        <span className="mr-2 inline-flex items-center" aria-hidden="true">
          {startIcon}
        </span>
      )}

      <span className={clsx(showSpinner && "opacity-75")}>{children}</span>

      {!showSpinner && endIcon && (
        <span className="ml-2 inline-flex items-center" aria-hidden="true">
          {endIcon}
        </span>
      )}
    </button>
  );
};

export default Button;
