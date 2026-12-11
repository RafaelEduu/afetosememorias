import Cookies from "js-cookie";
import { Navigate, type RouteProps } from "react-router-dom";

export const PrivateRoute: React.FC<RouteProps> = ({ children }) => {
  const token = Cookies.get("token");

  return token ? children : <Navigate to="/login" />;
};
