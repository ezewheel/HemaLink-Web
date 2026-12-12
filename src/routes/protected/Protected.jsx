import { useContext } from "react";
import { Navigate, Outlet } from "react-router-dom";
import AuthContext from "../../services/authContext/AuthContext";

// Sin sesión, o con un rol que no tiene acceso a la pantalla, vuelve al inicio.
const Protected = ({ roles }) => {
  const { isAuthenticated, role } = useContext(AuthContext);

  if (!isAuthenticated || (roles && !roles.includes(role))) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default Protected;
