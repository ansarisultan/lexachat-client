export const getApiErrorMessage = (error, fallbackMessage) => {
  const data = error?.response?.data;

  if (typeof data?.message === 'string' && data.message.trim()) {
    return data.message.trim();
  }

  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    const firstError = data.errors.find((item) => typeof item?.msg === 'string' && item.msg.trim());
    if (firstError?.msg) {
      return firstError.msg.trim();
    }
  }

  if (typeof error?.message === 'string' && error.message.trim()) {
    return error.message.trim();
  }

  return fallbackMessage;
};
