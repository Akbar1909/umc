import axios from "axios";
import { getSession } from "next-auth/react";

const API_BASE_URL = process.env.NEXT_PUBLIC_SERVER_URL;

const request = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// attach token to every request if available
request.interceptors.request.use(
  async (config) => {
    const session = await getSession();

    const accessToken = session?.accessToken;

    if (accessToken) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// simple response handling and centralized error normalization
request.interceptors.response.use(
  (response) => response, // caller can use response.data or use helper below
  (error) => {
    // if unauthorized, clear token (optional redirect can be handled by caller)
    const status = error?.response?.status;
    if (status === 401) {
    }

    // normalize error shape
    const normalized = {
      message:
        error?.response?.data?.message ||
        error?.message ||
        "Something went wrong",
      status: status || null,
      data: error?.response?.data || null,
    };

    return Promise.reject(normalized);
  }
);

export default request;
