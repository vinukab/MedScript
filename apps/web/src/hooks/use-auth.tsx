import api from "@/lib/api";
import type { InternalAxiosRequestConfig, AxiosResponse } from "axios";
import React, {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

interface SignUpData {
  email: string;
  password: string;
  name: string;
  medical_reg_no: string;
  qualification: string;
  phone_number: string;
  clinic_name: string;
  clinic_address: string;
}
interface AuthContextType {
  user: DoctorProfileDetails | null;
  token: string | null;
  logout: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  signup: (props: SignUpData) => Promise<void>;
  refreshUser: () => Promise<void>;
  isLoading: boolean;
}

type configAuthHeader = InternalAxiosRequestConfig & { _retry?: boolean };
const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  isLoading: true,
  logout: async () => {},
  login: async () => {},
  signup: async () => {},
  refreshUser: async () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [token, setToken] = useState<string | null>("initializing");
  const [user, setUser] = useState<DoctorProfileDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Guards against React StrictMode double-mount calling refreshToken twice
  const initCalledRef = useRef(false);
  // Deduplicates concurrent refreshToken calls (e.g. multiple 401 retries)
  const refreshPromiseRef = useRef<Promise<string | null> | null>(null);

  const refreshToken = async (): Promise<string | null> => {
    // If a refresh is already in-flight, return the same promise
    if (refreshPromiseRef.current) {
      return refreshPromiseRef.current;
    }

    refreshPromiseRef.current = (async () => {
      try {
        const res = await api.post(
          "/auth/refresh",
          {},
          { withCredentials: true, _retry: true } as any,
        );
        const newToken = res.data?.token;
        if (newToken) {
          setToken(newToken);
          return newToken;
        } else {
          setToken(null);
          return null;
        }
      } catch (error) {
        console.error("Failed to refresh token", error);
        setToken(null);
        return null;
      } finally {
        refreshPromiseRef.current = null;
      }
    })();

    return refreshPromiseRef.current;
  };

  useLayoutEffect(() => {
    // Prevent double initialization in React StrictMode
    if (initCalledRef.current) return;
    initCalledRef.current = true;

    const initializeAuth = async () => {
      await refreshToken();
      setIsLoading(false);
    };
    initializeAuth();
  }, []);

  useLayoutEffect(() => {
    if (token === "initializing") return;

    const authInterceptor = api.interceptors.request.use(
      (config: configAuthHeader) => {
        if (token && token !== "initializing" && !config._retry) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
    );

    const responseInterceptor = api.interceptors.response.use(
      (response: AxiosResponse) => response,
      async (error) => {
        const originalRequest = error.config as configAuthHeader;

        // Trial lapsed on a write → 402 (ADR-20); route to activation.
        if (
          error.response?.status === 402 &&
          error.response?.data?.code === "trial_expired" &&
          window.location.pathname !== "/account-activation"
        ) {
          window.location.assign("/account-activation");
          return Promise.reject(error);
        }

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          const newToken = await refreshToken();
          if (newToken) {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return api(originalRequest);
          } else {
            // Refresh failed, redirect to login
            await logout();
            return Promise.reject(error);
          }
        }

        return Promise.reject(error);
      },
    );

    return () => {
      api.interceptors.request.eject(authInterceptor);
      api.interceptors.response.eject(responseInterceptor);
    };
  }, [token]);

  useEffect(() => {
    if (token && token !== "initializing") {
      const fetchMe = async () => {
        try {
          const response = await api.get("/auth/me");
          setUser(response.data);
        } catch (error) {
          console.error("Failed to fetch user profile", error);
          setUser(null);
        }
      };
      fetchMe();
    } else if (token === null) {
      setUser(null);
    }
  }, [token]);

  const logout = async () => {
    try {
      // Call backend logout endpoint to clear server-side cookies
      await api.post("/auth/logout", {}, { withCredentials: true, _retry: true } as configAuthHeader);
    } catch (error) {
      console.error("Logout error:", error);
      // Continue with client-side logout even if server call fails
    } finally {
      // Always clear client-side state
      setToken(null);
      setUser(null);
    }
  };

  const login = async (email: string, password: string) => {
    const res = await api.post(
      "/auth/login",
      { email, password },
      { withCredentials: true },
    );
    const newToken = res.data.token;
    if (!newToken) throw new Error("No token received");
    setToken(newToken);
  };

  const signup = async (props: SignUpData) => {
    // Map the form's snake_case fields to the API contract (camelCase, ADR-2).
    const payload = {
      name: props.name,
      email: props.email,
      password: props.password,
      medicalRegNo: props.medical_reg_no,
      qualification: props.qualification || undefined,
      phoneNumber: props.phone_number || undefined,
      clinicName: props.clinic_name || undefined,
      clinicAddress: props.clinic_address || undefined,
    };
    const res = await api.post("/auth/signup", payload, {
      withCredentials: true,
    });
    const newToken = res.data.token;
    if (!newToken) throw new Error("No token received");
    setToken(newToken);
  };

  const refreshUser = async () => {
    try {
      const response = await api.get("/auth/me");
      setUser(response.data);
    } catch (error) {
      console.error("Failed to refresh user profile", error);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, token, logout, login, signup, refreshUser, isLoading }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  return useContext(AuthContext);
}
