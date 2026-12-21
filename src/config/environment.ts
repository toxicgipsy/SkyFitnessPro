export const apiBaseUrl =
  import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/+$/, '') ||
  '/api/fitness';

export const canPreviewLayouts = import.meta.env.DEV;
