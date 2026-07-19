import React from 'react';
import {
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Checkbox,
  FormControlLabel,
} from '@mui/material';

export interface FormFieldProps {
  type?: 'text' | 'number' | 'email' | 'password' | 'date' | 'datetime' | 'select' | 'checkbox' | 'textarea';
  label?: string;
  name: string;
  value?: any;
  onChange?: (value: any) => void;
  options?: { label: string; value: any }[];
  error?: string | boolean;
  helperText?: string;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  fullWidth?: boolean;
  multiline?: boolean;
  rows?: number;
  size?: 'small' | 'medium';
  margin?: 'none' | 'dense' | 'normal';
}

function FormField({
  type = 'text',
  label,
  name,
  value,
  onChange,
  options,
  error,
  helperText,
  required = false,
  disabled = false,
  placeholder,
  fullWidth = true,
  multiline = false,
  rows = 3,
  size = 'small',
  margin = 'normal',
}: FormFieldProps): React.ReactElement {
  const showError = Boolean(error);
  const helpText = typeof error === 'string' ? error : helperText;

  if (type === 'select') {
    return (
      <FormControl fullWidth={fullWidth} error={showError} size={size} margin={margin as any} required={required}>
        {label && <InputLabel>{label}</InputLabel>}
        <Select
          name={name}
          value={value ?? ''}
          label={label}
          disabled={disabled}
          onChange={(e) => onChange?.(e.target.value)}
        >
          {options?.map((opt) => (
            <MenuItem key={String(opt.value)} value={opt.value}>
              {opt.label}
            </MenuItem>
          ))}
        </Select>
        {helpText && <FormHelperText>{helpText}</FormHelperText>}
      </FormControl>
    );
  }

  if (type === 'checkbox') {
    return (
      <FormControlLabel
        control={
          <Checkbox
            name={name}
            checked={Boolean(value)}
            onChange={(e) => onChange?.(e.target.checked)}
            disabled={disabled}
          />
        }
        label={label || ''}
      />
    );
  }

  const inputType = type === 'datetime' ? 'datetime-local' : type;

  return (
    <TextField
      type={inputType}
      name={name}
      label={label}
      value={value ?? ''}
      onChange={(e) => {
        const val = type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value;
        onChange?.(val);
      }}
      error={showError}
      helperText={helpText}
      required={required}
      disabled={disabled}
      placeholder={placeholder}
      fullWidth={fullWidth}
      multiline={multiline || type === 'textarea'}
      rows={multiline || type === 'textarea' ? rows : undefined}
      size={size}
      margin={margin as any}
    />
  );
}

export default FormField;
