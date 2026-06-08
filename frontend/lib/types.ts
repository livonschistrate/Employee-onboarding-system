export type UserRole = "HR" | "MANAGER" | "FINANCE" | "IT";

export interface User {
  id: number;
  username: string;
  email: string;
  password: string;
  role: UserRole;
}

export type RequestStatus =
  | "DRAFT"
  | "PENDING_MANAGER"
  | "PENDING_FINANCE"
  | "PENDING_IT"
  | "NEEDS_REWORK"
  | "COMPLETED";

export type HardwareTier = "STANDARD" | "PREMIUM";

export interface HistoryEntry {
  id: number;
  action: string;
  comment: string | null;
  timestamp: string | null;
  reviewer: string | null;
}

export interface OnboardingRequest {
  id: number;
  name: string;
  role: string;
  start_date: string;
  hardware_tier: HardwareTier;
  status: RequestStatus;
  job_description: string;
  provisioned_email: string | null;
  laptop_config: string | null;
  created_at: string | null;
  updated_at: string | null;
  created_by_id: number | null;
  history: HistoryEntry[];
}
