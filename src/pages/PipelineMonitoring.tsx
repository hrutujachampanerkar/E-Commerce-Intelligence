import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Play, RefreshCw } from 'lucide-react';
import { DATA_SEED, datasetValidation } from '../data/demo-data';

interface PipelineMonitoringProps {
  onNotify: (msg: string) => void;
}

type PipelineState = 'idle' | 'running' | 'success';

export default function PipelineMonitoring({ onNotify }: PipelineMonitoringProps) {
  const [status, setStatus] = useState<PipelineState>('idle');
  const [lastRun, setLastRun] = useState<string>(new Date().toLocaleTimeString());
  const [recordsProcessed, setRecordsProcessed] = useState(datasetValidation.totalRecords);
  const actualQualityPct = Number(
    (
      ((datasetValidation.totalRecords -
        datasetValidation.orphanReferences -
        datasetValidation.duplicates -
        datasetValidation.invalidValues) /
        datasetValidation.totalRecords) *
      100
    ).toFixed(1)
  );
  const [qualityScore, setQualityScore] = useState(actualQualityPct);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleRunPipeline = () => {
    if (status === 'running') return;
    setStatus('running');
    timerRef.current = window.setTimeout(() => {
      setRecordsProcessed(datasetValidation.totalRecords);
      setQualityScore(actualQualityPct);
      setLastRun(new Date().toLocaleTimeString());
      setStatus('success');
      onNotify(`Pipeline completed: ${datasetValidation.totalRecords.toLocaleString('en-US')} records validated`);
    }, 1400);
  };

  const handleValidate = () => {
    setLastRun(new Date().toLocaleTimeString());
    setQualityScore(actualQualityPct);
    setStatus('success');
    onNotify(`Validation passed: ${datasetValidation.referentialIntegrityPct}% referential integrity, ${datasetValidation.duplicates} duplicates`);
  };

  const handleRefresh = () => {
    setRecordsProcessed(datasetValidation.totalRecords);
    setQualityScore(actualQualityPct);
    setLastRun(new Date().toLocaleTimeString());
    setStatus('idle');
    onNotify(`Dataset refreshed (deterministic seed ${DATA_SEED})`);
  };

  const recordsWithoutDiscount = datasetValidation.nullDiscounts;
  const recordsWithDiscount = datasetValidation.totalRecords - recordsWithoutDiscount;

  return (
    <div className="page">
      <h1 className="page-title">Data Quality &amp; Pipeline Monitoring</h1>
      <p className="page-subtitle">
        Simulated front-end pipeline execution with real integrity checks against the in-memory dataset
      </p>

      <div className="card">
        <h3 className="card-title">Pipeline Controls</h3>
        <div className="control-row">
          <button
            type="button"
            className="btn btn-primary"
            disabled={status === 'running'}
            onClick={handleRunPipeline}
          >
            {status === 'running' ? <span className="spin" /> : <Play size={14} />}
            {status === 'running' ? 'Running Pipeline…' : 'Run Demo Pipeline'}
          </button>
          <button type="button" className="btn" disabled={status === 'running'} onClick={handleValidate}>
            <CheckCircle2 size={14} /> Validate Dataset
          </button>
          <button type="button" className="btn" disabled={status === 'running'} onClick={handleRefresh}>
            <RefreshCw size={14} /> Refresh Dataset
          </button>
        </div>
        <p className="card-caption" style={{ marginTop: 12 }}>
          Status:{' '}
          <strong className={status === 'success' ? 'text-up' : status === 'running' ? 'text-warning' : ''}>
            {status === 'running'
              ? 'Extracting → Loading → Transforming (simulated)…'
              : status === 'success'
              ? 'Pipeline completed successfully'
              : 'Idle'}
          </strong>{' '}
          · Last run: {lastRun}
        </p>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Records Processed</div>
          <div className="kpi-value">{recordsProcessed.toLocaleString('en-US')}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Orders With Discount</div>
          <div className="kpi-value text-up">{recordsWithDiscount.toLocaleString('en-US')}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Null Discount (Valid)</div>
          <div className="kpi-value text-warning">{recordsWithoutDiscount.toLocaleString('en-US')}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Data Quality Score</div>
          <div className="kpi-value text-up">{qualityScore}%</div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${qualityScore}%` }} />
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">Automated Dataset Validation Results</h3>
        <div className="segment-grid">
          <div className="segment-card" style={{ borderTop: '3px solid var(--success)' }}>
            <h4 className="text-up">✓ Referential Integrity</h4>
            <p>
              {datasetValidation.referentialIntegrityPct}% — every order references a valid customer and product ID ({datasetValidation.orphanReferences} orphans)
            </p>
          </div>
          <div className="segment-card" style={{ borderTop: '3px solid var(--success)' }}>
            <h4 className="text-up">✓ Duplicate Order Keys</h4>
            <p>{datasetValidation.duplicates} duplicate order IDs detected across {datasetValidation.totalRecords.toLocaleString('en-US')} rows</p>
          </div>
          <div className="segment-card" style={{ borderTop: '3px solid var(--warning)' }}>
            <h4 className="text-warning">⚠ Nullable Discounts</h4>
            <p>{datasetValidation.nullDiscountPct}% of orders have no promotional discount applied (expected)</p>
          </div>
          <div className="segment-card" style={{ borderTop: '3px solid var(--success)' }}>
            <h4 className="text-up">✓ Value Range Checks</h4>
            <p>{datasetValidation.invalidValues} invalid values — all revenues &gt; 0 and quantities between 1 and 5</p>
          </div>
        </div>
      </div>
    </div>
  );
}