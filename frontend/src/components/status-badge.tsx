interface StatusBadgeProps {
  status: string;
  size?: "sm" | "md";
}

const passStatusConfig: Record<string, { bg: string; text: string; dot: string }> = {
  Active:    { bg: "bg-blue-50",   text: "text-blue-700",   dot: "bg-blue-500" },
  Entered:   { bg: "bg-green-50",  text: "text-green-700",  dot: "bg-green-500" },
  Exited:    { bg: "bg-gray-100",  text: "text-gray-600",   dot: "bg-gray-400" },
  Expired:   { bg: "bg-amber-50",  text: "text-amber-700",  dot: "bg-amber-500" },
  Cancelled: { bg: "bg-red-50",    text: "text-red-700",    dot: "bg-red-500" },
  Open:      { bg: "bg-blue-50",   text: "text-blue-700",   dot: "bg-blue-500" },
  "In Progress": { bg: "bg-yellow-50", text: "text-yellow-700", dot: "bg-yellow-500" },
  Resolved:  { bg: "bg-green-50",  text: "text-green-700",  dot: "bg-green-500" },
  Closed:    { bg: "bg-gray-100",  text: "text-gray-600",   dot: "bg-gray-400" },
};

export default function StatusBadge({ status, size = "md" }: StatusBadgeProps) {
  const config = passStatusConfig[status] ?? { bg: "bg-gray-100", text: "text-gray-600", dot: "bg-gray-400" };
  const sizeClass = size === "sm" ? "text-xs px-2 py-0.5" : "text-xs px-2.5 py-1";
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-semibold ${config.bg} ${config.text} ${sizeClass}`}
      data-testid={`status-badge-${status.toLowerCase().replace(/\s/g, "-")}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {status}
    </span>
  );
}
