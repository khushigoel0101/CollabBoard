const BASE =
  import.meta.env.VITE_BACKEND_URL ||
  'http://localhost:5000';

const AUTH_BASE = `${BASE}/api/boards/auth`;

let refreshPromise: Promise<boolean> | null = null;
let sessionVersion = 0;
let isLoggingOut = false;

class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

// ─── REQUEST HELPERS ─────────────────────────────────

const requestOptions = (
  method = 'GET',
  body?: unknown
): RequestInit => ({
  method,
  credentials: 'include',
  headers: {
    'Content-Type': 'application/json'
  },
  ...(body !== undefined
    ? { body: JSON.stringify(body) }
    : {})
});

const parseResponse = async (res: Response) => {
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new ApiError(
      data?.message ||
        data?.error ||
        `Request failed (${res.status})`,
      res.status
    );
  }

  return data;
};

// ─── SESSION EXPIRATION ──────────────────────────────

const handleSessionExpired = (): never => {
  localStorage.removeItem('user');
  localStorage.removeItem('token');

  window.location.replace('/login');

  throw new ApiError(
    'Session expired. Please login again.',
    401
  );
};

// ─── REFRESH SESSION ─────────────────────────────────

const refreshSession = async (): Promise<boolean> => {
  if (isLoggingOut) {
    throw new Error('Logout in progress');
  }

  if (!refreshPromise) {
    refreshPromise = (async () => {
      const res = await fetch(
        `${AUTH_BASE}/refresh`,
        requestOptions('POST')
      );

      if (res.status === 401 || res.status === 403) {
        return false;
      }

      if (!res.ok) {
        throw new ApiError(
          'Unable to refresh session. Please try again.',
          res.status
        );
      }

      sessionVersion++;

      return true;
    })().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
};

// ─── AUTHENTICATED FETCH ─────────────────────────────

const authenticatedFetch = async (
  url: string,
  options: RequestInit = {}
): Promise<Response> => {
  if (isLoggingOut) {
    throw new Error('Logout in progress');
  }

  const requestVersion = sessionVersion;

  const headers = new Headers(options.headers);

  // Authentication is cookie-based.
  headers.delete('Authorization');

  const config: RequestInit = {
    ...options,
    headers,
    credentials: 'include'
  };

  let res = await fetch(url, config);

  if (res.status !== 401) {
    return res;
  }

  if (isLoggingOut) {
    throw new Error('Logout in progress');
  }

  // Avoid refreshing again if another request already
  // refreshed the access token.
  if (requestVersion === sessionVersion) {
    const refreshed = await refreshSession();

    if (!refreshed) {
      handleSessionExpired();
    }
  }

  if (isLoggingOut) {
    throw new Error('Logout in progress');
  }

  // Retry the original request once.
  res = await fetch(url, config);

  if (res.status === 401) {
    handleSessionExpired();
  }

  return res;
};

// ─── LOGIN ───────────────────────────────────────────

export const loginUser = async (
  email: string,
  password: string
) => {
  const res = await fetch(
    `${AUTH_BASE}/login`,
    requestOptions('POST', {
      email,
      password
    })
  );

  const data = await parseResponse(res);

  sessionVersion++;

  return data;
};

// ─── REGISTER ────────────────────────────────────────

export const registerUser = async (
  name: string,
  email: string,
  password: string
) => {
  const res = await fetch(
    `${AUTH_BASE}/register`,
    requestOptions('POST', {
      name,
      email,
      password
    })
  );

  const data = await parseResponse(res);

  sessionVersion++;

  return data;
};

// ─── LOGOUT ──────────────────────────────────────────

export const logoutUser = async () => {
  isLoggingOut = true;

  try {
    // Wait for an ongoing token rotation before logout.
    if (refreshPromise) {
      await refreshPromise.catch(() => false);
    }

    const res = await fetch(
      `${AUTH_BASE}/logout`,
      requestOptions('POST')
    );

    const data = await parseResponse(res);

    sessionVersion++;

    return data;
  } finally {
    isLoggingOut = false;
  }
};

// ─── BOARDS ──────────────────────────────────────────

export const fetchBoards = async (
  _token?: string | null
) => {
  const res = await authenticatedFetch(
    `${BASE}/api/boards`,
    requestOptions()
  );

  return parseResponse(res);
};

export const createBoard = async (
  _token: string | null,
  title: string
) => {
  const res = await authenticatedFetch(
    `${BASE}/api/boards`,
    requestOptions('POST', { title })
  );

  return parseResponse(res);
};

export const fetchBoardById = async (
  _token: string | null,
  boardId: string
) => {
  const res = await authenticatedFetch(
    `${BASE}/api/boards/${boardId}`,
    requestOptions()
  );

  return parseResponse(res);
};

export const joinBoard = async (
  _token: string | null | undefined,
  boardId: string
) => {
  const res = await authenticatedFetch(
    `${BASE}/api/boards/${boardId}/join`,
    requestOptions('POST')
  );

  return parseResponse(res);
};

// ─── LISTS ───────────────────────────────────────────

export const createList = async (
  _token: string | null,
  boardId: string,
  title: string
) => {
  const res = await authenticatedFetch(
    `${BASE}/api/boards/${boardId}/lists`,
    requestOptions('POST', { title })
  );

  return parseResponse(res);
};

export const deleteList = async (
  _token: string | null,
  boardId: string,
  listId: string
) => {
  const res = await authenticatedFetch(
    `${BASE}/api/boards/${boardId}/lists/${listId}`,
    requestOptions('DELETE')
  );

  return parseResponse(res);
};

// ─── CARDS ───────────────────────────────────────────

export const createCard = async (
  _token: string | null,
  boardId: string,
  listId: string,
  title: string
) => {
  const res = await authenticatedFetch(
    `${BASE}/api/boards/${boardId}/cards`,
    requestOptions('POST', {
      listId,
      title
    })
  );

  return parseResponse(res);
};

export const deleteCard = async (
  _token: string | null,
  boardId: string,
  listId: string,
  cardId: string
) => {
  const res = await authenticatedFetch(
    `${BASE}/api/boards/${boardId}/lists/${listId}/cards/${cardId}`,
    requestOptions('DELETE')
  );

  return parseResponse(res);
};

export const dragDeleteCard = async (
  _token: string | null,
  boardId: string,
  cardId: string,
  fromListId: string
) => {
  const res = await authenticatedFetch(
    `${BASE}/api/boards/${boardId}/cards/${cardId}/trash`,
    requestOptions('DELETE', {
      fromListId
    })
  );

  return parseResponse(res);
};

export const moveCard = async (
  _token: string | null,
  boardId: string,
  cardId: string,
  fromListId: string,
  toListId: string,
  newIndex: number
) => {
  const res = await authenticatedFetch(
    `${BASE}/api/boards/${boardId}/move-card`,
    requestOptions('PATCH', {
      cardId,
      fromListId,
      toListId,
      newIndex
    })
  );

  return parseResponse(res);
};
export const updateCard = async (
  _token: string | null,
  boardId: string,
  listId: string,
  cardId: string,
  updates: Record<string, unknown>
) => {
  const res = await authenticatedFetch(
    `${BASE}/api/boards/${boardId}/cards/${cardId}`,
    requestOptions('PATCH', {
      listId,
      ...updates
    })
  );

  return parseResponse(res);
};