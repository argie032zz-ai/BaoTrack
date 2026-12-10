const STATUS_STYLES = {
  active: "bg-green-100 text-green-700",
  approved: "bg-green-100 text-green-700",
  resolved: "bg-green-100 text-green-700",
  valid: "bg-green-100 text-green-700",

  pending: "bg-yellow-100 text-yellow-700",
  "under review": "bg-yellow-100 text-yellow-700",
  "in progress": "bg-yellow-100 text-yellow-700",

  expired: "bg-red-100 text-red-700",
  rejected: "bg-red-100 text-red-700",
  cancelled: "bg-red-100 text-red-700",

  suspended: "bg-orange-100 text-orange-700",
  revoked: "bg-orange-100 text-orange-700",

  closed: "bg-gray-100 text-gray-700",
  unknown: "bg-gray-100 text-gray-600",
};

export default function StatusBadge({
  status = "Unknown",
  size = "medium",
  className = "",
}) {
  const normalizedStatus = String(status || "Unknown")
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ");

  const displayStatus = normalizedStatus.replace(/\b\w/g, (letter) =>
    letter.toUpperCase()
  );

  const sizeStyles = {
    small: "px-2 py-0.5 text-xs",
    medium: "px-3 py-1 text-xs",
    large: "px-4 py-1.5 text-sm",
  };

  const colorStyle =
    STATUS_STYLES[normalizedStatus] || STATUS_STYLES.unknown;

  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full font-semibold ${colorStyle} ${
        sizeStyles[size] || sizeStyles.medium
      } ${className}`}
    >
      <span
        className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current"
        aria-hidden="true"
      />
      {displayStatus}
    </span>
  );
}
