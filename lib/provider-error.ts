type ErrorLike = {
  message?: string;
  status?: number;
  statusCode?: number;
  code?: string;
  response?: {
    status?: number;
    data?: unknown;
    body?: unknown;
  };
  error?: {
    message?: string;
    code?: string;
    type?: string;
  };
};

export function getErrorDetails(error: unknown) {
  const value = error as ErrorLike;

  return {
    message: value?.message ?? "Unknown error",
    status: value?.status ?? value?.statusCode ?? value?.response?.status,
    code: value?.code ?? value?.error?.code,
    type: value?.error?.type,
    responseBody: value?.response?.data ?? value?.response?.body,
  };
}
