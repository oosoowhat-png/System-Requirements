import React, { useState, useEffect, useRef } from 'react';
import mermaid from 'mermaid';

// Initialize Mermaid Diagram Engine
mermaid.initialize({ startOnLoad: true, theme: 'neutral', securityLevel: 'loose' });
function MermaidVisualizer({ chartCode }) {
  const demoRef = useRef(null);

  // Robust function to scrub common AI Mermaid formatting slip-ups
  const getSanitizedChartCode = (rawCode) => {
    if (!rawCode) return 'graph TD\n  Start["No diagram code generated yet"]';

    let clean = rawCode
      .replace(/```mermaid/g, '') // Strip code fences
      .replace(/```/g, '')
      .trim();

    // Ensure the chart explicitly starts with standard top-down tracking syntax
    if (!clean.startsWith('graph') && !clean.startsWith('flowchart')) {
      clean = 'graph TD\n' + clean;
    }

    // Process line-by-line to fix problematic node label character breaks
    const lines = clean.split('\n');
    const sanitizedLines = lines.map(line => {
      let managedLine = line;

      // Fix unquoted text inside parentheses/brackets that causes Version 11 crashes
      // Example: transforms Node(Text Context) into Node(["Text Context"])
      if (managedLine.includes('(') && !managedLine.includes('("') && !managedLine.includes('(["')) {
        managedLine = managedLine.replace(/\(([^)]+)\)/g, '(["$1"])');
      }
      if (managedLine.includes('[') && !managedLine.includes('["') && !managedLine.includes('[`')) {
        managedLine = managedLine.replace(/\[([^\]]+)\]/g, '["$1"]');
      }

      return managedLine;
    });

    return sanitizedLines.join('\n');
  };

  const cleanChartCode = getSanitizedChartCode(chartCode);

  useEffect(() => {
    if (demoRef.current && cleanChartCode) {
      // Clear Mermaid's processing tag so it forces a re-render of the new text string
      demoRef.current.removeAttribute('data-processed');
      try {
        mermaid.contentLoaded();
      } catch (err) {
        console.error("Caught a local Mermaid rendering error:", err);
      }
    }
  }, [cleanChartCode]);

  return (
    <div 
      className="mermaid" 
      ref={demoRef} 
      style={{ background: '#f9fafb', padding: '1rem', borderRadius: '8px', overflowX: 'auto', textAlign: 'center' }}
    >
      {cleanChartCode}
    </div>
  );
}

export default function App() {
  const [inputPrompt, setInputPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState('flowchart');

  const handleGenerate = async () => {
    if (!inputPrompt.trim()) return;
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8000/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: inputPrompt }),
      });
      const result = await response.json();
      setData(result);
    } catch (error) {
      console.error("Error connecting to operational engine system:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6', fontFamily: 'sans-serif', margin: 0, padding: 0 }}>
      <header style={{ backgroundColor: '#1e1b4b', color: 'white', padding: '1rem 2rem' }}>
        <h1 style={{ fontSize: '1.25rem', fontWeight: 'bold', margin: 0 }}>⚡ SpecForge: Enterprise Lifecycle Engine</h1>
      </header>

      <main style={{ maxWidth: '1200px', margin: '2rem auto', padding: '0 1rem' }}>
        {/* User Input Module Workspace */}
        <div style={{ backgroundColor: 'white', borderRadius: '8px', padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: '600', marginTop: 0, marginBottom: '0.5rem' }}>Enter system layout guidelines:</h2>
          <textarea
            style={{ width: '100%', height: '100px', padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '6px', boxSizing: 'border-box', marginBottom: '1rem', resize: 'vertical' }}
            placeholder="Describe your architectural target parameters here..."
            value={inputPrompt}
            onChange={(e) => setInputPrompt(e.target.value)}
          />
          <button onClick={handleGenerate} disabled={loading} style={{ backgroundColor: '#4f46e5', color: 'white', padding: '0.75rem 1.5rem', borderRadius: '6px', border: 'none', cursor: 'pointer', fontWeight: '600' }}>
            {loading ? 'Compiling Full System Analysis Model...' : 'Generate Enterprise Architecture Spec'}
          </button>
        </div>

        {/* Dynamic Multi-Tab Interactive View Screen */}
        {data && (
          <div style={{ backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
            <div style={{ borderBottom: '1px solid #e5e7eb', padding: '1rem 1.5rem', backgroundColor: '#f9fafb' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#111827', margin: 0 }}>{data.project_title}</h2>
            </div>

            <div style={{ display: 'flex', borderBottom: '1px solid #e5e7eb', backgroundColor: '#f3f4f6', flexWrap: 'wrap' }}>
              {['flowchart', 'costing', 'load', 'source_code'].map((tab) => (
                <button key={tab} onClick={() => setActiveTab(tab)} style={{ padding: '1rem 1.5rem', border: 'none', background: 'none', cursor: 'pointer', fontWeight: '600', color: activeTab === tab ? '#4f46e5' : '#4b5563', borderBottom: activeTab === tab ? '2px solid #4f46e5' : '2px solid transparent', textTransform: 'uppercase', fontSize: '0.85rem' }}>
                  {tab.replace('_', ' ')} Analysis
                </button>
              ))}
            </div>

            <div style={{ padding: '2rem' }}>
              {activeTab === 'flowchart' && (
                <div>
                  <h3 style={{ marginTop: 0 }}>System Workflow Path Graph Diagram</h3>
                  <MermaidVisualizer chartCode={data.flowchart_mermaid_code} />
                </div>
              )}

              {activeTab === 'costing' && (
                <div>
                  <h3 style={{ marginTop: 0 }}>Projected Monthly Cloud Cost Breakdowns</h3>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ borderBottom: '2px solid #e5e7eb', color: '#4b5563' }}>
                        <th style={{ padding: '0.5rem' }}>Infrastructure Cluster Element</th>
                        <th style={{ padding: '0.5rem' }}>Estimate Cost</th>
                        <th style={{ padding: '0.5rem' }}>Allocation Strategy Context</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.cost_estimation.map((item, idx) => (
                        <tr key={idx} style={{ borderBottom: '1px solid #e5e7eb' }}>
                          <td style={{ padding: '0.75rem', fontWeight: 'bold' }}>{item.category}</td>
                          <td style={{ padding: '0.75rem', color: '#10b981', fontWeight: 'bold' }}>${item.estimated_monthly_cost_usd}/mo</td>
                          <td style={{ padding: '0.75rem', fontSize: '0.9rem', color: '#4b5563' }}>{item.justification}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === 'load' && (
                <div>
                  <h3 style={{ marginTop: 0 }}>Traffic Request Capacity & Scalability Limits</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                    {data.load_analysis.map((metric, idx) => (
                      <div key={idx} style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '1rem', backgroundColor: '#f9fafb' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', padding: '0.25rem 0.5rem', backgroundColor: '#e0e7ff', color: '#4338ca', borderRadius: '4px' }}>{metric.tier}</span>
                        <h4 style={{ margin: '0.5rem 0', color: '#1f2937' }}>{metric.expected_requests_per_second} RPS (Requests / Sec)</h4>
                        <p style={{ fontSize: '0.875rem', color: '#4b5563', margin: 0 }}><strong>Provision Target:</strong> {metric.recommended_infrastructure}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'source_code' && (
                <div>
                  <h3 style={{ marginTop: 0 }}>Structural Boilerplate Code Templates</h3>
                  {data.suggested_source_code.map((comp, idx) => (
                    <div key={idx} style={{ marginBottom: '2rem' }}>
                      <h4 style={{ margin: '0.5rem 0', color: '#4f46e5' }}>{comp.layer} — ({comp.technology_suggested})</h4>
                      <pre style={{ backgroundColor: '#1f2937', color: '#f9fafb', padding: '1rem', borderRadius: '6px', overflowX: 'auto', fontFamily: 'monospace', fontSize: '0.85rem' }}>
                        <code>{comp.sample_source_code_template}</code>
                      </pre>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}