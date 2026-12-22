import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { FilterBar } from '../components/FilterBar';
import {
  aggregateOrders,
  DATA_SEED,
  filterOrders,
  formatCurrency,
  getProductPerformance,
  groupByMonth,
  groupByPayment,
  orders,
} from '../data/demo-data';
import type { DateRange } from '../types';

interface SalesAnalyticsProps {
  onNotify: (msg: string) => void;
}

const tooltipStyle = {
  backgroundColor: 'var(--bg-elevated)',
  border: '1px solid var(--border)',
  borderRadius: '8px',
  color: 'var(--text)',
};

export default function SalesAnalytics({ onNotify }: SalesAnalyticsProps) {
  const [range, setRange] = useState<DateRange>('365');
  const [category, setCategory] = useState('All');
  const [region, setRegion] = useState('All');

  const filtered = useMemo(
    () => filterOrders(orders, range, category, region),
    [range, category, region]
  );

  const metrics = useMemo(() => aggregateOrders(filtered), [filtered]);
  const monthly = useMemo(() => groupByMonth(filtered), [filtered]);
  const paymentData = useMemo(() => groupByPayment(filtered), [filtered]);
  const rankedProducts = useMemo(() => getProductPerformance(filtered), [filtered]);

  const dailyData = useMemo(() => {
    const map = new Map<string, number>();
    for (const order of filtered) {
      map.set(order.dateStr, (map.get(order.dateStr) ?? 0) + order.totalRevenue);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-30)
      .map(([date, revenue]) => ({ date: date.slice(5), revenue }));
  }, [filtered]);

  const avgStats = useMemo(() => {
    const uniqueDays = new Set(filtered.map((o) => o.dateStr)).size || 1;
    const uniqueWeeks = new Set(
      filtered.map((o) => `${o.dateStr.slice(0, 7)}-w${Math.ceil(o.orderDate.getDate() / 7)}`)
    ).size || 1;
    const bestMonth = monthly.reduce(
      (best, m) => (m.revenue > best.revenue ? m : best),
      { month: '—', revenue: 0 }
    );
    return {
      dailyAvg: metrics.revenue / uniqueDays,
      weeklyAvg: metrics.revenue / uniqueWeeks,
      monthlyAvg: metrics.revenue / Math.max(1, monthly.length),
      bestMonth: bestMonth.revenue,
      bestMonthLabel: bestMonth.month,
    };
  }, [filtered, metrics.revenue, monthly]);

  const bestProducts = rankedProducts.slice(0, 5);
  const worstProducts = rankedProducts.slice(-5).reverse();

  return (
    <div className="page">
      <h1 className="page-title">Sales Analytics</h1>
      <p className="page-subtitle">Daily, weekly, and monthly revenue, profit, and payment performance</p>

      <FilterBar
        range={range}
        onRangeChange={setRange}
        category={category}
        onCategoryChange={setCategory}
        region={region}
        onRegionChange={setRegion}
        onRefresh={() => onNotify(`Sales analytics refreshed (seed ${DATA_SEED})`)}
      />

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Daily Avg Revenue</div>
          <div className="kpi-value">{formatCurrency(avgStats.dailyAvg)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Weekly Avg Revenue</div>
          <div className="kpi-value">{formatCurrency(avgStats.weeklyAvg)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Monthly Avg Revenue</div>
          <div className="kpi-value">{formatCurrency(avgStats.monthlyAvg)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Best Month ({avgStats.bestMonthLabel})</div>
          <div className="kpi-value text-up">{formatCurrency(avgStats.bestMonth)}</div>
        </div>
      </div>

      <div className="chart-grid">
        <div className="card">
          <h3 className="card-title">Daily Revenue Trend (Last 30 Active Days)</h3>
          <div className="chart-box">
            {dailyData.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={11} />
                  <YAxis stroke="var(--text-muted)" fontSize={12} tickFormatter={(v) => `$${Math.round(v / 1000)}k`} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(val: number) => [formatCurrency(val), 'Revenue']} />
                  <Area type="monotone" dataKey="revenue" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.22} strokeWidth={2} isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-state">No data for the selected filters.</div>
            )}
          </div>
        </div>

        <div className="card">
          <h3 className="card-title">Profit Trend by Month</h3>
          <div className="chart-box">
            {monthly.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthly}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={12} />
                  <YAxis stroke="var(--text-muted)" fontSize={12} tickFormatter={(v) => `$${Math.round(v / 1000)}k`} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(val: number) => [formatCurrency(val), 'Profit']} />
                  <Line type="monotone" dataKey="profit" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4 }} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-state">No data for the selected filters.</div>
            )}
          </div>
        </div>

        <div className="card">
          <h3 className="card-title">Order Volume by Month</h3>
          <div className="chart-box">
            {monthly.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthly}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={12} />
                  <YAxis stroke="var(--text-muted)" fontSize={12} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="orders" name="Orders" fill="#10b981" radius={[5, 5, 0, 0]} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-state">No data for the selected filters.</div>
            )}
          </div>
        </div>

        <div className="card">
          <h3 className="card-title">Orders by Payment Method</h3>
          <div className="chart-box">
            {paymentData.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={paymentData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={10} interval={0} angle={-18} textAnchor="end" height={54} />
                  <YAxis stroke="var(--text-muted)" fontSize={12} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="orders" name="Orders" fill="#f59e0b" radius={[5, 5, 0, 0]} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-state">No data for the selected filters.</div>
            )}
          </div>
        </div>
      </div>

      <div className="chart-grid">
        <div className="card">
          <h3 className="card-title">Best Performing Products</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {bestProducts.map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td>{p.category}</td>
                    <td className="text-up">{formatCurrency(p.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <h3 className="card-title">Lowest Performing Products</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {worstProducts.map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td>{p.category}</td>
                    <td className="text-down">{formatCurrency(p.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}