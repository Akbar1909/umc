import React from 'react';
import PropTypes from 'prop-types';
import { NumericFormat } from 'react-number-format';
import TextField from '../TextField/TextField';

/**
 * NumberField
 * - Uses react-number-format's NumericFormat for formatting
 * - Renders TextField as the input (via customInput) so it keeps same design system
 *
 * Notes:
 * - onValueChange and onChange both supported. onChange will receive a synthetic event
 *   in the shape { target: { name, value } } where value is the numeric value (float) if available,
 *   otherwise the formatted string.
 * - Passes any TextField props (label, helperText, size, startIcon, endIcon, wrapperClassName, etc.)
 */
const NumberField = ({
  id,
  name,
  value,
  onChange,
  onValueChange,
  thousandSeparator = true,
  decimalScale,
  fixedDecimalScale = false,
  prefix,
  suffix,
  allowNegative = false,
  className,
  wrapperClassName,
  size = 'medium',
  error,
  helperText,
  label,
  required,
  disabled,
  ...rest
}) => {
  const handleValueChange = (vals) => {
    // vals: { value, formattedValue, floatValue }
    if (onChange) {
      const syntheticEvent = {
        target: {
          name,
          value: vals.floatValue ?? vals.value
        }
      };
      onChange(syntheticEvent);
    }
    if (onValueChange) {
      onValueChange(vals);
    }
  };

  return (
    <NumericFormat
      id={id}
      name={name}
      value={value}
      onValueChange={handleValueChange}
      thousandSeparator={thousandSeparator}
      decimalScale={decimalScale}
      fixedDecimalScale={fixedDecimalScale}
      prefix={prefix}
      suffix={suffix}
      allowNegative={allowNegative}
      customInput={TextField}
      // forward design/system props to TextField
      className={className}
      wrapperClassName={wrapperClassName}
      size={size}
      error={error}
      helperText={helperText}
      label={label}
      required={required}
      disabled={disabled}
      {...rest}
    />
  );
};

NumberField.propTypes = {
  id: PropTypes.string,
  name: PropTypes.string,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onChange: PropTypes.func, // synthetic event: { target: { name, value } }
  onValueChange: PropTypes.func, // raw NumericFormat value object
  thousandSeparator: PropTypes.oneOfType([PropTypes.bool, PropTypes.string]),
  decimalScale: PropTypes.number,
  fixedDecimalScale: PropTypes.bool,
  prefix: PropTypes.string,
  suffix: PropTypes.string,
  allowNegative: PropTypes.bool,
  className: PropTypes.string, // input className forwarded to TextField
  wrapperClassName: PropTypes.string, // root wrapper
  size: PropTypes.oneOf(['small', 'medium', 'large']),
  error: PropTypes.string,
  helperText: PropTypes.string,
  label: PropTypes.string,
  required: PropTypes.bool,
  disabled: PropTypes.bool
};

export default NumberField;