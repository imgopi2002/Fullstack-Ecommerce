import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { ErrorState, LoadingBlock } from '../ui/Feedback.jsx';

/** Guards admin routes: redirects guests to the login page. */
export default function RequireAuth() {
  const { status, retry } = useAuth();
  const location = useLocation();

  if (status === 'checking') {
    return (
      <div className="grid min-h-screen place-items-center bg-zinc-50">
        <LoadingBlock label="Checking your session…" />
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="grid min-h-screen place-items-center bg-zinc-50 p-4">
        <ErrorState title="Can't reach the server" message="We couldn't verify your session. Make sure the API is running." onRetry={retry} />
      </div>
    );
  }

  if (status !== 'authenticated') {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname + location.search }} />;
  }

  return <Outlet />;
}
