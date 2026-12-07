import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

function NotFound() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4 text-center">
      <p className="text-sm font-semibold text-indigo-600 uppercase tracking-wider">
        404 Error
      </p>
      <h1 className="mt-2 text-3xl sm:text-4xl font-bold text-slate-900">
        Page not found
      </h1>
      <p className="mt-2 text-sm text-slate-600 max-w-md">
        The page you are looking for doesn&apos;t exist or has been moved.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          to={user ? "/dashboard" : "/"}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition"
        >
          {user ? "Go to Dashboard" : "Back to Home"}
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
