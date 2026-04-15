export const success = <T>(data: T, message = "Success") => ({
  success: true,
  message,
  data,
});

export const error = (
  message = "Error",
  status = 500,
  code?: string,
  errors?: unknown,
) => ({
  success: false,
  message,
  status,
  code,
  errors,
});