/**
 * The ONLY place that calls fetch(). Feature api files (studentApi.js, ...) use this.
 * It turns the API's ProblemDetails responses into an ApiError the UI can show.
 */

export const API_BASE_URL = '/api';

export class ApiError extends Error {
  constructor({ status, title, detail, fieldErrors }) {
    super(detail || title || 'Request failed');
    this.name = 'ApiError';
    this.status = status;
    this.title = title;
    /** e.g. { email: ['Email is not valid.'] } from a 400 response */
    this.fieldErrors = fieldErrors ?? {};
  }

  get isValidationError() {
    return this.status === 400;
  }

  get isConflict() {
    return this.status === 409;
  }
}

async function request(method, path, { body, query, signal } = {}) {
  const url = new URL(`${API_BASE_URL}${path}`, window.location.origin);

  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, value);
    }
  });

  let response;
  try {
    response = await fetch(url, {
      method,
      signal,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error;
    }
    throw new ApiError({
      status: 0,
      title: 'Cannot reach the server',
      detail: 'Is the API running on http://localhost:5080?',
    });
  }

  if (response.status === 204) {
    return null;
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError({
      status: response.status,
      title: payload?.title,
      detail: payload?.detail,
      fieldErrors: payload?.errors,
    });
  }

  return payload;
}

export const httpClient = {
  get: (path, options) => request('GET', path, options),
  post: (path, body, options) => request('POST', path, { ...options, body }),
  put: (path, body, options) => request('PUT', path, { ...options, body }),
  delete: (path, options) => request('DELETE', path, options),
};
