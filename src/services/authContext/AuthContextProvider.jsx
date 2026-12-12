import { useState, useEffect, useCallback } from "react";
import AuthContext from "./AuthContext.js";
import { login as loginService, register as registerService } from "../../components/auth/auth.services.js";
import { getRoleFromToken, decodeToken, isTokenExpired, msUntilExpiry, saveClockOffset, clearClockOffset, TOKEN_KEY } from "./auth.utils.js";
import { SESSION_EXPIRED_EVENT } from "../authFetch.js";

// setTimeout no admite demoras mayores (unos 24 días).
const MAX_TIMEOUT_MS = 2147483647;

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
  if (!payload || isTokenExpired(payload)) {
    window.localStorage.removeItem(TOKEN_KEY);
    clearClockOffset();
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
  const [sessionExpired, setSessionExpired] = useState(false);

  // Cierra la sesión sin recargar: Protected saca al usuario de la ruta protegida
  // y se abre el login con el aviso de sesión vencida.
  const expireSession = useCallback(() => {
    window.localStorage.removeItem(TOKEN_KEY);
    clearClockOffset();
    setUser(null);
    setRole(null);
    setIsAuthenticated(false);
    setSessionExpired(true);
    setModalView("login");
    setShowAuthModal(true);
  }, []);

  useEffect(() => {
    window.addEventListener(SESSION_EXPIRED_EVENT, expireSession);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, expireSession);
  }, [expireSession]);

  // Todas las pestañas comparten la sesión: si en otra se cierra o se abre, esta la sigue.
  // "storage" solo llega a las demás pestañas, no a la que hizo el cambio.
  useEffect(() => {
    const syncSession = (event) => {
      if (event.storageArea !== window.localStorage) return;
      if (event.key !== TOKEN_KEY && event.key !== null) return;
      const session = readStoredSession();
      setUser(session?.user ?? null);
      setRole(session?.role ?? null);
      setIsAuthenticated(session !== null);
      setSessionExpired(false);
      if (session) setShowAuthModal(false);
    };
    window.addEventListener("storage", syncSession);
    return () => window.removeEventListener("storage", syncSession);
  }, []);

  useEffect(() => {
    const msLeft = msUntilExpiry(user);
    if (msLeft === null) return;
    const timer = setTimeout(expireSession, Math.min(Math.max(msLeft, 0), MAX_TIMEOUT_MS));
    return () => clearTimeout(timer);
  }, [user, expireSession]);

  const login = async (email, password) => {
    return new Promise((resolve) => {
      loginService(
        { email, password },
        (res) => {
          if (res.ok) {
            const token = res.token ?? res.Token ?? res.accessToken ?? res.access_token
              ?? findJwt(res);
            if (token) {
              const payload = decodeToken(token);
              // Antes que el token: las otras pestañas lo leen apenas cambia el token.
              saveClockOffset(payload);
              window.localStorage.setItem(TOKEN_KEY, token);
              const userRole = getRoleFromToken(token);
              setUser(payload);
              setRole(userRole);
              setIsAuthenticated(true);
              setSessionExpired(false);
              setShowAuthModal(false);
              resolve({ ...res, role: userRole });
              return;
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
    clearClockOffset();
    window.location.href = "/";
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAuthenticated,
        sessionExpired,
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
