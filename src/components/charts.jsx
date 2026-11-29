import { useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, PolarAngleAxis, PolarGrid,
  PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { Card } from './ui.jsx';

// Series colours are CSS variables so light and dark each get their own validated steps.
const COLORS = ['var(--series-1)', 'var(--series-2)', 'var(--series-3)'];
const axis = { tick: { fill: 'var(--text-2)', fontSize: 12 }, tickLine: false, axisLine: { stroke: 'var(--axis)' } };
const tooltip = {
  contentStyle: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, boxShadow: 'var(--shadow)' },
  labelStyle: { color: 'var(--text)', fontWeight: 700 },
  itemStyle: { color: 'var(--text-2)' },
};
const legend = <Legend iconType="circle" itemSorter={null} wrapperStyle={{ fontSize: 12 }} formatter={(v) => <span style={{ color: 'var(--text-2)' }}>{v}</span>} />;

// Every chart ships with a table view of the same numbers.
function ChartCard({ title, subtitle, data, xKey, series, height = 260, children }) {
  const [table, setTable] = useState(false);
  return (
    <Card title={title} subtitle={subtitle} action={<button type="button" className="link" onClick={() => setTable(!table)}>{table ? 'Chart' : 'Table'}</button>}>
      {table ? (
        <div className="table-wrap" style={{ maxHeight: height }}>
          <table>
            <thead><tr><th>{xKey}</th>{series.map((s) => <th key={s.key}>{s.name}</th>)}</tr></thead>
            <tbody>{data.map((row) => <tr key={row[xKey]}><td>{row[xKey]}</td>{series.map((s) => <td key={s.key}>{row[s.key]}</td>)}</tr>)}</tbody>
          </table>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={height}>{children}</ResponsiveContainer>
      )}
    </Card>
  );
}

export function Bars({ title, subtitle, data, xKey, series, height }) {
  const animate = !useReducedMotion();
  return (
    <ChartCard {...{ title, subtitle, data, xKey, series, height }}>
      <BarChart data={data} barGap={2} margin={{ left: -18, right: 8, top: 8 }}>
        <CartesianGrid vertical={false} stroke="var(--grid)" />
        <XAxis dataKey={xKey} {...axis} interval="preserveStartEnd" />
        <YAxis {...axis} axisLine={false} allowDecimals={false} />
        <Tooltip {...tooltip} cursor={{ fill: 'var(--hover)' }} />
        {series.length > 1 && legend}
        {series.map((s, i) => <Bar key={s.key} dataKey={s.key} name={s.name} fill={COLORS[i]} radius={[4, 4, 0, 0]} maxBarSize={28} isAnimationActive={animate} />)}
      </BarChart>
    </ChartCard>
  );
}

export function Trend({ title, subtitle, data, xKey, series, height, domain }) {
  const animate = !useReducedMotion();
  return (
    <ChartCard {...{ title, subtitle, data, xKey, series, height }}>
      <AreaChart data={data} margin={{ left: -18, right: 8, top: 8 }}>
        <CartesianGrid vertical={false} stroke="var(--grid)" />
        <XAxis dataKey={xKey} {...axis} />
        <YAxis {...axis} axisLine={false} domain={domain} />
        <Tooltip {...tooltip} />
        {series.length > 1 && legend}
        {series.map((s, i) => <Area key={s.key} type="monotone" dataKey={s.key} name={s.name} stroke={COLORS[i]} strokeWidth={2} fill={COLORS[i]} fillOpacity={0.12} activeDot={{ r: 5 }} dot={{ r: 3 }} isAnimationActive={animate} />)}
      </AreaChart>
    </ChartCard>
  );
}

export function SkillRadar({ title, subtitle, data, xKey, series, height = 300 }) {
  const animate = !useReducedMotion();
  return (
    <ChartCard {...{ title, subtitle, data, xKey, series, height }}>
      <RadarChart data={data} outerRadius="72%">
        <PolarGrid stroke="var(--grid)" />
        <PolarAngleAxis dataKey={xKey} tick={{ fill: 'var(--text-2)', fontSize: 12 }} />
        <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
        <Tooltip {...tooltip} />
        {legend}
        {series.map((s, i) => <Radar key={s.key} dataKey={s.key} name={s.name} stroke={COLORS[i]} strokeWidth={2} fill={COLORS[i]} fillOpacity={0.14} isAnimationActive={animate} />)}
      </RadarChart>
    </ChartCard>
  );
}
