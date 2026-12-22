import { RefreshCw, Search } from 'lucide-react';
import { categories, orderStatuses, regions } from '../data/demo-data';
import type { DateRange } from '../types';

interface FilterBarProps {
  range: DateRange;
  onRangeChange: (value: DateRange) => void;
  category: string;
  onCategoryChange: (value: string) => void;
  region: string;
  onRegionChange: (value: string) => void;
  onRefresh: () => void;
  status?: string;
  onStatusChange?: (value: string) => void;
  search?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
}

export function FilterBar({
  range,
  onRangeChange,
  category,
  onCategoryChange,
  region,
  onRegionChange,
  onRefresh,
  status,
  onStatusChange,
  search,
  onSearchChange,
  searchPlaceholder = 'Search orders, customers, products…',
}: FilterBarProps) {
  return (
    <div className="filters-bar">
      <div className="filter-group">
        <label className="filter-label" htmlFor="filter-range">Period</label>
        <select
          id="filter-range"
          className="select"
          value={range}
          onChange={(e) => onRangeChange(e.target.value as DateRange)}
        >
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
          <option value="180">Last 6 months</option>
          <option value="365">Last 12 months</option>
        </select>
      </div>

      <div className="filter-group">
        <label className="filter-label" htmlFor="filter-category">Category</label>
        <select
          id="filter-category"
          className="select"
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
        >
          <option value="All">All</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label className="filter-label" htmlFor="filter-region">Region</label>
        <select
          id="filter-region"
          className="select"
          value={region}
          onChange={(e) => onRegionChange(e.target.value)}
        >
          <option value="All">All</option>
          {regions.map((reg) => (
            <option key={reg} value={reg}>{reg}</option>
          ))}
        </select>
      </div>

      {onStatusChange && (
        <div className="filter-group">
          <label className="filter-label" htmlFor="filter-status">Status</label>
          <select
            id="filter-status"
            className="select"
            value={status ?? 'All'}
            onChange={(e) => onStatusChange(e.target.value)}
          >
            <option value="All">All</option>
            {orderStatuses.map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>
        </div>
      )}

      {onSearchChange && (
        <div className="search-wrap">
          <Search size={15} className="search-icon" />
          <input
            type="text"
            className="input"
            value={search ?? ''}
            placeholder={searchPlaceholder}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      )}

      <button type="button" className="btn btn-primary" onClick={onRefresh}>
        <RefreshCw size={14} /> Refresh
      </button>
    </div>
  );
}
