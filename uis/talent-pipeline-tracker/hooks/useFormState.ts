"use client";

import { useState } from "react";

/** Valores, errores por campo y error general de un formulario de texto. */
export function useFormState<T extends Record<string, string>>(initialValues: T) {
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);

  function setField<K extends keyof T>(name: K, value: T[K]) {
    setValues((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => {
      if (!previous[name]) return previous;
      const next = { ...previous };
      delete next[name];
      return next;
    });
  }

  return { values, errors, formError, setField, setErrors, setFormError };
}
