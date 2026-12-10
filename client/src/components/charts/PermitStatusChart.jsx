import { useMemo } from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";

const STATUS_COLORS = {
  Active: "#86c99b",
  Expired: "#f28b82",
  Pending: "#f6c76b",
  Suspended: "#f59e5b",
  Unknown: "#a1a1aa",
};

function getPermitStatus(permit) {
  const status = String(permit?.status || "").toLowerCase();

  if (status.includes("revok") || status.includes("suspend")) {
    return "Suspended";
  }

  if (status.includes("expir")) {
    return "Expired";
  }

  if (status.includes("pending")) {
    return "Pending";
  }

  if (
    status.includes("active") ||
    status.includes("valid") ||
    status.includes("approved")
  ) {
    return "Active";
  }

  if (permit?.expiry_date) {
    const expiryDate = new Date(permit.expiry_date);

    if (
      !Number.isNaN(expiryDate.getTime()) &&
      expiryDate < new Date()
    ) {
      return "Expired";
    }
  }

  return "Unknown";
}

export default function PermitStatusChart({
  permits = [],
  height = 300,
}) {
  const chartData = useMemo(() => {
    const counts = {
      Active: 0,
      Expired: 0,
      Pending: 0,
      Suspended: 0,
      Unknown: 0,
    };

    permits.forEach((permit) => {
      const status = getPermitStatus(permit);
      counts[status] += 1;
    });

    return Object.entries(counts)
      .filter(([, count]) => count > 0)
      .map(([name, value]) => ({
        name,
        value,
      }));
  }, [permits]);

  const totalPermits = chartData.reduce(
    (total, item) => total + item.value,
    0
  );

  return (
    <div className="w-full">
      {totalPermits === 0 ? (
        <div className="flex h-[300px] items-center justify-center rounded-xl bg-gray-50 text-center text-sm text-gray-500">
          No permit data available yet.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={height}>
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius="55%"
              outerRadius="78%"
              paddingAngle={3}
              stroke="white"
              strokeWidth={2}
            >
              {chartData.map((entry) => (
                <Cell
                  key={entry.name}
                  fill={STATUS_COLORS[entry.name] || STATUS_COLORS.Unknown}
                />
              ))}
            </Pie>

            <Tooltip
              formatter={(value, name) => [
                `${value} permit${value === 1 ? "" : "s"}`,
                name,
              ]}
            />

            <Legend
              verticalAlign="bottom"
              iconType="circle"
              wrapperStyle={{
                fontSize: "12px",
                paddingTop: "12px",
              }}
            />

            <text
              x="50%"
              y="46%"
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-gray-500"
              fontSize="12"
            >
              Total Permits
            </text>

            <text
              x="50%"
              y="55%"
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-text-dark"
              fontSize="24"
              fontWeight="bold"
            >
              {totalPermits}
            </text>
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
