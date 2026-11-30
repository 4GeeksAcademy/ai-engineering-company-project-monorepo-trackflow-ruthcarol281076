export type RecordStatus = "received" | "in_progress" | "selected" | "discarded";

export type RecordStage =
  | "pending"
  | "review"
  | "personal_interview"
  | "technical_interview"
  | "offer_presented";

export interface Note {
  id: string;
  record_id: string;
  content: string;
  created_at: string;
}

export interface RecordOut {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  position: string;
  linkedin_url: string | null;
  cv_url: string | null;
  status: RecordStatus;
  stage: RecordStage;
  experience_years: number;
  applied_at: string;
  updated_at: string;
  notes_count: number;
}

export interface RecordCreate {
  full_name: string;
  email: string;
  phone: string;
  position: string;
  linkedin_url?: string | null;
  cv_url?: string | null;
  experience_years: number;
}

export type RecordUpdate = RecordCreate;

export interface RecordPatch {
  status?: RecordStatus;
  stage?: RecordStage;
}

export interface RecordsPage {
  total: number;
  page: number;
  limit: number;
  data: RecordOut[];
}

export interface RecordsQuery {
  status?: RecordStatus;
  stage?: RecordStage;
  search?: string;
  page?: number;
  limit?: number;
}

export interface NotesResponse {
  data: Note[];
  meta: { total: number };
}

export interface NoteCreate {
  content: string;
}

export interface ApiValidationIssue {
  type: string;
  loc: (string | number)[];
  msg: string;
}

export interface ApiValidationError {
  detail: ApiValidationIssue[];
}

export interface ApiErrorBody {
  error: string;
}
