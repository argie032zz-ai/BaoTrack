
import { LoaderCircle } from "lucide-react";

export default function LoadingSpinner({
  message = "Loading...",
  size = "medium",
  fullScreen = false,
}) {
  const sizeClasses = {
    small: "h-5 w-5",
    medium: "h-8 w-8",
    large: "h-12 w-12",
  };

  const spinnerSize = sizeClasses[size] || sizeClasses.medium;

  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 ${
        fullScreen ? "min-h-screen bg-bg-soft" : "w-full py-8"
      }`}
      role="status"
      aria-live="polite"
    >
      <LoaderCircle
        className={`${spinnerSize} animate-spin text-text-dark`}
        aria-hidden="true"
      />

      {message && (
        <p className="text-sm font-medium text-gray-500">
          {message}
        </p>
      )}

      <span className="sr-only">{message || "Loading"}</span>
    </div>
  );
}
