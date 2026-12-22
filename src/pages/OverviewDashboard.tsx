import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { FilterBar } from '../components/FilterBar';
import {
  aggregateOrders,
  categoryColors,
  DATA_SEED,
  filterOrders,
  filterPreviousPeriod,
  formatCurrency,
  getProductPerformance,
  groupByCategory,
  groupByMonth,
  groupByRegion,
  orders,
} from '../data/demo-data';
import type { DateRange } from '../types';

interface OverviewDashboardProps {
  onNotify: (msg: string) => void;
}

const tooltipStyle = {
  backgroundColor: 'var(--bg-elevated)',
  border: '1px solid var(--border)',
  borderRadius: '8px',
  color: 'var(--text)',
};

const pctDelta = (current: number, previous: number) =>
  previous > 0 ? ((current - previous) / previous) * 100 : null;

export default function OverviewDashboard({ onNotify }: OverviewDashboardProps) {
  const [range, setRange] = useState<DateRange>('365');
  const [category, setCategory] = useState('All');
  const [region, setRegion] = useState('All');

  const filtered = useMemo(
    () => filterOrders(orders, range, category, region),
    [range, category, region]
  );

  const previous = useMemo(
    () => filterPreviousPeriod(orders, range, category, region),
    [range, category, region]
  );

  const metrics = useMemo(() => aggregateOrders(filtered), [filtered]);
  const prevMetrics = useMemo(() => aggregateOrders(previous), [previous]);
  const monthlyData = useMemo(() => groupByMonth(filtered), [filtered]);
  const categoryData = useMemo(() => groupByCategory(filtered), [filtered]);
  const regionData = useMemo(() => groupByRegion(filtered), [filtered]);
  const topProducts = useMemo(() => getProductPerformance(filtered).slice(0, 5), [filtered]);

  const kpis = [
    { label: 'Total Revenue', value: formatCurrency(metrics.revenue), delta: pctDelta(metrics.revenue, prevMetrics.revenue) },
    { label: 'Total Orders', value: metrics.orders.toLocaleString('en-US'), delta: pctDelta(metrics.orders, prevMetrics.orders) },
    { label: 'Customers', value: metrics.customers.toLocaleString('en-US'), delta: pctDelta(metrics.customers, prevMetrics.customers) },
    { label: 'Avg Order Value', value: formatCurrency(metrics.aov), delta: pctDelta(metrics.aov, prevMetrics.aov) },
    { label: 'Total Profit', value: formatCurrency(metrics.profit), delta: pctDelta(metrics.profit, prevMetrics.profit) },
    {
      label: 'Profit Margin',
      value: `${metrics.margin.toFixed(1)}%`,
      delta: prevMetrics.orders > 0 ? metrics.margin - prevMetrics.margin : null,
      isPts: true,
    },
  ];

  return (
    <div className="page">
      <h1 className="page-title">Overview Dashboard</h1>
      <p className="page-subtitle">
        All metrics derived from one deterministic {orders.length.toLocaleString('en-US')}-order synthetic dataset (seed {DATA_SEED})
      </p>

      <FilterBar
        range={range}
        onRangeChange={setRange}
        category={category}
        onCategoryChange={setCategory}
        region={region}
        onRegionChange={setRegion}
        onRefresh={() => onNotify(`Demo data refreshed (deterministic seed ${DATA_SEED})`)}
      />

      <div className="kpi-grid">
        {kpis.map((kpi) => {
          const isPositive = kpi.delta === null ? true : kpi.delta >= 0;
          return (
            <div className="kpi-card" key={kpi.label}>
              <div className="kpi-label">{kpi.label}</div>
              <div className="kpi-value">{kpi.value}</div>
              <div className={`kpi-change ${kpi.delta === null ? 'text-muted' : isPositive ? 'text-up' : 'text-down'}`}>
                {kpi.delta === null
                  ? 'Full 12-month baseline'
                  : `${isPositive ? '▲' : '▼'} ${Math.abs(kpi.delta).toFixed(1)}${kpi.isPts ? ' pts' : '%'} vs prior period`}
              </div>
            </div>
          );
        })}
      </div>

      <div className="chart-grid">
        <div className="card">
          <h3 className="card-title">Revenue Over Time</h3>
          <div className="chart-box">
            {monthlyData.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyData}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={12} />
                  <YAxis stroke="var(--text-muted)" fontSize={12} tickFormatter={(v) => `$${Math.round(v / 1000)}k`} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(val: number) => [formatCurrency(val), 'Revenue']} />
                  <Area type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2.5} fill="url(#revGrad)" isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-state">No data for the selected filters.</div>
            )}
          </div>
        </div>

        <div className="card">
          <h3 className="card-title">Sales by Category</h3>
          <div className="chart-box">
            {categoryData.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={58}
                    outerRadius={92}
                    paddingAngle={2}
                    isAnimationActive={false}
                  >
                    {categoryData.map((entry) => (
                      <Cell key={entry.name} fill={categoryColors[entry.name] ?? '#64748b'} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} formatter={(val: number) => [formatCurrency(val), 'Revenue']} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-state">No data for the selected filters.</div>
            )}
          </div>
        </div>

        <div className="card">
          <h3 className="card-title">Revenue by Region</h3>
          <div className="chart-box">
            {regionData.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={regionData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} />
                  <YAxis stroke="var(--text-muted)" fontSize={12} tickFormatter={(v) => `$${Math.round(v / 1000)}k`} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(val: number) => [formatCurrency(val), 'Revenue']} />
                  <Bar dataKey="revenue" fill="#8b5cf6" radius={[6, 6, 0, 0]} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-state">No data for the selected filters.</div>
            )}
          </div>
        </div>

        <div className="card">
          <h3 className="card-title">Revenue vs Profit by Month</h3>
          <div className="chart-box">
            {monthlyData.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={12} />
                  <YAxis stroke="var(--text-muted)" fontSize={12} tickFormatter={(v) => `$${Math.round(v / 1000)}k`} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(val: number) => formatCurrency(val)} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="revenue" name="Revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                  <Bar dataKey="profit" name="Profit" fill="#10b981" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-state">No data for the selected filters.</div>
            )}
          </div>
          <div className="card-caption">
            Total Profit: <strong>{formatCurrency(metrics.profit)}</strong> · Margin: <strong>{metrics.margin.toFixed(1)}%</strong>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">Top 5 Selling Products</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Revenue</th>
                <th>Profit</th>
                <th>Units</th>
                <th>Orders</th>
              </tr>
            </thead>
            <tbody>
              {topProducts.map((product) => (
                <tr key={product.id}>
                  <td>{product.name}</td>
                  <td>{product.category}</td>
                  <td>{formatCurrency(product.revenue)}</td>
                  <td className={product.profit >= 0 ? 'text-up' : 'text-down'}>{formatCurrency(product.profit)}</td>
                  <td>{product.quantity}</td>
                  <td>{product.orders}</td>
                </tr>
              ))}
              {!topProducts.length && (
                <tr>
                  <td colSpan={6} className="empty-state">No matching products found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}