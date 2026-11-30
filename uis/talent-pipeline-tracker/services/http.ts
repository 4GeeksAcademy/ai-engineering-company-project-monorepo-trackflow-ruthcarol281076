import type { ApiValidationIssue } from "@/types/records";
import { API_BASE_URL } from "./config";

export type ApiErrorKind = "network" | "not_found" | "validation" | "server" | "unknown";

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status: number | null;
  readonly issues: ApiValidationIssue[];

  constructor(
    kind: ApiErrorKind,
    message: string,
    status: number | null = null,
    issues: ApiValidationIssue[] = [],
  ) {
    super(message);
    this.name = "ApiError";
    this.kind = kind;
    this.status = status;
    this.issues = issues;
  }
}

const SERVER_MESSAGE = "El servidor no ha podido completar la operación. Inténtalo de nuevo.";
const NETWORK_MESSAGE = "No se ha podido conectar con la API. Revisa tu conexión e inténtalo de nuevo.";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

async function readJson(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

async function toApiError(response: Response): Promise<ApiError> {
  const body = await readJson(response);

  if (response.status === 422) {
    const issues = isRecord(body) && Array.isArray(body.detail) ? (body.detail as ApiValidationIssue[]) : [];
    return new ApiError("validation", "Revisa los datos marcados en el formulario.", 422, issues);
  }

  if (response.status === 404) {
    const message = isRecord(body) && typeof body.error === "string" ? body.error : "No se ha encontrado el recurso.";
    return new ApiError("not_found", message, 404);
  }

  if (response.status >= 500) {
    return new ApiError("server", SERVER_MESSAGE, response.status);
  }

  return new ApiError("unknown", `La API ha respondido con un error (${response.status}).`, response.status);
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: HeadersInit = init.body ? { "Content-Type": "application/json" } : {};

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: { ...headers, ...init.headers },
      cache: "no-store",
    });
  } catch {
    throw new ApiError("network", NETWORK_MESSAGE);
  }

  if (!response.ok) {
    throw await toApiError(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const body = await readJson(response);
  if (body === null) {
    throw new ApiError("unknown", "La API ha devuelto una respuesta no válida.", response.status);
  }
  return body as T;
}
