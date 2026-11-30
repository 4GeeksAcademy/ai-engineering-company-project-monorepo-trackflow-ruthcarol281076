import type {
  Note,
  NoteCreate,
  NotesResponse,
  RecordCreate,
  RecordOut,
  RecordPatch,
  RecordsPage,
  RecordsQuery,
  RecordUpdate,
} from "@/types/records";
import { apiRequest } from "./http";

function withMethod(method: string, body: unknown): RequestInit {
  return { method, body: JSON.stringify(body) };
}

function buildQuery(query: RecordsQuery): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === "") continue;
    params.set(key, String(value));
  }
  const text = params.toString();
  return text ? `?${text}` : "";
}

export function listRecords(query: RecordsQuery = {}): Promise<RecordsPage> {
  return apiRequest<RecordsPage>(`/records${buildQuery(query)}`);
}

export function getRecord(id: string): Promise<RecordOut> {
  return apiRequest<RecordOut>(`/records/${encodeURIComponent(id)}`);
}

export function createRecord(data: RecordCreate): Promise<RecordOut> {
  return apiRequest<RecordOut>("/records", withMethod("POST", data));
}

export function updateRecord(id: string, data: RecordUpdate): Promise<RecordOut> {
  return apiRequest<RecordOut>(`/records/${encodeURIComponent(id)}`, withMethod("PUT", data));
}

export function patchRecord(id: string, data: RecordPatch): Promise<RecordOut> {
  return apiRequest<RecordOut>(`/records/${encodeURIComponent(id)}`, withMethod("PATCH", data));
}

export async function listNotes(recordId: string): Promise<Note[]> {
  const response = await apiRequest<NotesResponse>(`/records/${encodeURIComponent(recordId)}/notes`);
  return response.data;
}

export function addNote(recordId: string, data: NoteCreate): Promise<Note> {
  return apiRequest<Note>(`/records/${encodeURIComponent(recordId)}/notes`, withMethod("POST", data));
}

export function deleteNote(recordId: string, noteId: string): Promise<void> {
  return apiRequest<void>(
    `/records/${encodeURIComponent(recordId)}/notes/${encodeURIComponent(noteId)}`,
    { method: "DELETE" },
  );
}
