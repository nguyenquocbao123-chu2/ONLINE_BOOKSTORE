
import axios from "axios";

const BASE_URL =
    import.meta.env.VITE_API_URL ||
    "http://127.0.0.1:8000/api/";

const api = axios.create({
    baseURL: BASE_URL,
    timeout: 15000,
    headers: {
        "Content-Type": "application/json"
    }
});

const authApi = axios.create({
    baseURL: BASE_URL,
    timeout: 15000
});

let refreshPromise = null;
let sessionVersion = 0;

// =========================
// 1. QUẢN LÝ PHIÊN
// =========================

export function clearSession() {

    sessionVersion += 1;

    refreshPromise = null;

    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");

    window.dispatchEvent(
        new Event("auth:logout")
    );
}

export function saveTokens(access, refresh) {

    sessionVersion += 1;

    refreshPromise = null;

    localStorage.setItem(
        "access_token",
        access
    );

    localStorage.setItem(
        "refresh_token",
        refresh
    );
}

function isAuthEndpoint(url = "") {

    return [
        "auth/login/",
        "auth/register/",
        "auth/refresh/"
    ].some(path => url.includes(path));
}

// =========================
// 2. REQUEST INTERCEPTOR
// =========================

api.interceptors.request.use(config => {

    config._sessionVersion = sessionVersion;

    const token = localStorage.getItem(
        "access_token"
    );

    if (token && !isAuthEndpoint(config.url)) {

        config.headers.Authorization =
            `Bearer ${token}`;

        config._accessToken = token;

    } else {

        delete config.headers.Authorization;
    }

    return config;

}, error => Promise.reject(error));

// =========================
// 3. REFRESH ACCESS TOKEN
// =========================

function refreshAccessToken() {

    if (refreshPromise) {
        return refreshPromise;
    }

    const refreshToken = localStorage.getItem(
        "refresh_token"
    );

    if (!refreshToken) {

        clearSession();

        return Promise.reject(
            new Error("Phiên đăng nhập đã hết hạn.")
        );
    }

    const version = sessionVersion;

    const pending = authApi.post(
        "auth/refresh/",
        { refresh: refreshToken }
    )
        .then(response => {

            if (
                version !== sessionVersion ||
                localStorage.getItem("refresh_token")
                    !== refreshToken
            ) {

                throw new Error(
                    "Phiên đăng nhập đã thay đổi."
                );
            }

            const access = response.data.access;

            localStorage.setItem(
                "access_token",
                access
            );

            return access;
        })
        .catch(error => {

            const status = error.response?.status;

            if (
                version === sessionVersion &&
                localStorage.getItem("refresh_token")
                    === refreshToken &&
                (status === 401 || status === 400)
            ) {

                clearSession();
            }

            return Promise.reject(error);
        })
        .finally(() => {

            if (refreshPromise === pending) {

                refreshPromise = null;
            }
        });

    refreshPromise = pending;

    return pending;
}

// =========================
// 4. RESPONSE INTERCEPTOR
// =========================

api.interceptors.response.use(

    response => response,

    async error => {

        const originalRequest = error.config;

        if (
            error.response?.status !== 401 ||
            !originalRequest ||
            originalRequest._retry ||
            isAuthEndpoint(originalRequest.url) ||
            originalRequest.signal?.aborted ||
            originalRequest._sessionVersion
                !== sessionVersion
        ) {

            return Promise.reject(error);
        }

        if (!originalRequest._accessToken) {

            return Promise.reject(error);
        }

        originalRequest._retry = true;

        const version = sessionVersion;

        try {

            const currentToken =
                localStorage.getItem("access_token");

            const accessToken = (
                currentToken &&
                currentToken !== originalRequest._accessToken
            )
                ? currentToken
                : await refreshAccessToken();

            if (
                version !== sessionVersion ||
                originalRequest.signal?.aborted
            ) {

                return Promise.reject(error);
            }

            originalRequest.headers.Authorization =
                `Bearer ${accessToken}`;

            return api(originalRequest);

        } catch (refreshError) {

            return Promise.reject(refreshError);
        }
    }
);

export default api;
