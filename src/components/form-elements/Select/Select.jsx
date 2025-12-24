import React from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import ReactSelect from 'react-select';
import Label from '../Label/Label';
import HelperText from '../HelperText/HelperText';

const sizeMap = {
  small: { minHeight: 36, fontSize: 13, padding: '4px 8px' },
  medium: { minHeight: 44, fontSize: 15, padding: '6px 10px' },
  large: { minHeight: 52, fontSize: 17, padding: '8px 12px' }
};

const Select = ({
  id,
  name,
  label,
  required = false,
  options = [],
  isMulti = false,
  placeholder = '',
  value,
  onChange,
  size = 'medium',
  error,
  helperText,
  className,
  wrapperClassName,
  isClearable = true,
  isSearchable = true,
  disabled = false,
  getOptionLabel,
  getOptionValue,
  noOptionsMessage = () => 'No options',
  ...props
}) => {
  const sizeCfg = sizeMap[size] || sizeMap.medium;

  const customStyles = {
    control: (provided, state) => ({
      ...provided,
      minHeight: sizeCfg.minHeight,
      height: sizeCfg.minHeight,
      padding: 0,
      borderRadius: 8,
      borderColor: error ? '#ef4444' /* red-500 */ : (state.isFocused ? '#0ea5a4' /* primary */ : '#eaeaea'),
      boxShadow: state.isFocused ? '0 0 0 3px rgba(14,165,164,0.06)' : provided.boxShadow,
      backgroundColor: disabled ? '#f8fafc' : '#ffffff',
      cursor: disabled ? 'not-allowed' : 'pointer'
    }),
    valueContainer: (provided) => ({
      ...provided,
      padding: sizeCfg.padding,
      fontSize: sizeCfg.fontSize
    }),
    input: (provided) => ({
      ...provided,
      margin: 0,
      padding: 0,
      fontSize: sizeCfg.fontSize
    }),
    singleValue: (provided) => ({
      ...provided,
      fontSize: sizeCfg.fontSize,
      color: '#111827'
    }),
    placeholder: (provided) => ({
      ...provided,
      fontSize: sizeCfg.fontSize,
      color: '#6b7280'
    }),
    multiValue: (provided) => ({
      ...provided,
      backgroundColor: '#eef2ff'
    }),
    multiValueLabel: (provided) => ({
      ...provided,
      color: '#1f2937'
    }),
    menu: (provided) => ({
      ...provided,
      zIndex: 9999,
      borderRadius: 8,
      boxShadow: '0 6px 18px rgba(15,23,42,0.08)'
    }),
    option: (provided, state) => ({
      ...provided,
      fontSize: sizeCfg.fontSize,
      backgroundColor: state.isFocused ? '#f1f5f9' : 'transparent',
      color: '#111827',
      cursor: 'pointer'
    })
  };

  const handleChange = (selected) => {
    if (onChange) {
      // keep same shape as react-select (selected option(s))
      onChange(selected);
    }
  };

  return (
    <div className={clsx('w-full', wrapperClassName)}>
      {label && (
        <Label htmlFor={id} required={required} size={size}>
          {label}
        </Label>
      )}

      <ReactSelect
        inputId={id}
        name={name}
        value={value}
        onChange={handleChange}
        options={options}
        isMulti={isMulti}
        placeholder={placeholder}
        styles={customStyles}
        isClearable={isClearable}
        isSearchable={isSearchable}
        isDisabled={disabled}
        getOptionLabel={getOptionLabel}
        getOptionValue={getOptionValue}
        noOptionsMessage={noOptionsMessage}
        classNamePrefix="react-select"
        className={clsx(className)}
        {...props}
      />

      {(error || helperText) && (
        <HelperText variant={error ? 'error' : 'default'} size={size === 'small' ? 'small' : 'medium'}>
          {error || helperText}
        </HelperText>
      )}
    </div>
  );
};

Select.propTypes = {
  id: PropTypes.string,
  name: PropTypes.string,
  label: PropTypes.string,
  required: PropTypes.bool,
  options: PropTypes.array,
  isMulti: PropTypes.bool,
  placeholder: PropTypes.string,
  value: PropTypes.any,
  onChange: PropTypes.func,
  size: PropTypes.oneOf(['small', 'medium', 'large']),
  error: PropTypes.string,
  helperText: PropTypes.string,
  className: PropTypes.string,
  wrapperClassName: PropTypes.string,
  isClearable: PropTypes.bool,
  isSearchable: PropTypes.bool,
  disabled: PropTypes.bool,
  getOptionLabel: PropTypes.func,
  getOptionValue: PropTypes.func,
  noOptionsMessage: PropTypes.func
};

export default Select;
