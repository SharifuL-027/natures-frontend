import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../store/authStore";

/**
 * Guards every /admin page.
 * This only hides the pages from non-admins. The real protection is on the backend,
 * where every admin API checks the role again.
 */
const AdminRoute = () => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div className="p-10 text-center text-slate-500">Loading...</div>;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (user.role !== "admin") return <Navigate to="/" replace />;

  return <Outlet />;
};

export default AdminRoute;