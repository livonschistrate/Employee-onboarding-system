import type { UserRole } from "./types";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

export const JOB_ROLES = [
  "Software Engineer",
  "Product Manager",
  "QA Engineer",
  "DevOps Engineer",
  "Data Analyst",
  "Data Engineer",
  "HR Specialist",
  "UI/UX Designer",
  "System Administrator",
] as const;

export const ROLE_QUEUE: Record<UserRole, string | null> = {
  HR: null,
  MANAGER: "PENDING_MANAGER",
  FINANCE: "PENDING_FINANCE",
  IT: "PENDING_IT",
};

export const STATUS_LABELS: Record<string, string> = {
  DRAFT: "Draft",
  PENDING_MANAGER: "Pending Manager",
  PENDING_FINANCE: "Pending Finance",
  PENDING_IT: "Pending IT",
  NEEDS_REWORK: "Needs Rework",
  COMPLETED: "Completed",
};
