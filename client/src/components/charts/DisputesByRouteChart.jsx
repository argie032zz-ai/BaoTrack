import { useMemo } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

function getId(value) {
  if (!value) return null;

  if (typeof value === "object") {
    return value._id ?? value.id ?? null;
  }

  return value;
}

function getRouteName(route) {
  if (!route) return "Unknown route";

  const origin = route.origin_barangay || "Unknown origin";
  const destination = route.destination_barangay || "Unknown destination";

  return `${origin} → ${destination}`;
}

export default function DisputesByRouteChart({
  disputes = [],
  routes = [],
  height = 300,
}) {
  const chartData = useMemo(() => {
    const routeMap = new Map();

    routes.forEach((route) => {
      const routeId = String(getId(route));

      if (routeId && routeId !== "null") {
        routeMap.set(routeId, getRouteName(route));
      }
    });

    const disputeCounts = new Map();

    disputes.forEach((dispute) => {
      const routeId = getId(dispute.route_id);

      if (!routeId) return;

      const normalizedId = String(routeId);

      disputeCounts.set(
        normalizedId,
        (disputeCounts.get(normalizedId) || 0) + 1
      );
    });

    return Array.from(disputeCounts.entries())
      .map(([routeId, count]) => ({
        routeId,
        route: routeMap.get(routeId) || `Route ${routeId}`,
        disputes: count,
      }))
      .sort((a, b) => b.disputes - a.disputes);
  }, [disputes, routes]);

  return (
    <div className="w-full">
      {chartData.length === 0 ? (
        <div className="flex h-[300px] items-center justify-center rounded-xl bg-gray-50 text-center text-sm text-gray-500">
          No dispute data available yet.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={height}>
          <BarChart
            data={chartData}
            margin={{ top: 10, right: 15, left: 0, bottom: 55 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#e5e7eb"
            />

            <XAxis
              dataKey="route"
              angle={-25}
              textAnchor="end"
              interval={0}
              height={75}
              tick={{ fontSize: 11, fill: "#64748b" }}
            />

            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 12, fill: "#64748b" }}
            />

            <Tooltip
              cursor={{ fill: "#f3f4f6" }}
              formatter={(value) => [`${value} disputes`, "Reports"]}
              labelFormatter={(label) => `Route: ${label}`}
            />

            <Bar
              dataKey="disputes"
              name="Disputes"
              fill="#d3d3ff"
              stroke="#8b8bd8"
              strokeWidth={1}
              radius={[6, 6, 0, 0]}
              maxBarSize={55}
            />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
