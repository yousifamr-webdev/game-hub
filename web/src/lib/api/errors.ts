export class ApiError extends Error {
  status?: number;
  code?: string;

  constructor(message: string, status?: number, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export async function parseApiError(response: Response): Promise<ApiError> {
  const text = await response.text();
  try {
    const payload = JSON.parse(text);
    return new ApiError(
      payload?.message || "Request failed",
      response.status,
      payload?.code,
    );
  } catch {
    return new ApiError(text || "Request failed", response.status);
  }
}
