import { AlertCircle } from "lucide-react";

function ErrorState({ message = "Something went wrong.", onRetry }) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center space-y-3"
    >
      <AlertCircle className="h-7 w-7 text-red-600 mx-auto" />
      <p className="text-sm font-medium text-red-700">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 transition"
        >
          Try Again
        </button>
      )}
    </div>
  );
}

export default ErrorState;
