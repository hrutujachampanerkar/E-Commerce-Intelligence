import { useState } from 'react';

interface DataWarehouseArchitectureProps {
  onNotify: (msg: string) => void;
}

const pipelineStages = [
  {
    name: 'Data Sources',
    subtitle: 'Shopify, Stripe, Web Analytics',
    color: '#ef4444',
    detail: 'Captures order events, payment callbacks, customer profiles, and clickstream telemetry into raw ingestion payloads.',
  },
  {
    name: 'AWS S3',
    subtitle: 'Raw Data Lake (Parquet)',
    color: '#f59e0b',
    detail: 'Stores immutable partitioned snapshots by ingestion date in columnar Parquet format for replayability and auditability.',
  },
  {
    name: 'Snowflake',
    subtitle: 'Cloud Data Warehouse',
    color: '#38bdf8',
    detail: 'Separates compute and storage across raw, staging, and analytics schemas to support concurrent BI queries.',
  },
  {
    name: 'dbt',
    subtitle: 'Transformation & Testing Layer',
    color: '#10b981',
    detail: 'Models SQL transformations with automated schema tests (not_null, unique, relationships) and lineage documentation.',
  },
  {
    name: 'Fact & Dimension Models',
    subtitle: 'Star Schema Marts',
    color: '#8b5cf6',
    detail: 'Exposes clean, pre-joined star schema tables optimized for aggregation across time, geography, customer, and product.',
  },
  {
    name: 'Power BI / Dashboards',
    subtitle: 'Business Intelligence Layer',
    color: '#ec4899',
    detail: 'Serves executive KPIs, cohort retention, margin tracking, and operational order views to stakeholders.',
  },
];

const factTables = [
  { name: 'fact_orders', desc: 'One row per order — revenue, shipping, discount, profit, status' },
  { name: 'fact_payments', desc: 'One row per payment transaction — method, amount, settlement status' },
  { name: 'fact_order_items', desc: 'One row per line item — unit price, quantity, product cost' },
];

const dimTables = [
  { name: 'dim_customers', desc: 'Customer ID, name, city, region, acquisition segment' },
  { name: 'dim_products', desc: 'Product SKU, name, category, unit cost, list price' },
  { name: 'dim_date', desc: 'Date key, year, quarter, month, week, day-of-week' },
  { name: 'dim_geography', desc: 'City to US region hierarchy for regional rollups' },
];

export default function DataWarehouseArchitecture({ onNotify }: DataWarehouseArchitectureProps) {
  const [selectedStage, setSelectedStage] = useState(pipelineStages[0]);

  return (
    <div className="page">
      <h1 className="page-title">Data Warehouse Architecture</h1>
      <p className="page-subtitle">
        Simulated reference architecture — no live cloud integrations are connected in this demo
      </p>

      <div className="card">
        <h3 className="card-title">End-to-End Analytics Pipeline (Click any stage)</h3>
        <div className="arch-flow">
          {pipelineStages.map((stage, idx) => (
            <div key={stage.name} style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <button
                type="button"
                className="arch-box"
                onClick={() => {
                  setSelectedStage(stage);
                  onNotify(`${stage.name}: ${stage.subtitle}`);
                }}
                style={{
                  background: `${stage.color}22`,
                  border: `2px solid ${selectedStage.name === stage.name ? stage.color : `${stage.color}88`}`,
                  color: 'var(--text)',
                }}
              >
                <div className="arch-box-title">
                  {idx + 1}. {stage.name}
                </div>
                <div className="arch-box-sub">{stage.subtitle}</div>
              </button>
              {idx < pipelineStages.length - 1 && <div className="arch-arrow">↓</div>}
            </div>
          ))}
        </div>

        <div className="arch-detail">
          <strong style={{ color: selectedStage.color }}>{selectedStage.name}:</strong>{' '}
          {selectedStage.detail}
        </div>
      </div>

      <div className="chart-grid">
        <div className="card">
          <h3 className="card-title">Fact Tables</h3>
          <div className="segment-grid">
            {factTables.map((tbl) => (
              <div key={tbl.name} className="segment-card" style={{ borderTop: '3px solid var(--accent)' }}>
                <h4>{tbl.name}</h4>
                <p>{tbl.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 className="card-title">Dimension Tables</h3>
          <div className="segment-grid">
            {dimTables.map((tbl) => (
              <div key={tbl.name} className="segment-card" style={{ borderTop: '3px solid var(--purple)' }}>
                <h4>{tbl.name}</h4>
                <p>{tbl.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">Star Schema Diagram</h3>
        <svg viewBox="0 0 640 310" style={{ width: '100%', maxHeight: 320, display: 'block' }} role="img" aria-label="Star schema diagram">
          <line x1="175" y1="68" x2="255" y2="132" stroke="var(--border)" strokeWidth="2" />
          <line x1="465" y1="68" x2="385" y2="132" stroke="var(--border)" strokeWidth="2" />
          <line x1="175" y1="242" x2="255" y2="178" stroke="var(--border)" strokeWidth="2" />
          <line x1="465" y1="242" x2="385" y2="178" stroke="var(--border)" strokeWidth="2" />

          <rect x="245" y="115" width="150" height="80" rx="12" fill="rgba(59,130,246,0.18)" stroke="var(--accent)" strokeWidth="2" />
          <text x="320" y="150" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--text)">fact_orders</text>
          <text x="320" y="170" textAnchor="middle" fontSize="11" fill="var(--text-muted)">PK: order_id · FK → dims</text>

          <rect x="35" y="38" width="140" height="54" rx="10" fill="rgba(139,92,246,0.15)" stroke="var(--purple)" strokeWidth="1.5" />
          <text x="105" y="64" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--text)">dim_customers</text>
          <text x="105" y="80" textAnchor="middle" fontSize="10" fill="var(--text-muted)">customer_id</text>

          <rect x="465" y="38" width="140" height="54" rx="10" fill="rgba(139,92,246,0.15)" stroke="var(--purple)" strokeWidth="1.5" />
          <text x="535" y="64" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--text)">dim_products</text>
          <text x="535" y="80" textAnchor="middle" fontSize="10" fill="var(--text-muted)">product_id</text>

          <rect x="35" y="218" width="140" height="54" rx="10" fill="rgba(139,92,246,0.15)" stroke="var(--purple)" strokeWidth="1.5" />
          <text x="105" y="244" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--text)">dim_date</text>
          <text x="105" y="260" textAnchor="middle" fontSize="10" fill="var(--text-muted)">date_key</text>

          <rect x="465" y="218" width="140" height="54" rx="10" fill="rgba(139,92,246,0.15)" stroke="var(--purple)" strokeWidth="1.5" />
          <text x="535" y="244" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--text)">dim_geography</text>
          <text x="535" y="260" textAnchor="middle" fontSize="10" fill="var(--text-muted)">city, region</text>
        </svg>
        <p className="card-caption">
          Important: This is a simulated architecture demonstration. No live AWS, Snowflake, dbt, or Power BI connections are used.
        </p>
      </div>
    </div>
  );
}