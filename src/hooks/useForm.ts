import { useState, useCallback } from 'react';
import { FormData, FormErrors, FormField } from '../types';
import { ERROR_MESSAGES } from '../constants';

interface UseFormProps {
  initialValues: FormData;
  fields: FormField[];
  onSubmit: (values: FormData) => void;
}

interface UseFormReturn {
  values: FormData;
  errors: FormErrors;
  touched: { [key: string]: boolean };
  handleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleBlur: (e: React.FocusEvent<HTMLInputElement>) => void;
  handleSubmit: (e: React.FormEvent) => void;
  setFieldValue: (field: string, value: any) => void;
  setFieldError: (field: string, error: string) => void;
  resetForm: () => void;
  isValid: boolean;
}

export const useForm = ({ initialValues, fields, onSubmit }: UseFormProps): UseFormReturn => {
  const [values, setValues] = useState<FormData>(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<{ [key: string]: boolean }>({});

  const validateField = useCallback(
    (name: string, value: any): string | undefined => {
      const field = fields.find((f) => f.name === name);
      if (!field) return undefined;

      if (field.required && !value) {
        return ERROR_MESSAGES.REQUIRED_FIELD;
      }

      if (field.validation?.pattern && value) {
        const isValid = field.validation.pattern.test(value);
        if (!isValid) {
          return field.validation.message || ERROR_MESSAGES.INVALID_EMAIL;
        }
      }

      return undefined;
    },
    [fields]
  );

  const validateForm = useCallback((): FormErrors => {
    const newErrors: FormErrors = {};
    fields.forEach((field) => {
      const error = validateField(field.name, values[field.name]);
      if (error) {
        newErrors[field.name] = error;
      }
    });
    return newErrors;
  }, [fields, values, validateField]);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      setValues((prev) => ({ ...prev, [name]: value }));
      const error = validateField(name, value);
      setErrors((prev) => ({ ...prev, [name]: error || '' }));
    },
    [validateField]
  );

  const handleBlur = useCallback(
    (e: React.FocusEvent<HTMLInputElement>) => {
      const { name } = e.target;
      setTouched((prev) => ({ ...prev, [name]: true }));
      const error = validateField(name, values[name]);
      setErrors((prev) => ({ ...prev, [name]: error || '' }));
    },
    [validateField, values]
  );

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const newErrors = validateForm();
      setErrors(newErrors);

      if (Object.keys(newErrors).length === 0) {
        onSubmit(values);
      }
    },
    [validateForm, values, onSubmit]
  );

  const setFieldValue = useCallback((field: string, value: any) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    const error = validateField(field, value);
    setErrors((prev) => ({ ...prev, [field]: error || '' }));
  }, [validateField]);

  const setFieldError = useCallback((field: string, error: string) => {
    setErrors((prev) => ({ ...prev, [field]: error }));
  }, []);

  const resetForm = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  }, [initialValues]);

  const isValid = Object.keys(errors).length === 0;

  return {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    handleSubmit,
    setFieldValue,
    setFieldError,
    resetForm,
    isValid,
  };
}; 