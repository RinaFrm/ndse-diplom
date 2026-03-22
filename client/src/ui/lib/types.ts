export type ApiOk<T> = { status: "ok"; data: T };
export type ApiError = { status: "error"; error: string };
export type ApiResponse<T> = ApiOk<T> | ApiError;

export type UserDto = { id: string; email: string; name: string; contactPhone?: string };

export type AdListItem = {
  id: string;
  shortTitle?: string;
  description?: string;
  images?: string[];
  user?: { id: string; name?: string };
  createdAt?: string;
};

export function isAdListItem(value: unknown): value is AdListItem {
  return Boolean(value && typeof value === "object" && typeof (value as { id?: unknown }).id === "string");
}

