import { useState, useEffect, useCallback } from "react";
import { AuthContext } from "./authContextObject";
import API from "../services/api";

const readStoredUser = () => {
  const storedUser = localStorage.getItem("user");
  if (!storedUser || storedUser === "undefined") {
    return null;
  }
  try {
    return JSON.parse(storedUser);
  } catch {
    localStorage.removeItem("user");
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => readStoredUser());
  const [loading, setLoading] = useState(() =>
    Boolean(localStorage.getItem("token"))
  );

  const clearAuthStorage = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      clearAuthStorage();
      setLoading(false);
      return null;
    }

    try {
      const res = await API.get("/auth/me");
      const fetchedUser = res.data?.user || null;
      if (fetchedUser) {
        localStorage.setItem("user", JSON.stringify(fetchedUser));
        setUser(fetchedUser);
      }
      return fetchedUser;
    } catch (err) {
      if (err.response?.status === 401) {
        clearAuthStorage();
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearAuthStorage]);

  useEffect(() => {
    let isMounted = true;
    const token = localStorage.getItem("token");

    if (token) {
      API.get("/auth/me")
        .then((res) => {
          if (!isMounted) return;
          const fetchedUser = res.data?.user || null;
          if (fetchedUser) {
            localStorage.setItem("user", JSON.stringify(fetchedUser));
            setUser(fetchedUser);
          }
        })
        .catch((err) => {
          if (!isMounted) return;
          if (err.response?.status === 401) {
            clearAuthStorage();
          }
        })
        .finally(() => {
          if (isMounted) {
            setLoading(false);
          }
        });
    }

    const handleUnauthorized = () => {
      setUser(null);
      setLoading(false);
    };

    window.addEventListener("skillswap:unauthorized", handleUnauthorized);
    return () => {
      isMounted = false;
      window.removeEventListener("skillswap:unauthorized", handleUnauthorized);
    };
  }, [clearAuthStorage]);

  const login = useCallback((data) => {
    if (data?.token) {
      localStorage.setItem("token", data.token);
    }
    if (data?.user) {
      localStorage.setItem("user", JSON.stringify(data.user));
      setUser(data.user);
    }
    setLoading(false);
  }, []);

  const updateUser = useCallback((updatedUser) => {
    if (!updatedUser) return;
    localStorage.setItem("user", JSON.stringify(updatedUser));
    setUser(updatedUser);
  }, []);

  const logout = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        await API.post("/auth/logout");
      } catch {
        // Proceed with client-side logout even if the network request fails.
      }
    }
    clearAuthStorage();
  }, [clearAuthStorage]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        refreshUser,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
