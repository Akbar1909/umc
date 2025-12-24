import React from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';

const Label = ({ 
  children, 
  htmlFor,
  required = false,
  size = 'medium',
  className,
  ...props 
}) => {
  const sizeClasses = {
    small: 'text-sm',
    medium: 'text-base',
    large: 'text-lg'
  };

  return (
    <label
      htmlFor={htmlFor}
      className={clsx(
        'mb-1.5 inline-block font-medium text-gray-900',
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {children}
      {required && (
        <span className="ml-1 text-red-500" aria-hidden="true">
          *
        </span>
      )}
    </label>
  );
};

Label.propTypes = {
  children: PropTypes.node.isRequired,
  htmlFor: PropTypes.string,
  required: PropTypes.bool,
  size: PropTypes.oneOf(['small', 'medium', 'large']),
  className: PropTypes.string
};

export default Label;