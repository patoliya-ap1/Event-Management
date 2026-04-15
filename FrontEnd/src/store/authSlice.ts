import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { apiClient } from "../api/axiosInstance";
import type { RootState } from ".";

export interface AuthUser {
  id?: string;
  role?: string;
  name?: string;
  email?: string;
  [key: string]: any;
}

export interface AuthState {
  user: AuthUser | null;
  isLoggedIn: boolean;
  loading: boolean;
  initialized: boolean;
  error: string | null;
}

const parseStoredUser = (): AuthUser | null => {
  const storedUser = localStorage.getItem("user");
  if (!storedUser || storedUser === "undefined" || storedUser === "null") {
    return null;
  }

  try {
    return JSON.parse(storedUser) as AuthUser;
  } catch (_error) {
    localStorage.removeItem("user");
    return null;
  }
};

const storedUser = parseStoredUser();

const initialState: AuthState = {
  user: storedUser,
  isLoggedIn: !!storedUser,
  loading: true,
  initialized: false,
  error: null,
};

export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async (
    credentials: { email: string; password: string },
    { rejectWithValue },
  ) => {
    try {
      const response = await apiClient.post("/users/auth/login", credentials);
      return response.data?.data?.user;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data?.message || "Login failed",
      );
    }
  },
);

export const registerUser = createAsyncThunk(
  "auth/registerUser",
  async (
    values: { name: string; email: string; password: string },
    { rejectWithValue },
  ) => {
    try {
      const response = await apiClient.post("/users/auth/register", values);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data?.message || "Register failed",
      );
    }
  },
);

export const logoutUser = createAsyncThunk(
  "auth/logoutUser",
  async (_, { rejectWithValue }) => {
    try {
      await apiClient.get("/users/auth/logout");
      return true;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data?.message || "Logout failed",
      );
    }
  },
);

export const fetchCurrentUser = createAsyncThunk(
  "auth/fetchCurrentUser",
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiClient.get("/users/auth/me");
      return response.data?.data?.user;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data?.message || "Session expired");
    }
  },
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.isLoggedIn = false;
      state.loading = false;
      state.initialized = true;
      state.error = null;
      localStorage.removeItem("user");
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        loginUser.fulfilled,
        (state, action: PayloadAction<AuthUser>) => {
          if (!action.payload) {
            state.loading = false;
            state.user = null;
            state.isLoggedIn = false;
            state.error = "Login failed";
            state.initialized = true;
            localStorage.removeItem("user");
            return;
          }

          state.loading = false;
          state.user = action.payload;
          state.isLoggedIn = true;
          localStorage.setItem("user", JSON.stringify(action.payload));
          state.initialized = true;
        },
      )
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Login failed";
        state.initialized = true;
      })
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.loading = false;
        state.initialized = true;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Register failed";
        state.initialized = true;
      })
      .addCase(logoutUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.loading = false;
        state.user = null;
        state.isLoggedIn = false;
        localStorage.removeItem("user");
        state.initialized = true;
      })
      .addCase(logoutUser.rejected, (state) => {
        state.loading = false;
        state.user = null;
        state.isLoggedIn = false;
        localStorage.removeItem("user");
        state.initialized = true;
      })
      .addCase(fetchCurrentUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchCurrentUser.fulfilled,
        (state, action: PayloadAction<AuthUser>) => {
          if (!action.payload) {
            state.loading = false;
            state.initialized = true;
            state.user = null;
            state.isLoggedIn = false;
            localStorage.removeItem("user");
            return;
          }

          state.loading = false;
          state.initialized = true;
          state.user = action.payload;
          state.isLoggedIn = true;
          localStorage.setItem("user", JSON.stringify(action.payload));
        },
      )
      .addCase(fetchCurrentUser.rejected, (state) => {
        state.loading = false;
        state.initialized = true;
        state.user = null;
        state.isLoggedIn = false;
        state.error = null;
        localStorage.removeItem("user");
      });
  },
});

export const { logout } = authSlice.actions;
export const selectAuth = (state: RootState) => state.auth;
export default authSlice.reducer;
