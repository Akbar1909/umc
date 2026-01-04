import React, { forwardRef } from "react";
import PropTypes from "prop-types";
import clsx from "clsx";
import HelperText from "../HelperText/HelperText";
import Label from "../Label/Label";

const Textarea = forwardRef(
  (
    {
      id,
      name,
      value,
      onChange,
      placeholder,
      className,
      wrapperClassName,
      size = "medium",
      error,
      helperText,
      disabled,
      rows = 4,
      maxLength,
      showCount = false,
      label,
      required,
      ...props
    },
    ref
  ) => {
    const sizeClasses = {
      small: "text-sm px-3 py-2",
      medium: "text-base px-4 py-3",
      large: "text-lg px-5 py-4",
    };

    const currentLength = value?.length || 0;

    return (
      <div className={clsx("w-full", wrapperClassName)}>
        {label && (
          <Label htmlFor={id} required={required} size={size}>
            {label}
          </Label>
        )}
        <textarea
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          ref={ref}
          disabled={disabled}
          placeholder={placeholder}
          rows={rows}
          maxLength={maxLength}
          required={required}
          className={clsx(
            "w-full rounded-md border border-[#EFEFEF] bg-white transition-all",
            "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary",
            "disabled:cursor-not-allowed disabled:bg-gray-100 disabled:opacity-75",
            "resize-y min-h-[80px]",
            error && "border-red-500 focus:border-red-500 focus:ring-red-500",
            sizeClasses[size],
            className
          )}
          {...props}
        />

        <div className="flex justify-between items-start mt-1">
          <div className="flex-1">
            {(error || helperText) && (
              <HelperText
                variant={error ? "error" : "default"}
                size={size === "small" ? "small" : "medium"}
              >
                {error || helperText}
              </HelperText>
            )}
          </div>
          {showCount && maxLength && (
            <div
              className={clsx(
                "text-right text-sm",
                currentLength >= maxLength ? "text-red-500" : "text-gray-500"
              )}
            >
              {currentLength}/{maxLength}
            </div>
          )}
        </div>
      </div>
    );
  }
);

Textarea.displayName = "Textarea";

Textarea.propTypes = {
  id: PropTypes.string,
  name: PropTypes.string,
  value: PropTypes.string,
  onChange: PropTypes.func,
  placeholder: PropTypes.string,
  className: PropTypes.string,
  wrapperClassName: PropTypes.string,
  size: PropTypes.oneOf(["small", "medium", "large"]),
  error: PropTypes.string,
  helperText: PropTypes.string,
  disabled: PropTypes.bool,
  rows: PropTypes.number,
  maxLength: PropTypes.number,
  showCount: PropTypes.bool,
  label: PropTypes.string,
  required: PropTypes.bool,
};

export default Textarea;
