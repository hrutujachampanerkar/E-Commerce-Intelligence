import { useMemo, useState } from 'react';
import {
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
  formatCurrency,
  getProductPerformance,
  groupByCategory,
  orders,
  products,
} from '../data/demo-data';
import type { DateRange } from '../types';

interface ProductAnalyticsProps {
  onNotify: (msg: string) => void;
}

const tooltipStyle = {
  backgroundColor: 'var(--bg-elevated)',
  border: '1px solid var(--border)',
  borderRadius: '8px',
  color: 'var(--text)',
};

export default function ProductAnalytics({ onNotify }: ProductAnalyticsProps) {
  const [range, setRange] = useState<DateRange>('365');
  const [category, setCategory] = useState('All');
  const [region, setRegion] = useState('All');

  const filtered = useMemo(
    () => filterOrders(orders, range, category, region),
    [range, category, region]
  );

  const metrics = useMemo(() => aggregateOrders(filtered), [filtered]);
  const categoryData = useMemo(() => groupByCategory(filtered), [filtered]);
  const performance = useMemo(() => getProductPerformance(filtered), [filtered]);
  const totalUnits = useMemo(
    () => filtered.reduce((sum, o) => sum + o.quantity, 0),
    [filtered]
  );

  const topProducts = performance.slice(0, 10);
  const lowProducts = performance.slice(-5).reverse();

  return (
    <div className="page">
      <h1 className="page-title">Product Analytics</h1>
      <p className="page-subtitle">
        Performance breakdown for {products.length} products across {Object.keys(categoryColors).length} categories
      </p>

      <FilterBar
        range={range}
        onRangeChange={setRange}
        category={category}
        onCategoryChange={setCategory}
        region={region}
        onRegionChange={setRegion}
        onRefresh={() => onNotify(`Product analytics refreshed (seed ${DATA_SEED})`)}
      />

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Products Sold</div>
          <div className="kpi-value">{performance.length}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Total Units</div>
          <div className="kpi-value">{totalUnits.toLocaleString('en-US')}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Product Revenue</div>
          <div className="kpi-value">{formatCurrency(metrics.revenue)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Product Profit</div>
          <div className="kpi-value text-up">{formatCurrency(metrics.profit)}</div>
        </div>
      </div>

      <div className="chart-grid">
        <div className="card">
          <h3 className="card-title">Revenue by Category</h3>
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
                    innerRadius={56}
                    outerRadius={90}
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
          <h3 className="card-title">Top 10 Products by Revenue</h3>
          <div className="chart-box">
            {topProducts.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topProducts}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={10} interval={0} angle={-22} textAnchor="end" height={60} />
                  <YAxis stroke="var(--text-muted)" fontSize={12} tickFormatter={(v) => `$${Math.round(v / 1000)}k`} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(val: number) => [formatCurrency(val), 'Revenue']} />
                  <Bar dataKey="revenue" fill="#10b981" radius={[5, 5, 0, 0]} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-state">No data for the selected filters.</div>
            )}
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">Best-Selling Products</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Revenue</th>
                <th>Profit</th>
                <th>Margin</th>
                <th>Units</th>
                <th>Orders</th>
              </tr>
            </thead>
            <tbody>
              {topProducts.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>{p.category}</td>
                  <td>{formatCurrency(p.revenue)}</td>
                  <td className={p.profit >= 0 ? 'text-up' : 'text-down'}>{formatCurrency(p.profit)}</td>
                  <td>{p.margin.toFixed(1)}%</td>
                  <td>{p.quantity}</td>
                  <td>{p.orders}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">Low-Performing Products</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Revenue</th>
                <th>Profit</th>
                <th>Margin</th>
                <th>Units</th>
                <th>Orders</th>
              </tr>
            </thead>
            <tbody>
              {lowProducts.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>{p.category}</td>
                  <td>{formatCurrency(p.revenue)}</td>
                  <td className={p.profit >= 0 ? 'text-up' : 'text-down'}>{formatCurrency(p.profit)}</td>
                  <td>{p.margin.toFixed(1)}%</td>
                  <td>{p.quantity}</td>
                  <td>{p.orders}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}