import React, { forwardRef, InputHTMLAttributes } from "react";
import clsx from "clsx";
import HelperText from "../HelperText/HelperText";
import Label from "../Label/Label";

export interface TextFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  id?: string;
  name?: string;
  type?: string;
  value?: string | number;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  className?: string;
  wrapperClassName?: string;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  size?: "small" | "medium" | "large";
  error?: string;
  helperText?: string;
  disabled?: boolean;
  label?: string;
  required?: boolean;
  inputRef?: React.Ref<HTMLInputElement>;
}

const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  (
    {
      id,
      name,
      type = "text",
      value,
      onChange,
      placeholder,
      className,
      wrapperClassName,
      startIcon,
      endIcon,
      size = "medium",
      error,
      helperText,
      disabled,
      label,
      required,
      inputRef,
      ...props
    },
    ref
  ) => {
    const sizeClasses = {
      small: "h-9 text-sm px-3",
      medium: "h-11 text-base px-4",
      large: "h-12 text-lg px-5",
    };

    console.log({ error });

    return (
      <div className={clsx("w-full", wrapperClassName)}>
        {label && (
          <Label htmlFor={id} required={required} size={size}>
            {label}
          </Label>
        )}
        <div className="relative">
          {startIcon && (
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
              {startIcon}
            </span>
          )}
          <input
            id={id}
            name={name}
            type={type}
            value={value}
            onChange={onChange}
            disabled={disabled}
            placeholder={placeholder}
            required={required}
            ref={inputRef || ref}
            className={clsx(
              "w-full rounded-md border border-[#EFEFEF] bg-white transition-all",
              "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary",
              "disabled:cursor-not-allowed disabled:bg-gray-100 disabled:opacity-75",
              error && "border-red-500 focus:border-red-500 focus:ring-red-500",
              startIcon && "pl-10",
              endIcon && "pr-10",
              sizeClasses[size],
              className
            )}
            {...props}
          />
          {endIcon && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
              {endIcon}
            </span>
          )}
        </div>
        {(error || helperText) && (
          <HelperText
            variant={error ? "error" : "default"}
            size={size === "small" ? "small" : "medium"}
          >
            {error || helperText}
          </HelperText>
        )}
      </div>
    );
  }
);

TextField.displayName = "TextField";

export default TextField;
