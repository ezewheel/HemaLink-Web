import { useState } from "react";
import AuthContext from "./AuthContext.js";
import { login as loginService, register as registerService } from "../../components/auth/auth.services.js";
import { getRoleFromToken, decodeToken } from "./auth.utils.js";

const TOKEN_KEY = "hemalink-token";

function findJwt(obj) {
  if (!obj || typeof obj !== "object") return null;
  for (const val of Object.values(obj)) {
    if (typeof val === "string" && val.split(".").length === 3 && val.length > 40) {
      return val;
    }
  }
  return null;
}

// Se lee al crear el estado (no en un useEffect) para que el primer render ya sepa
// si hay sesión: si no, Protected redirige a "/" al recargar una ruta protegida.
function readStoredSession() {
  const token = window.localStorage.getItem(TOKEN_KEY);
  if (!token) return null;
  const payload = decodeToken(token);
  if (!payload) {
    window.localStorage.removeItem(TOKEN_KEY);
    return null;
  }
  return { user: payload, role: getRoleFromToken(token) };
}

const AuthContextProvider = ({ children }) => {
  const [storedSession] = useState(readStoredSession);
  const [user, setUser] = useState(storedSession?.user ?? null);
  const [role, setRole] = useState(storedSession?.role ?? null);
  const [isAuthenticated, setIsAuthenticated] = useState(storedSession !== null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [modalView, setModalView] = useState("login");

  const login = async (email, password) => {
    return new Promise((resolve) => {
      loginService(
        { email, password },
        (res) => {
          if (res.ok) {
            const token = res.token ?? res.Token ?? res.accessToken ?? res.access_token
              ?? findJwt(res);
            if (token) {
              window.localStorage.setItem(TOKEN_KEY, token);
              const payload = decodeToken(token);
              const userRole = getRoleFromToken(token);
              setUser(payload);
              setRole(userRole);
              setIsAuthenticated(true);
              setShowAuthModal(false);
            }
          }
          resolve(res);
        },
        (err) => {
          resolve({ ok: false, message: err?.message || "Login failed" });
        }
      );
    });
  };

  const register = async (name, email, password) => {
    return new Promise((resolve) => {
      registerService(
        { name, email, password },
        (res) => {
          resolve(res);
        },
        (err) => {
          resolve({ ok: false, message: err?.message || "Registration failed" });
        }
      );
    });
  };

  const logout = () => {
    setUser(null);
    setRole(null);
    setIsAuthenticated(false);
    window.localStorage.removeItem(TOKEN_KEY);
    window.location.href = "/";
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAuthenticated,
        showAuthModal,
        setShowAuthModal,
        modalView,
        setModalView,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContextProvider;
