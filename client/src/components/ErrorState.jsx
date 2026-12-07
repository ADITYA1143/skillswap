import { AlertCircle } from "lucide-react";
import Button from "./Button";

function ErrorState({ message = "Something went wrong.", onRetry }) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-red-200 bg-red-50/80 p-6 text-center space-y-3"
    >
      <div className="h-10 w-10 rounded-xl bg-red-100 flex items-center justify-center mx-auto">
        <AlertCircle className="h-5 w-5 text-semantic-error" />
      </div>
      <p className="text-sm font-medium text-semantic-error">{message}</p>
      {onRetry && (
        <Button variant="danger" size="sm" onClick={onRetry}>
          Try Again
        </Button>
      )}
    </div>
  );
}

export default ErrorState;
