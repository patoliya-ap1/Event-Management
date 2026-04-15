import axios, { AxiosError } from "axios";
export const apiClient = axios.create({
  baseURL: "http://localhost:5000/api",
  withCredentials: true,
});

export const initApiClient = (onUnauthorized: () => void) => {
  apiClient.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      if (error.response?.status === 401) {
        try {
          await apiClient.get("/users/auth/logout");
        } catch (err) {
          console.error("401 logout route failed:", err);
        }

        onUnauthorized();
      }

      return Promise.reject(error);
    },
  );
};
