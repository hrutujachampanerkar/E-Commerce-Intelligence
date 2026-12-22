import { useMemo, useState } from 'react';
import { FilterBar } from '../components/FilterBar';
import { customers, DATA_SEED, filterOrders, formatCurrency, orders } from '../data/demo-data';
import type { DateRange } from '../types';

interface CustomerIntelligenceProps {
  onNotify: (msg: string) => void;
}

const segmentMeta = [
  { name: 'Champions', color: '#10b981', description: 'Top 20% by spend — highest value customers' },
  { name: 'Loyal Customers', color: '#3b82f6', description: 'Next 30% by spend — consistent repeat buyers' },
  { name: 'Potential Loyalists', color: '#f59e0b', description: 'Next 30% by spend — growing engagement' },
  { name: 'At Risk', color: '#ef4444', description: 'Bottom 20% by spend — retention focus' },
];

export default function CustomerIntelligence({ onNotify }: CustomerIntelligenceProps) {
  const [range, setRange] = useState<DateRange>('365');
  const [category, setCategory] = useState('All');
  const [region, setRegion] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(
    () => filterOrders(orders, range, category, region),
    [range, category, region]
  );

  const customerMap = useMemo(
    () => new Map(customers.map((c) => [c.id, c])),
    []
  );

  const analysis = useMemo(() => {
    const orderCounts = new Map<string, number>();
    const spending = new Map<string, number>();

    for (const order of filtered) {
      orderCounts.set(order.customerId, (orderCounts.get(order.customerId) ?? 0) + 1);
      spending.set(order.customerId, (spending.get(order.customerId) ?? 0) + order.totalRevenue);
    }

    const sortedIds = Array.from(spending.keys()).sort(
      (a, b) => (spending.get(b) ?? 0) - (spending.get(a) ?? 0)
    );

    const total = sortedIds.length;
    const returning = sortedIds.filter((id) => (orderCounts.get(id) ?? 0) > 1).length;
    const totalSpend = Array.from(spending.values()).reduce((sum, v) => sum + v, 0);
    const segmentCounts = [0, 0, 0, 0];

    const rows = sortedIds.map((id, idx) => {
      const segIndex =
        idx < total * 0.2 ? 0 : idx < total * 0.5 ? 1 : idx < total * 0.8 ? 2 : 3;
      segmentCounts[segIndex] += 1;
      const meta = customerMap.get(id);
      return {
        id,
        name: meta?.name ?? id,
        city: meta?.city ?? '—',
        region: meta?.region ?? '—',
        orderCount: orderCounts.get(id) ?? 0,
        totalSpend: spending.get(id) ?? 0,
        segmentIndex: segIndex,
      };
    });

    return {
      total,
      newCustomers: total - returning,
      returning,
      retentionRate: total > 0 ? (returning / total) * 100 : 0,
      avgClv: total > 0 ? totalSpend / total : 0,
      frequency: total > 0 ? filtered.length / total : 0,
      segmentCounts,
      rows,
    };
  }, [filtered, customerMap]);

  const visibleRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    const list = query
      ? analysis.rows.filter(
          (row) =>
            row.id.toLowerCase().includes(query) ||
            row.name.toLowerCase().includes(query) ||
            row.city.toLowerCase().includes(query)
        )
      : analysis.rows;
    return list.slice(0, 30);
  }, [analysis.rows, search]);

  return (
    <div className="page">
      <h1 className="page-title">Customer Intelligence</h1>
      <p className="page-subtitle">Segmentation, retention rate, lifetime value, and purchase frequency</p>

      <FilterBar
        range={range}
        onRangeChange={setRange}
        category={category}
        onCategoryChange={setCategory}
        region={region}
        onRegionChange={setRegion}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search customer ID, name, or city…"
        onRefresh={() => onNotify(`Customer metrics refreshed (seed ${DATA_SEED})`)}
      />

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Total Customers</div>
          <div className="kpi-value">{analysis.total.toLocaleString('en-US')}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">New (1 Order)</div>
          <div className="kpi-value">{analysis.newCustomers.toLocaleString('en-US')}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Returning (2+)</div>
          <div className="kpi-value text-up">{analysis.returning.toLocaleString('en-US')}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Retention Rate</div>
          <div className="kpi-value text-up">{analysis.retentionRate.toFixed(1)}%</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Avg CLV</div>
          <div className="kpi-value text-warning">{formatCurrency(analysis.avgClv)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Purchase Frequency</div>
          <div className="kpi-value text-purple">{analysis.frequency.toFixed(1)}x</div>
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">Customer Segments</h3>
        <div className="segment-grid">
          {segmentMeta.map((seg, idx) => (
            <div
              key={seg.name}
              className="segment-card"
              style={{ borderTop: `3px solid ${seg.color}` }}
            >
              <h4 style={{ color: seg.color }}>{seg.name}</h4>
              <p>{seg.description}</p>
              <div className="segment-count">
                {analysis.segmentCounts[idx].toLocaleString('en-US')} customers
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">
          <span>Customer Leaderboard</span>
          <span className="text-muted" style={{ fontSize: 12, fontWeight: 400 }}>
            Showing top {visibleRows.length} matching customers
          </span>
        </h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Customer ID</th>
                <th>Name</th>
                <th>City</th>
                <th>Region</th>
                <th>Orders</th>
                <th>Total Spending</th>
                <th>Segment</th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((row) => {
                const seg = segmentMeta[row.segmentIndex];
                return (
                  <tr key={row.id}>
                    <td>{row.id}</td>
                    <td>{row.name}</td>
                    <td>{row.city}</td>
                    <td>{row.region}</td>
                    <td>{row.orderCount}</td>
                    <td>{formatCurrency(row.totalSpend)}</td>
                    <td>
                      <span
                        className="pill"
                        style={{ backgroundColor: `${seg.color}22`, color: seg.color }}
                      >
                        {seg.name}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {!visibleRows.length && (
                <tr>
                  <td colSpan={7} className="empty-state">No customers match your search.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}