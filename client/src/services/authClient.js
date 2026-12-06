const TOKEN_KEY = "stockroom_token";
const DB_NAME = "stockroom_offline";
const STORE = "responses";
const USER_KEY = "stockroom_user";
const API = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://localhost:5000/api" : "/api")
).replace(/\/$/, "");

export const apiUrl = (path) => `${API}${path.startsWith("/") ? path : `/${path}`}`;

export const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch (error) {
    console.error("Unable to read the saved sign-in token.", error);
    return null;
  }
};

export const setToken = (token) => {
  try {
    token
      ? localStorage.setItem(TOKEN_KEY, token)
      : localStorage.removeItem(TOKEN_KEY);
    return true;
  } catch (error) {
    console.error("Unable to save the sign-in token.", error);
    return false;
  }
};

const openDb = () =>
  new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

async function cacheSet(key, value) {
  let db;
  try {
    db = await openDb();
    await new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE, "readwrite");
      transaction.objectStore(STORE).put(value, key);
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error);
    });
  } catch (error) {
    console.warn("Unable to cache API response for offline use.", error);
  } finally {
    db?.close();
  }
}

async function cacheGet(key) {
  let db;
  try {
    db = await openDb();
    return await new Promise((resolve, reject) => {
      const request = db.transaction(STORE).objectStore(STORE).get(key);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.warn("Unable to read cached API response.", error);
    return undefined;
  } finally {
    db?.close();
  }
}

export async function clearOfflineData() {
  const errors = [];
  try {
    localStorage.removeItem(USER_KEY);
  } catch (error) {
    errors.push(error);
  }

  if (typeof indexedDB !== "undefined") {
    let db;
    try {
      db = await openDb();
      await new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE, "readwrite");
        transaction.objectStore(STORE).clear();
        transaction.oncomplete = resolve;
        transaction.onerror = () => reject(transaction.error);
      });
    } catch (error) {
      errors.push(error);
    } finally {
      db?.close();
    }
  }

  if (errors.length) {
    console.error("Unable to clear saved account data.", errors);
    throw new Error("Could not securely clear saved account data.");
  }
}

export const saveUser = (user) => {
  try {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    return true;
  } catch (error) {
    console.error("Unable to save the signed-in user.", error);
    return false;
  }
};

export const getSavedUser = () => {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch (error) {
    console.error("Unable to read the saved user.", error);
    return null;
  }
};

export async function authFetch(path, options = {}) {
  const method = (options.method || "GET").toUpperCase();
  let response;
  try {
    const headers = new Headers(options.headers || {});
    if (
      !headers.has("Content-Type") &&
      !(typeof FormData !== "undefined" && options.body instanceof FormData)
    ) {
      headers.set("Content-Type", "application/json");
    }
    const token = getToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);

    response = await fetch(apiUrl(path), { ...options, headers });
  } catch (error) {
    if (method === "GET") {
      const cached = await cacheGet(path);
      if (cached !== undefined) {
        return new Response(JSON.stringify(cached), {
          status: 200,
          headers: { "Content-Type": "application/json", "X-From-Cache": "1" },
        });
      }
    }
    throw error;
  }

  if (response.status === 401) {
    window.dispatchEvent(new Event("auth:expired"));
  }
  if (method === "GET" && response.ok) {
    response.clone().json().then((data) => cacheSet(path, data)).catch((error) => {
      console.warn("Unable to read API response for offline caching.", error);
    });
  }
  if (!["GET", "HEAD", "OPTIONS"].includes(method) && response.ok) {
    window.dispatchEvent(new Event("inventory:data-changed"));
  }
  return response;
}

export async function postAuth(path, body) {
  let response;
  try {
    response = await fetch(apiUrl(path), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Can’t reach the server. Check your connection and try again.");
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Something went wrong. Try again.");
  return data;
}
