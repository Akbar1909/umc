import { forwardRef, useEffect } from "react";
import { useIMask } from "react-imask";

import TextField, { TextFieldProps } from "../TextField/TextField";

export interface MaskedFieldProps
  extends Omit<TextFieldProps, "onChange" | "value"> {
  variant?: "phone-number" | "passport" | "trade-time";
  value?: string;
  onChange?: (value: string) => void;
  autoCapitalize?: boolean;
}

const MaskedField = forwardRef<HTMLInputElement, MaskedFieldProps>(
  (props, ref) => {
    const {
      autoCapitalize = false,
      onChange,
      variant = "phone-number",
      value,
      ...textFieldProps
    } = props;

    const conf = {
      "phone-number": {
        mask: "+998 (00) 000-00-00",
        lazy: false,
        placeholderChar: "_",
      },
      passport: {
        mask: "aa0000000",
        lazy: false,
        placeholderChar: "_",
        definitions: {
          a: /[a-zA-Z]/,
        },
      },
      "trade-time": {
        mask: "00:00:00:000",
        lazy: false,
        placeholderChar: "_",
      },
    };

    const {
      ref: maskRef,
      value: maskedValue,
      setValue,
    } = useIMask(conf[variant], {
      onAccept: (value) => {
        const finalValue = autoCapitalize ? value.toUpperCase() : value;
        onChange?.(finalValue);
      },
    });

    // Sync external value changes with mask
    useEffect(() => {
      if (value !== undefined && value !== maskedValue) {
        setValue(value);
      }
    }, [value, maskedValue, setValue]);

    return (
      <TextField
        {...textFieldProps}
        inputRef={maskRef}
        ref={ref}
        value={maskedValue}
        onChange={() => {}} // IMask handles changes
      />
    );
  }
);

MaskedField.displayName = "MaskedField";

export default MaskedField;
