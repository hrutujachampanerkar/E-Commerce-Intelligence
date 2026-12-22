import {
  aggregateOrders,
  categories,
  cities,
  customers,
  DATA_SEED,
  formatCurrency,
  orders,
  orderStatuses,
  paymentMethods,
  products,
} from '../data/demo-data';

const techStack = [
  'React 18',
  'TypeScript',
  'Vite',
  'React Router',
  'Recharts',
  'Lucide React',
  'CSS Custom Properties',
];

export default function AboutProject() {
  const summary = aggregateOrders(orders);

  return (
    <div className="page">
      <h1 className="page-title">About the Project</h1>
      <p className="page-subtitle">E-Commerce Intelligence — End-to-End Analytics Platform Demo</p>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Annual Revenue (Demo)</div>
          <div className="kpi-value">{formatCurrency(summary.revenue)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Orders Modeled</div>
          <div className="kpi-value">{summary.orders.toLocaleString('en-US')}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Unique Customers</div>
          <div className="kpi-value">{customers.length.toLocaleString('en-US')}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Avg Order Value</div>
          <div className="kpi-value">{formatCurrency(summary.aov)}</div>
        </div>
      </div>

      <div className="card about-content">
        <h3>Business Problem</h3>
        <p>
          Modern e-commerce businesses generate operational data across storefronts, payment processors,
          product catalogs, and customer systems. Without a unified analytics layer, teams struggle to
          consolidate revenue, understand repeat purchase behavior, or detect under-performing products.
        </p>

        <h3>Project Objectives</h3>
        <ul>
          <li>Consolidate transactional entities into a single deterministic source of truth</li>
          <li>Model a star schema with clear fact and dimension tables</li>
          <li>Provide interactive dashboards with cross-filtering, search, sorting, and CSV export</li>
          <li>Segment customers by spend to track retention, CLV, and purchase frequency</li>
        </ul>

        <h3>Dataset Details</h3>
        <p>
          All figures are programmatically generated using a deterministic Mulberry32 PRNG (seed{' '}
          <code>{DATA_SEED}</code>) so metrics remain consistent across reloads:
        </p>
        <ul>
          <li>{customers.length.toLocaleString('en-US')} synthetic customers across {cities.length} US cities and 4 regions</li>
          <li>{products.length} products across {categories.length} categories</li>
          <li>{orders.length.toLocaleString('en-US')} orders spanning 2024-01-01 to 2024-12-31</li>
          <li>{paymentMethods.length} payment methods and {orderStatuses.length} order statuses</li>
        </ul>

        <h3>Technology Stack</h3>
        <div className="tag-row">
          {techStack.map((tech) => (
            <span key={tech} className="tag">{tech}</span>
          ))}
        </div>

        <h3>Data Warehouse Reference Architecture</h3>
        <p>
          Data Sources → AWS S3 (raw Parquet) → Snowflake (warehouse) → dbt (transformations &amp; tests) →
          Star Schema (<code>fact_orders</code>, <code>fact_payments</code>, <code>fact_order_items</code>,{' '}
          <code>dim_customers</code>, <code>dim_products</code>, <code>dim_date</code>, <code>dim_geography</code>) →
          BI Reporting Layer.
        </p>

        <h3>Limitations</h3>
        <ul>
          <li>All data is synthetic — do not present these figures as real business performance</li>
          <li>Cloud integrations (AWS, Snowflake, dbt, Power BI) are simulated conceptually</li>
          <li>Pipeline execution runs purely in the browser for demonstration purposes</li>
        </ul>

        <h3>Future Improvements</h3>
        <ul>
          <li>Connect to live cloud warehouses (Snowflake + dbt Core / Cloud)</li>
          <li>Add demand forecasting and customer churn modeling</li>
          <li>Introduce authentication, row-level security, and API-backed pagination</li>
        </ul>

        <h3>What I Learned</h3>
        <p>
          Designing dimensional star schemas, keeping every visualization derived from a single source of
          truth, implementing reproducible seeded datasets, and building responsive analytics interfaces
          with React, TypeScript, Vite, and Recharts.
        </p>
      </div>
    </div>
  );
}