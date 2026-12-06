import { useState } from 'react';
import { BarChart3, Download, Sparkles, Table2 } from 'lucide-react';
import ChartRenderer from './ChartRenderer';
import { exportCSV } from '../utils/exportCsv';

export default function ResultCard({ result }) {
  const [activeTab, setActiveTab] = useState('chart');
  const { data, analysis, time_taken } = result;

  return (
    <div className="widget-card">
      <div className="widget-header">
        <div className="widget-title">
          <div className="widget-icon">
            <Sparkles size={18} />
          </div>
          <div className="widget-insight">{analysis?.insight || 'Query completed successfully'}</div>
        </div>
        <div className="widget-actions">
          <button className="action-btn" title="Export CSV" onClick={() => exportCSV(data)}>
            <Download size={16} />
          </button>
        </div>
      </div>

      {data && data.length > 0 && (
        <div className="widget-body">
          <div className="widget-tabs">
            <button
              className={`w-tab ${activeTab === 'chart' ? 'active' : ''}`}
              onClick={() => setActiveTab('chart')}
            >
              <BarChart3 size={16} /> Visualization
            </button>
            <button
              className={`w-tab ${activeTab === 'data' ? 'active' : ''}`}
              onClick={() => setActiveTab('data')}
            >
              <Table2 size={16} /> Data ({data.length})
            </button>
            <div
              style={{
                marginLeft: 'auto',
                fontSize: '0.75rem',
                color: 'var(--text-muted)',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              {time_taken}s execution time
            </div>
          </div>

          {activeTab === 'chart' && analysis?.chart_type !== 'None' && (
            <div style={{ height: 350, width: '100%' }}>
              <ChartRenderer result={result} />
            </div>
          )}

          {activeTab === 'chart' && analysis?.chart_type === 'None' && (
            <div
              style={{
                height: 250,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-muted)',
              }}
            >
              <BarChart3 size={40} opacity={0.2} />
              <p style={{ marginTop: 12 }}>No visualization recommended for this data shape.</p>
              <button
                className="w-tab"
                style={{
                  marginTop: 16,
                  border: '1px solid var(--border-subtle)',
                  padding: '8px 16px',
                  borderRadius: 8,
                }}
                onClick={() => setActiveTab('data')}
              >
                View Raw Data
              </button>
            </div>
          )}

          {activeTab === 'data' && (
            <div className="modern-table-wrapper" style={{ maxHeight: 350, overflow: 'auto' }}>
              <table className="modern-table">
                <thead>
                  <tr>
                    {Object.keys(data[0]).map((k) => (
                      <th key={k} style={{ position: 'sticky', top: 0, zIndex: 1 }}>
                        {k.replace(/_/g, ' ')}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.slice(0, 100).map((row, i) => (
                    <tr key={i}>
                      {Object.values(row).map((v, j) => (
                        <td key={j}>{v !== null ? v.toString() : 'NULL'}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
