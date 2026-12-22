import { useCallback, useEffect, useState } from 'react';
import { HashRouter, NavLink, Navigate, Route, Routes } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Database,
  Download,
  Info,
  LayoutDashboard,
  Moon,
  Package,
  ShoppingCart,
  Sun,
  Users,
} from 'lucide-react';
import { aggregateOrders, DATA_SEED, formatCurrency, orders } from './data/demo-data';
import { useDownload } from './hooks/use-download';
import { useLocalStorage } from './hooks/use-local-storage';
import OverviewDashboard from './pages/OverviewDashboard';
import SalesAnalytics from './pages/SalesAnalytics';
import CustomerIntelligence from './pages/CustomerIntelligence';
import ProductAnalytics from './pages/ProductAnalytics';
import OrderManagement from './pages/OrderManagement';
import DataWarehouseArchitecture from './pages/DataWarehouseArchitecture';
import PipelineMonitoring from './pages/PipelineMonitoring';
import AboutProject from './pages/AboutProject';
import type { ThemeMode } from './types';

const navItems = [
  { path: '/', label: 'Overview', icon: LayoutDashboard },
  { path: '/sales', label: 'Sales Analytics', icon: BarChart3 },
  { path: '/customers', label: 'Customer Intelligence', icon: Users },
  { path: '/products', label: 'Product Analytics', icon: Package },
  { path: '/orders', label: 'Order Management', icon: ShoppingCart },
  { path: '/architecture', label: 'Data Warehouse', icon: Database },
  { path: '/pipeline', label: 'Pipeline Monitoring', icon: Activity },
  { path: '/about', label: 'About', icon: Info },
];

export default function App() {
  const [theme, setTheme] = useLocalStorage<ThemeMode>('eci-theme', 'dark');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const { downloadFile } = useDownload();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const showToast = useCallback((message: string) => {
    setToastMsg(message);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = window.setTimeout(() => setToastMsg(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMsg]);

  const handleToggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const handleExportReport = () => {
    const metrics = aggregateOrders(orders);
    const report = [
      'E-COMMERCE INTELLIGENCE — DEMO REPORT (SYNTHETIC DATA)',
      `Seed: ${DATA_SEED} | Period: 2024-01-01 to 2024-12-31`,
      '',
      `Total Revenue: ${formatCurrency(metrics.revenue)}`,
      `Total Profit:  ${formatCurrency(metrics.profit)} (${metrics.margin.toFixed(1)}% margin)`,
      `Total Orders:  ${metrics.orders.toLocaleString('en-US')}`,
      `Customers:     ${metrics.customers.toLocaleString('en-US')}`,
      `Avg Order Val: ${formatCurrency(metrics.aov)}`,
      '',
      `Generated: ${new Date().toISOString()}`,
    ].join('\n');

    downloadFile(report, 'ecommerce-intelligence-report.txt', 'text/plain;charset=utf-8;');
    showToast('Executive summary report downloaded');
  };

  return (
    <HashRouter>
      <div className="app-root">
        <header className="app-header">
          <div className="logo">
            <span className="logo-dot" aria-hidden="true" />
            <span>E-Commerce Intelligence</span>
            <span className="demo-badge">Demo – Synthetic Data</span>
          </div>

          <div className="header-actions">
            <button type="button" className="btn" onClick={handleToggleTheme} aria-label="Toggle theme">
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
              {theme === 'dark' ? 'Light' : 'Dark'}
            </button>
            <button type="button" className="btn btn-primary" onClick={handleExportReport}>
              <Download size={15} /> Export Report
            </button>
          </div>
        </header>

        <nav className="app-nav" aria-label="Primary navigation">
          {navItems.map(({ path, label, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/'}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              <Icon size={15} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <main className="app-main">
          <Routes>
            <Route path="/" element={<OverviewDashboard onNotify={showToast} />} />
            <Route path="/sales" element={<SalesAnalytics onNotify={showToast} />} />
            <Route path="/customers" element={<CustomerIntelligence onNotify={showToast} />} />
            <Route path="/products" element={<ProductAnalytics onNotify={showToast} />} />
            <Route path="/orders" element={<OrderManagement onNotify={showToast} />} />
            <Route path="/architecture" element={<DataWarehouseArchitecture onNotify={showToast} />} />
            <Route path="/pipeline" element={<PipelineMonitoring onNotify={showToast} />} />
            <Route path="/about" element={<AboutProject />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <footer className="app-footer">
          E-Commerce Intelligence Demo — Deterministic synthetic dataset (seed {DATA_SEED}) · Built with React, TypeScript, Vite &amp; Recharts
        </footer>

        {toastMsg && (
          <div className="toast" role="status" aria-live="polite">
            {toastMsg}
          </div>
        )}
      </div>
    </HashRouter>
  );
}