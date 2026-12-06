
const BASE =
  import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

// ─── REQUEST OPTIONS ──────────────────────────────────

const requestOptions = (
  _token?: string,
  method?: string,
  body?: BodyInit
): RequestInit => ({
  method,
  credentials: 'include',
  headers: {
    'Content-Type': 'application/json'
  },
  ...(body ? { body } : {})
});

// ─── RESPONSE HANDLER ─────────────────────────────────

const parseResponse = async (res: Response) => {
  const payload = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(
      payload?.error || res.statusText || 'API request failed'
    );
  }

  return payload;
};

// ─── REFRESH TOKEN ─────────────────────────────────────

let refreshPromise: Promise<boolean> | null = null;
let sessionVersion = 0;

const refreshSession = async (): Promise<boolean> => {
  if (!refreshPromise) {
    refreshPromise = fetch(`${BASE}/api/boards/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json'
      }
    })
      .then((res) => {
        if (res.ok) {
          sessionVersion++;
        }

        return res.ok;
      })
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
};

// ─── AUTHENTICATED FETCH ───────────────────────────────

const authenticatedFetch = async (
  url: string,
  options: RequestInit = {}
): Promise<Response> => {
  const headers = new Headers(options.headers);

  // Authentication is handled through HTTP-only cookies.
  headers.delete('Authorization');

  const config: RequestInit = {
    ...options,
    headers,
    credentials: 'include'
  };

  const requestVersion = sessionVersion;

  let res = await fetch(url, config);

  if (res.status === 401) {
    // Another request may have already refreshed the session.
    if (requestVersion === sessionVersion) {
      const refreshed = await refreshSession();

      if (!refreshed) {
        throw new Error('Session expired. Please login again.');
      }
    }

    // Retry the original request once.
    res = await fetch(url, config);

    if (res.status === 401) {
      throw new Error('Session expired. Please login again.');
    }
  }

  return res;
};

// ─── AUTH ─────────────────────────────────────────────

export const loginUser = async (
  email: string,
  password: string
) => {
  const res = await fetch(`${BASE}/api/boards/auth/login`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ email, password })
  });

  return parseResponse(res);
};

export const registerUser = async (
  name: string,
  email: string,
  password: string
) => {
  const res = await fetch(`${BASE}/api/boards/auth/register`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ name, email, password })
  });

  return parseResponse(res);
};

export const logoutUser = async () => {
  // Wait for any active refresh before revoking the session.
  if (refreshPromise) {
    await refreshPromise;
  }

  const res = await fetch(`${BASE}/api/boards/auth/logout`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json'
    }
  });

  return parseResponse(res);
};

// ─── BOARDS ───────────────────────────────────────────

export const fetchBoards = async (token?: string) => {
  const res = await authenticatedFetch(`${BASE}/api/boards`, {
    ...requestOptions(token, 'GET')
  });

  return parseResponse(res);
};

export const createBoard = async (
  token: string | undefined,
  title: string
) => {
  const res = await authenticatedFetch(`${BASE}/api/boards`, {
    ...requestOptions(
      token,
      'POST',
      JSON.stringify({ title })
    )
  });

  return parseResponse(res);
};

export const fetchBoardById = async (
  token: string | undefined,
  boardId: string
) => {
  const res = await authenticatedFetch(
    `${BASE}/api/boards/${boardId}`,
    {
      ...requestOptions(token, 'GET')
    }
  );

  return parseResponse(res);
};

export const joinBoard = async (
  token: string | undefined,
  boardId: string
) => {
  const res = await authenticatedFetch(
    `${BASE}/api/boards/${boardId}/join`,
    {
      ...requestOptions(token, 'POST')
    }
  );

  return parseResponse(res);
};

// ─── LISTS ────────────────────────────────────────────

export const createList = async (
  token: string | undefined,
  boardId: string,
  title: string
) => {
  const res = await authenticatedFetch(
    `${BASE}/api/boards/${boardId}/lists`,
    {
      ...requestOptions(
        token,
        'POST',
        JSON.stringify({ title })
      )
    }
  );

  return parseResponse(res);
};

// ─── CARDS ────────────────────────────────────────────

export const createCard = async (
  token: string | undefined,
  boardId: string,
  listId: string,
  title: string
) => {
  const res = await authenticatedFetch(
    `${BASE}/api/boards/${boardId}/cards`,
    {
      ...requestOptions(
        token,
        'POST',
        JSON.stringify({ listId, title })
      )
    }
  );

  return parseResponse(res);
};

export const deleteList = async (
  token: string | undefined,
  boardId: string,
  listId: string
) => {
  const res = await authenticatedFetch(
    `${BASE}/api/boards/${boardId}/lists/${listId}`,
    {
      ...requestOptions(token, 'DELETE')
    }
  );

  return parseResponse(res);
};

export const deleteCard = async (
  token: string | undefined,
  boardId: string,
  listId: string,
  cardId: string
) => {
  const res = await authenticatedFetch(
    `${BASE}/api/boards/${boardId}/lists/${listId}/cards/${cardId}`,
    {
      ...requestOptions(token, 'DELETE')
    }
  );

  return parseResponse(res);
};

export const dragDeleteCard = async (
  token: string | undefined,
  boardId: string,
  cardId: string,
  fromListId: string
) => {
  const res = await authenticatedFetch(
    `${BASE}/api/boards/${boardId}/cards/${cardId}/trash`,
    {
      ...requestOptions(
        token,
        'DELETE',
        JSON.stringify({ fromListId })
      )
    }
  );

  return parseResponse(res);
};

export const moveCard = async (
  token: string | undefined,
  boardId: string,
  cardId: string,
  fromListId: string,
  toListId: string,
  newIndex: number
) => {
  const res = await authenticatedFetch(
    `${BASE}/api/boards/${boardId}/move-card`,
    {
      ...requestOptions(
        token,
        'PATCH',
        JSON.stringify({
          cardId,
          fromListId,
          toListId,
          newIndex
        })
      )
    }
  );

  return parseResponse(res);
};
