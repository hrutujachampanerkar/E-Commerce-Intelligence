import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { FilterBar } from '../components/FilterBar';
import {
  DATA_SEED,
  filterOrders,
  formatCurrency,
  orders,
  statusColors,
} from '../data/demo-data';
import { escapeCsvCell, useDownload } from '../hooks/use-download';
import type { DateRange } from '../types';

interface OrderManagementProps {
  onNotify: (msg: string) => void;
}

type SortKey = 'dateStr' | 'id' | 'customerName' | 'productName' | 'category' | 'quantity' | 'totalRevenue' | 'paymentMethod' | 'region' | 'status';

const columns: Array<{ key: SortKey; label: string }> = [
  { key: 'dateStr', label: 'Date' },
  { key: 'id', label: 'Order ID' },
  { key: 'customerName', label: 'Customer' },
  { key: 'productName', label: 'Product' },
  { key: 'category', label: 'Category' },
  { key: 'quantity', label: 'Qty' },
  { key: 'totalRevenue', label: 'Revenue' },
  { key: 'paymentMethod', label: 'Payment' },
  { key: 'region', label: 'Region' },
  { key: 'status', label: 'Status' },
];

const PAGE_SIZE = 15;

export default function OrderManagement({ onNotify }: OrderManagementProps) {
  const [range, setRange] = useState<DateRange>('365');
  const [category, setCategory] = useState('All');
  const [region, setRegion] = useState('All');
  const [status, setStatus] = useState('All');
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('dateStr');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const { downloadFile } = useDownload();

  const filtered = useMemo(
    () => filterOrders(orders, range, category, region, status, search),
    [range, category, region, status, search]
  );

  const sorted = useMemo(() => {
    const copy = [...filtered];
    copy.sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      let cmp = 0;
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        cmp = aVal - bVal;
      } else {
        cmp = String(aVal).localeCompare(String(bVal));
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return copy;
  }, [filtered, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = sorted.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handleSort = (key: SortKey) => {
    if (key === sortKey) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'totalRevenue' || key === 'quantity' || key === 'dateStr' ? 'desc' : 'asc');
    }
    setPage(1);
  };

  const handleExportCsv = () => {
    const header = ['Order ID', 'Date', 'Customer ID', 'Customer', 'Product', 'Category', 'Qty', 'Revenue', 'Profit', 'Payment', 'Region', 'Status'];
    const lines = sorted.map((o) =>
      [
        o.id,
        o.dateStr,
        o.customerId,
        o.customerName,
        o.productName,
        o.category,
        o.quantity,
        o.totalRevenue,
        o.profit,
        o.paymentMethod,
        o.region,
        o.status,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
    downloadFile([header.join(','), ...lines].join('\n'), 'ecommerce-orders.csv');
    onNotify(`Exported ${sorted.length.toLocaleString('en-US')} orders to CSV`);
  };

  return (
    <div className="page">
      <h1 className="page-title">Order Management</h1>
      <p className="page-subtitle">
        {sorted.length.toLocaleString('en-US')} orders match your active filters
      </p>

      <FilterBar
        range={range}
        onRangeChange={(v) => { setRange(v); setPage(1); }}
        category={category}
        onCategoryChange={(v) => { setCategory(v); setPage(1); }}
        region={region}
        onRegionChange={(v) => { setRegion(v); setPage(1); }}
        status={status}
        onStatusChange={(v) => { setStatus(v); setPage(1); }}
        search={search}
        onSearchChange={(v) => { setSearch(v); setPage(1); }}
        onRefresh={() => onNotify(`Orders refreshed (deterministic seed ${DATA_SEED})`)}
      />

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className="sortable"
                    onClick={() => handleSort(col.key)}
                    title={`Sort by ${col.label}`}
                  >
                    {col.label}
                    {sortKey === col.key ? (sortDir === 'asc' ? ' ▲' : ' ▼') : ''}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pageRows.map((order) => {
                const color = statusColors[order.status];
                return (
                  <tr key={order.id}>
                    <td>{order.dateStr}</td>
                    <td>{order.id}</td>
                    <td>{order.customerName}</td>
                    <td>{order.productName}</td>
                    <td>{order.category}</td>
                    <td>{order.quantity}</td>
                    <td>{formatCurrency(order.totalRevenue)}</td>
                    <td>{order.paymentMethod}</td>
                    <td>{order.region}</td>
                    <td>
                      <span
                        className="pill"
                        style={{ backgroundColor: `${color}22`, color }}
                      >
                        {order.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {!pageRows.length && (
                <tr>
                  <td colSpan={10} className="empty-state">No orders match your filters.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="pager">
          <span>
            Showing {pageRows.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0}–
            {(currentPage - 1) * PAGE_SIZE + pageRows.length} of {sorted.length.toLocaleString('en-US')} orders
          </span>

          <div className="pager-controls">
            <button
              type="button"
              className="btn btn-sm"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft size={14} /> Prev
            </button>
            <span>Page {currentPage} / {totalPages}</span>
            <button
              type="button"
              className="btn btn-sm"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next <ChevronRight size={14} />
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleExportCsv}>
              <Download size={14} /> Export CSV
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}