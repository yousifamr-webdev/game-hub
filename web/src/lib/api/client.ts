import { parseApiError } from "./errors";

let isRefreshing = false;
const failedQueue: Array<{
  resolve: () => void;
  reject: (reason?: unknown) => void;
}> = [];

const queueRequest = () =>
  new Promise<void>((resolve, reject) => {
    failedQueue.push({ resolve, reject });
  });

const processQueue = (error?: unknown) => {
  failedQueue.forEach((entry) => {
    if (error) {
      entry.reject(error);
    } else {
      entry.resolve();
    }
  });

  failedQueue.length = 0;
};

const resolveRequestUrl = (url: string) => {
  if (url.startsWith("http")) {
    return url;
  }

  if (url.startsWith("/api") || url.startsWith("api/")) {
    const cleanPath = url.startsWith("/") ? url : `/${url}`;
    return typeof window !== "undefined"
      ? new URL(cleanPath, window.location.origin).toString()
      : `${process.env.BACKEND_API_URL || "http://localhost:3000"}${cleanPath}`;
  }

  if (url.startsWith("/")) {
    return typeof window !== "undefined"
      ? new URL(url, window.location.origin).toString()
      : `${process.env.BACKEND_API_URL || "http://localhost:3000"}${url}`;
  }

  const base =
    (typeof window !== "undefined"
      ? process.env.NEXT_PUBLIC_API_URL
      : process.env.BACKEND_API_URL) || "";
  return `${base.replace(/\/+$/, "")}/${url}`;
};

async function request<T>(
  url: string,
  init: RequestInit & { json?: unknown } = {},
) {
  const requestUrl = resolveRequestUrl(url);
  const headers = new Headers(init.headers || {});
  if (init.json !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(requestUrl, {
    ...init,
    headers,
    credentials: "include",
    body: init.json !== undefined ? JSON.stringify(init.json) : init.body,
  });

  // Do not attempt to refresh if the request itself was the refresh endpoint
  const isRefreshEndpoint = url.includes("api/auth/refresh");

  if (response.status === 401 && !isRefreshEndpoint) {
    if (!isRefreshing) {
      isRefreshing = true;
      try {
        const refreshResponse = await fetch(
          resolveRequestUrl("/api/auth/refresh"),
          {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
          },
        );

        if (!refreshResponse.ok) {
          throw new Error("Refresh failed");
        }

        isRefreshing = false;
        processQueue();
        return request<T>(url, init);
      } catch (error) {
        isRefreshing = false;
        processQueue(error);

        // Only redirect to /login if the user is actively on a protected route (/u/...)
        // NEVER redirect if checking /api/auth/session on public routes or /verify-email
        if (
          typeof window !== "undefined" &&
          window.location.pathname.startsWith("/u/")
        ) {
          window.location.href = "/login";
        }

        throw error;
      }
    }

    await queueRequest();
    return request<T>(url, init);
  }

  if (!response.ok) {
    throw await parseApiError(response);
  }

  return (await response.json()) as T;
}

export const api = {
  get<T>(url: string, init: RequestInit = {}) {
    return request<T>(url, { ...init, method: "GET" });
  },
  post<T>(url: string, init: RequestInit & { json?: unknown } = {}) {
    return request<T>(url, { ...init, method: "POST" });
  },
  put<T>(url: string, init: RequestInit & { json?: unknown } = {}) {
    return request<T>(url, { ...init, method: "PUT" });
  },
  del<T>(url: string, init: RequestInit = {}) {
    return request<T>(url, { ...init, method: "DELETE" });
  },
};

export async function getApiError(response: Response) {
  return parseApiError(response);
}
