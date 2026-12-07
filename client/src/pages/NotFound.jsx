import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

function NotFound() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-canvas flex flex-col items-center justify-center px-4 text-center">
      <p className="font-mono text-xs font-semibold text-cobalt-700 uppercase tracking-widest">
        404 Error
      </p>
      <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-ink tracking-tight">
        Page not found
      </h1>
      <p className="mt-2 text-sm text-ink-secondary max-w-md">
        The page you are looking for doesn&apos;t exist or has been moved.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          to={user ? "/dashboard" : "/"}
          className="rounded-xl bg-cobalt-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-cobalt-800 shadow-xs transition"
        >
          {user ? "Go to Workspace" : "Back to Home"}
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
