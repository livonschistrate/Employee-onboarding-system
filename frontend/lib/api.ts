import { API_URL } from "./constants";
import type { OnboardingRequest, User } from "./types";

async function api<T>(
  endpoint: string,
  options: RequestInit & { userId?: number } = {}
): Promise<T> {
  const { userId, headers, ...rest } = options;
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(userId != null ? {
        "user-id": String(userId)
      } : {}),
      ...(headers ?? {}),
    },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      data.message ||
        data.error ||
        data["Error occurred"] ||
        `Request failed (${response.status})`
    );
  }
  return data as T;
}

export function getUsers() {
  return api<{ users: User[] }>("/api/users");
}

export function getRequest(id: number) {
  return api<{ request: OnboardingRequest }>(`/api/request/${id}`);
}

export function getRequestByStatus(status?: string) {
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  return api<{ requests: OnboardingRequest[] }>(`/api/request${query}`);
}  

export function seedDatabase() {
  return api<{ message: string }>("/api/seed", { method: "POST" });
}    

export function createRequest(
  userId: number,
  body: {
    name: string;
    role: string;
    start_date: string;
    hardware_tier: string;
  }
) {
  return api<{ request: OnboardingRequest }>("/api/request", {
    method: "POST",
    userId,
    body: JSON.stringify(body),
  });
}

export function updateRequest(
  userId: number,
  requestId: number,
  body: {
    name: string;
    role: string;
    start_date: string;
    hardware_tier: string;
  }
) {
  return api<{ request: OnboardingRequest }>(`/api/request/${requestId}`, {
    method: "PUT",
    userId,
    body: JSON.stringify(body),
  });
}

export function submitRequest(
  userId: number,
  requestId: number
) {
  return api<{ request: OnboardingRequest }>(`/api/request/${requestId}/submit`, {
    method: "POST",
    userId,
  });
}

export function approveRequest(
  userId: number,
  requestId: number,
  body?: { provisioned_email?: string; laptop_config?: string }
) {
  return api<{ request: OnboardingRequest }>(`/api/request/${requestId}/approve`, {
    method: "POST",
    userId,
    body: JSON.stringify(body ?? {}),
  });
}

export function rejectRequest(
  userId: number,
  requestId: number,
  comment: string
) {
  return api<{ request: OnboardingRequest }>(`/api/request/${requestId}/reject`, {
    method: "POST",
    userId,
    body: JSON.stringify({ comment }),
  });
}
