import { useState, useCallback } from "react";
import { z } from "zod";
import { validate, ValidationError, ValidationResult, DataQualityFlag } from "./validation";

export interface FormFieldError {
  field: string;
  message: string;
}

export interface FormValidationState {
  errors: FormFieldError[];
  flags: DataQualityFlag[];
  isValid: boolean;
}

export function useFormValidation<T>() {
  const [state, setState] = useState<FormValidationState>({
    errors: [],
    flags: [],
    isValid: true,
  });

  const validateForm = useCallback(
    (schema: z.ZodSchema, data: unknown): ValidationResult<T> => {
      const result = validate<T>(schema, data);
      setState({
        errors: result.errors.map((e) => ({
          field: e.field,
          message: e.message,
        })),
        flags: [],
        isValid: result.success,
      });
      return result;
    },
    []
  );

  const validateWithFlags = useCallback(
    (schema: z.ZodSchema, data: unknown, flagFn: (data: any) => DataQualityFlag[]): ValidationResult<T> => {
      const result = validate<T>(schema, data);
      const flags = result.success ? flagFn(data) : [];
      setState({
        errors: result.errors.map((e) => ({
          field: e.field,
          message: e.message,
        })),
        flags,
        isValid: result.success && flags.every((f) => f.severity !== "error"),
      });
      return result;
    },
    []
  );

  const addFieldError = useCallback((field: string, message: string) => {
    setState((prev) => ({
      ...prev,
      errors: [...prev.errors.filter((e) => e.field !== field), { field, message }],
      isValid: false,
    }));
  }, []);

  const clearFieldError = useCallback((field: string) => {
    setState((prev) => ({
      ...prev,
      errors: prev.errors.filter((e) => e.field !== field),
    }));
  }, []);

  const clearErrors = useCallback(() => {
    setState({ errors: [], flags: [], isValid: true });
  }, []);

  const getFieldError = useCallback(
    (field: string): string | undefined => state.errors.find((e) => e.field === field)?.message,
    [state.errors]
  );

  return {
    ...state,
    validateForm,
    validateWithFlags,
    addFieldError,
    clearFieldError,
    clearErrors,
    getFieldError,
  };
}
