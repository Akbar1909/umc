import React from "react";
import PropTypes from "prop-types";
import clsx from "clsx";

const HelperText = ({
  children,
  variant = "default",
  size = "medium",
  className,
}) => {
  const variantClasses = {
    default: "text-gray-500",
    error: "!text-red-500",
    success: "text-green-500",
    warning: "text-yellow-600",
  };

  const sizeClasses = {
    small: "text-xs",
    medium: "text-sm",
    large: "text-base",
  };

  return (
    <p
      className={clsx(
        "mt-1 font-normal",
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
    >
      {children}
    </p>
  );
};

HelperText.propTypes = {
  children: PropTypes.node.isRequired,
  variant: PropTypes.oneOf(["default", "error", "success", "warning"]),
  size: PropTypes.oneOf(["small", "medium", "large"]),
  className: PropTypes.string,
};

export default HelperText;
