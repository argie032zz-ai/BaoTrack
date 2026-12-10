import { useMemo } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

function formatDate(value) {
  if (!value) return "Unknown date";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Unknown date";

  return date.toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
  });
}

export default function QueueVolumeChart({
  queueLogs = [],
  height = 300,
}) {
  const chartData = useMemo(() => {
    const groupedData = new Map();

    queueLogs.forEach((log) => {
      const timestamp = log.logged_at || log.createdAt;

      if (!timestamp) return;

      const date = new Date(timestamp);

      if (Number.isNaN(date.getTime())) return;

      const dateKey = date.toISOString().slice(0, 10);

      if (!groupedData.has(dateKey)) {
        groupedData.set(dateKey, {
          date: dateKey,
          passengers: 0,
          vehicles: 0,
          records: 0,
        });
      }

      const entry = groupedData.get(dateKey);

      entry.passengers += Number(log.passenger_count) || 0;
      entry.vehicles += Number(log.unit_count) || 0;
      entry.records += 1;
    });

    return Array.from(groupedData.values())
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((entry) => ({
        ...entry,
        label: formatDate(entry.date),
      }));
  }, [queueLogs]);

  return (
    <div className="w-full">
      {chartData.length === 0 ? (
        <div className="flex h-[300px] items-center justify-center rounded-xl bg-gray-50 text-center text-sm text-gray-500">
          No queue records available yet.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={height}>
          <LineChart
            data={chartData}
            margin={{ top: 10, right: 20, left: 0, bottom: 5 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#e5e7eb"
            />

            <XAxis
              dataKey="label"
              tick={{ fontSize: 12, fill: "#64748b" }}
              minTickGap={20}
            />

            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 12, fill: "#64748b" }}
            />

            <Tooltip
              labelFormatter={(label) => `Date: ${label}`}
              formatter={(value, name) => [
                value,
                name === "passengers" ? "Passengers" : "Vehicles",
              ]}
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid #e5e7eb",
              }}
            />

            <Legend
              verticalAlign="top"
              align="right"
              iconType="circle"
              wrapperStyle={{
                fontSize: "12px",
                paddingBottom: "15px",
              }}
            />

            <Line
              type="monotone"
              dataKey="passengers"
              name="Passengers"
              stroke="#8888d8"
              strokeWidth={3}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />

            <Line
              type="monotone"
              dataKey="vehicles"
              name="Vehicles"
              stroke="#75b98b"
              strokeWidth={3}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
