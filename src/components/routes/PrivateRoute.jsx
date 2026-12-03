import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../store/authStore";

/**
 * For pages that need a logged-in user (subscribe, my account).
 * Guests are sent to /login and come back to the same page (with its ?query) afterwards.
 */
const PrivateRoute = () => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div className="p-10 text-center text-slate-500">Loading...</div>;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />;

  return <Outlet />;
};

export default PrivateRoute;