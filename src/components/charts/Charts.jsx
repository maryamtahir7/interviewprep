"use client";

// Recharts wrappers that always draw with the brand palette (the --chart-* tokens).
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, PolarAngleAxis, PolarGrid,
  PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";

export const chartColors = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

const axis = { tick: { fill: "var(--muted-foreground)", fontSize: 12 }, axisLine: false, tickLine: false };
const grid = <CartesianGrid stroke="var(--border)" strokeDasharray="4 4" vertical={false} />;
const tooltip = (
  <Tooltip
    cursor={{ fill: "var(--muted)", opacity: 0.6 }}
    contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12, color: "var(--popover-foreground)", fontSize: 13, boxShadow: "var(--shadow-soft)" }}
    labelStyle={{ fontWeight: 600, marginBottom: 2 }}
  />
);
const legend = <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 13, paddingTop: 8 }} />;
const margin = { top: 8, right: 8, bottom: 0, left: -18 };

/** series: [{ key, name }] */
export function TrendLineChart({ data, xKey = "label", series, domain = [0, 100] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={margin}>
        {grid}
        <XAxis dataKey={xKey} {...axis} />
        <YAxis domain={domain} {...axis} />
        {tooltip}
        {series.length > 1 && legend}
        {series.map((item, index) => (
          <Line key={item.key} type="monotone" dataKey={item.key} name={item.name} stroke={chartColors[index]} strokeWidth={2.5}
            dot={{ r: 3.5, fill: "var(--card)", strokeWidth: 2 }} activeDot={{ r: 5 }} />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

export function TrendAreaChart({ data, xKey = "label", series }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={margin}>
        {grid}
        <XAxis dataKey={xKey} {...axis} />
        <YAxis {...axis} />
        {tooltip}
        {series.length > 1 && legend}
        {series.map((item, index) => (
          <Area key={item.key} type="monotone" dataKey={item.key} name={item.name} stroke={chartColors[index]} strokeWidth={2.5}
            fill={chartColors[index]} fillOpacity={0.14} />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function GroupedBarChart({ data, xKey = "label", series, layout = "horizontal", yWidth = 120 }) {
  const vertical = layout === "vertical";
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout={layout} margin={vertical ? { top: 4, right: 16, bottom: 0, left: 0 } : margin} barCategoryGap="28%">
        <CartesianGrid stroke="var(--border)" strokeDasharray="4 4" vertical={vertical} horizontal={!vertical} />
        {vertical ? (
          <>
            <XAxis type="number" {...axis} />
            <YAxis type="category" dataKey={xKey} width={yWidth} {...axis} />
          </>
        ) : (
          <>
            <XAxis dataKey={xKey} {...axis} />
            <YAxis {...axis} allowDecimals={false} />
          </>
        )}
        {tooltip}
        {series.length > 1 && legend}
        {series.map((item, index) => (
          <Bar key={item.key} dataKey={item.key} name={item.name} fill={chartColors[index]} radius={vertical ? [0, 6, 6, 0] : [6, 6, 0, 0]} maxBarSize={36} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

/** Horizontal bars where each bar's colour comes from `colorOf(row)`. */
export function CategoryBarChart({ data, labelKey, valueKey, name, colorOf, domain = [0, 100], yWidth = 140 }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, bottom: 0, left: 0 }} barCategoryGap="24%">
        <CartesianGrid stroke="var(--border)" strokeDasharray="4 4" horizontal={false} />
        <XAxis type="number" domain={domain} {...axis} />
        <YAxis type="category" dataKey={labelKey} width={yWidth} {...axis} />
        {tooltip}
        <Bar dataKey={valueKey} name={name} radius={[0, 6, 6, 0]} maxBarSize={22}>
          {data.map((row, index) => (
            <Cell key={index} fill={colorOf ? colorOf(row, index) : chartColors[index % chartColors.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function SkillRadarChart({ data, labelKey = "skill", valueKey = "score", name = "Score" }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <RadarChart data={data} outerRadius="72%">
        <PolarGrid stroke="var(--border)" />
        <PolarAngleAxis dataKey={labelKey} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
        <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
        {tooltip}
        <Radar dataKey={valueKey} name={name} stroke="var(--chart-1)" strokeWidth={2} fill="var(--chart-3)" fillOpacity={0.45} />
      </RadarChart>
    </ResponsiveContainer>
  );
}
