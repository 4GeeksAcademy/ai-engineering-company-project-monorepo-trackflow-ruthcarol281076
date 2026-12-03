import type { ApiValidationIssue, RecordCreate, RecordOut } from "@/types/records";

export const CANDIDATE_FIELD_LABELS = {
  full_name: "Nombre completo",
  email: "Email",
  phone: "Teléfono",
  position: "Puesto",
  experience_years: "Años de experiencia",
  linkedin_url: "LinkedIn",
  cv_url: "Enlace al CV",
} as const;

export type CandidateFieldName = keyof typeof CANDIDATE_FIELD_LABELS;
export type CandidateFormValues = Record<CandidateFieldName, string>;
export type CandidateFormErrors = Partial<Record<CandidateFieldName, string>>;

const REQUIRED_FIELDS: CandidateFieldName[] = ["full_name", "email", "phone", "position", "experience_years"];
const URL_FIELDS: CandidateFieldName[] = ["linkedin_url", "cv_url"];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NON_NEGATIVE_NUMBER_PATTERN = /^\d+(\.\d+)?$/;

export const EMPTY_CANDIDATE_FORM: CandidateFormValues = {
  full_name: "",
  email: "",
  phone: "",
  position: "",
  experience_years: "",
  linkedin_url: "",
  cv_url: "",
};

export function toFormValues(record: RecordOut): CandidateFormValues {
  return {
    full_name: record.full_name,
    email: record.email,
    phone: record.phone,
    position: record.position,
    experience_years: String(record.experience_years),
    linkedin_url: record.linkedin_url ?? "",
    cv_url: record.cv_url ?? "",
  };
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function validateCandidateForm(values: CandidateFormValues): CandidateFormErrors {
  const errors: CandidateFormErrors = {};

  for (const name of REQUIRED_FIELDS) {
    if (!values[name].trim()) errors[name] = `${CANDIDATE_FIELD_LABELS[name]} es obligatorio.`;
  }

  const email = values.email.trim();
  if (email && !errors.email && !EMAIL_PATTERN.test(email)) errors.email = "Introduce un email válido.";

  const years = values.experience_years.trim();
  if (years && !errors.experience_years && !NON_NEGATIVE_NUMBER_PATTERN.test(years)) {
    errors.experience_years = "Introduce un número mayor o igual que 0.";
  }

  for (const name of URL_FIELDS) {
    const value = values[name].trim();
    if (value && !isHttpUrl(value)) errors[name] = "Introduce una URL válida que empiece por https://.";
  }

  return errors;
}

export function toRecordPayload(values: CandidateFormValues): RecordCreate {
  const optional = (value: string) => value.trim() || null;
  return {
    full_name: values.full_name.trim(),
    email: values.email.trim(),
    phone: values.phone.trim(),
    position: values.position.trim(),
    experience_years: Number(values.experience_years.trim()),
    linkedin_url: optional(values.linkedin_url),
    cv_url: optional(values.cv_url),
  };
}

/** Asocia cada error 422 de la API al campo indicado en `loc`, si existe en el formulario. */
export function applyApiIssues(issues: ApiValidationIssue[]): CandidateFormErrors {
  const errors: CandidateFormErrors = {};
  for (const issue of issues) {
    const name = issue.loc.at(-1);
    if (typeof name === "string" && name in CANDIDATE_FIELD_LABELS) {
      errors[name as CandidateFieldName] = "Revisa este campo.";
    }
  }
  return errors;
}
