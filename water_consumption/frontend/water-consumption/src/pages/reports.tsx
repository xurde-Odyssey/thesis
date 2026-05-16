import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  ClipboardList,
  Download,
  Droplets,
  FileBarChart,
  FileJson,
  FileSpreadsheet,
  Gauge,
  MapPinned,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { analytics } from '../services/api';

type ConsumptionRow = {
  year: number;
  ward: number;
  month: number;
  demand: number;
  population: number;
  holidays: number;
  no_of_taps: number;
  type: 'Historical' | 'Forecast';
  predicted_demand?: number;
};

type YearlyRow = {
  year: number;
  demand: number;
  population: number;
  no_of_taps: number;
};

type ComparisonRow = {
  year: number;
  month: number;
  demand: number;
  predicted_demand: number;
};

type PriorityZoneRow = {
  rank?: number;
  ward: number;
  historical_demand: number;
  forecasted_demand: number;
  priority: 'High Priority' | 'Medium Priority' | 'Low Priority';
};

type ModelComparisonRow = {
  model: string;
  mae: number | null;
  rmse: number | null;
  r2: number | null;
  selected?: boolean;
};

type AnalyticsResponse = {
  kpis?: Record<string, any>;
  consumption?: ConsumptionRow[];
  yearly_data?: YearlyRow[];
  comparision_data?: ComparisonRow[];
  priority_zones?: PriorityZoneRow[];
  model_comparison?: ModelComparisonRow[];
  meta?: Record<string, any>;
};

const pageCardStyle: React.CSSProperties = {
  background: '#fff',
  border: '1px solid #e8e1d7',
  borderRadius: 18,
  boxShadow: '0 8px 28px rgba(46, 36, 24, 0.06)',
};

const sectionLabelStyle: React.CSSProperties = {
  fontSize: '0.78rem',
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: '#7a756f',
  marginBottom: 14,
};

const badgeStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  borderRadius: 999,
  padding: '8px 12px',
  background: '#f4efe7',
  border: '1px solid #e7dfd2',
  color: '#544c43',
  fontSize: 12,
  fontWeight: 700,
};

const formatK = (value: number) => `${(value / 1000).toFixed(value >= 100000 ? 0 : 1)} K`;
const formatM3 = (value: number) => `${Math.round(value).toLocaleString()} m³`;
const toNumeric = (value: unknown) => Number(value ?? 0);
const safeValue = (value: unknown) => value === null || value === undefined ? '' : String(value);
const csvEscape = (value: unknown) => {
  const text = safeValue(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};
const toCsv = (rows: Record<string, unknown>[]) => {
  if (!rows.length) return '';
  const headers = Array.from(rows.reduce((set, row) => {
    Object.keys(row).forEach((key) => set.add(key));
    return set;
  }, new Set<string>()));
  const lines = [
    headers.join(','),
    ...rows.map((row) => headers.map((header) => csvEscape(row[header])).join(',')),
  ];
  return lines.join('\n');
};
const downloadFile = (filename: string, content: string, mimeType: string) => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
};
const exportChartSvg = (container: HTMLDivElement | null, filename: string) => {
  const svg = container?.querySelector('svg');
  if (!svg) return;

  const clone = svg.cloneNode(true) as SVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
  const serializer = new XMLSerializer();
  const source = `<?xml version="1.0" standalone="no"?>\n${serializer.serializeToString(clone)}`;
  downloadFile(filename, source, 'image/svg+xml;charset=utf-8;');
};

export const Reports = () => {
  const [consumption, setConsumption] = useState<ConsumptionRow[]>([]);
  const [yearlydata, setYearlydata] = useState<YearlyRow[]>([]);
  const [comparisonData, setComparisonData] = useState<ComparisonRow[]>([]);
  const [priorityZones, setPriorityZones] = useState<PriorityZoneRow[]>([]);
  const [modelComparison, setModelComparison] = useState<ModelComparisonRow[]>([]);
  const [kpis, setKpis] = useState<Record<string, any>>({});
  const [meta, setMeta] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const historicalForecastChartRef = useRef<HTMLDivElement>(null);
  const actualPredictedChartRef = useRef<HTMLDivElement>(null);
  const yearlyRelationshipChartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchReportData();
  }, []);

  const fetchReportData = async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const response: AnalyticsResponse = await analytics();
      if (response?.consumption) {
        setConsumption(response.consumption);
        setYearlydata(response.yearly_data || []);
        setComparisonData(response.comparision_data || []);
        setPriorityZones(response.priority_zones || []);
        setModelComparison(response.model_comparison || []);
        setKpis(response.kpis || {});
        setMeta(response.meta || {});
      } else {
        setErrorMessage('Reports could not be generated because analytics data is unavailable.');
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not load report data.');
    } finally {
      setLoading(false);
    }
  };

  const historicalRows = useMemo(
    () => consumption.filter((row) => row.type === 'Historical'),
    [consumption]
  );

  const forecastRows = useMemo(
    () => consumption.filter((row) => row.type === 'Forecast'),
    [consumption]
  );

  const highestPriorityWard = priorityZones.find((row) => row.priority === 'High Priority') || null;
  const selectedDemandModel = modelComparison.find((row) => row.selected) || null;
  const chartData = useMemo(() => {
    const grouped = new Map<string, {
      year: number;
      month: number;
      displayDate: string;
      historicalDemand: number | null;
      forecastDemand: number | null;
    }>();

    consumption.forEach((row) => {
      const key = `${row.year}-${row.month}`;
      if (!grouped.has(key)) {
        grouped.set(key, {
          year: row.year,
          month: row.month,
          displayDate: `${row.year}/${row.month}`,
          historicalDemand: null,
          forecastDemand: null,
        });
      }
      const item = grouped.get(key)!;
      if (row.type === 'Historical') {
        item.historicalDemand = Number(item.historicalDemand ?? 0) + Number(row.demand || 0);
      } else {
        item.forecastDemand = Number(item.forecastDemand ?? 0) + Number(row.demand || 0);
      }
    });

    return Array.from(grouped.values()).sort((a, b) => a.year - b.year || a.month - b.month);
  }, [consumption]);
  const comparisonChartData = useMemo(() => {
    const grouped = new Map<string, {
      year: number;
      month: number;
      displayDate: string;
      actual: number;
      predicted: number;
    }>();

    historicalRows.forEach((row) => {
      const key = `${row.year}-${row.month}`;
      if (!grouped.has(key)) {
        grouped.set(key, {
          year: row.year,
          month: row.month,
          displayDate: `${row.year}/${row.month}`,
          actual: 0,
          predicted: 0,
        });
      }
      const item = grouped.get(key)!;
      item.actual += Number(row.demand || 0);
      item.predicted += Number(row.predicted_demand || 0);
    });

    return Array.from(grouped.values()).sort((a, b) => a.year - b.year || a.month - b.month);
  }, [historicalRows]);
  const wardForecastExportRows = useMemo(
    () => consumption.map((row) => ({
      ward: row.ward,
      year: row.year,
      month: row.month,
      period: `${row.year}/${row.month}`,
      type: row.type,
      demand: row.demand,
      population: row.population,
      no_of_taps: row.no_of_taps,
      holidays: row.holidays,
    })),
    [consumption]
  );
  const historicalValidationExportRows = useMemo(
    () => historicalRows.map((row) => ({
      ward: row.ward,
      year: row.year,
      month: row.month,
      period: `${row.year}/${row.month}`,
      actual_demand: row.demand,
      predicted_demand: row.predicted_demand ?? '',
      population: row.population,
      no_of_taps: row.no_of_taps,
      holidays: row.holidays,
    })),
    [historicalRows]
  );
  const yearlyWardExportRows = useMemo(() => {
    const grouped = new Map<string, ConsumptionRow[]>();
    consumption.forEach((row) => {
      const key = `${row.ward}-${row.year}`;
      if (!grouped.has(key)) grouped.set(key, []);
      grouped.get(key)!.push(row);
    });
    return Array.from(grouped.entries())
      .filter(([, rows]) => new Set(rows.map((row) => row.month)).size === 12)
      .map(([key, rows]) => {
        const [ward, year] = key.split('-').map(Number);
        const yearEndRow = [...rows].sort((a, b) => a.month - b.month).slice(-1)[0];
        return {
          ward,
          year,
          annual_demand: rows.reduce((sum, row) => sum + Number(row.demand || 0), 0),
          year_end_population: Number(yearEndRow.population || 0),
          year_end_no_of_taps: Number(yearEndRow.no_of_taps || 0),
          data_type_mix: Array.from(new Set(rows.map((row) => row.type))).join(' + '),
        };
      })
      .sort((a, b) => a.ward - b.ward || a.year - b.year);
  }, [consumption]);
  const exportAnalyticsPackage = () => {
    downloadFile(
      'analytics-dashboard-export.json',
      JSON.stringify(
        {
          exported_at: new Date().toISOString(),
          meta,
          kpis,
          yearly_data: yearlydata,
          comparison_data: comparisonData,
          priority_zones: priorityZones,
          model_comparison: modelComparison,
          consumption,
        },
        null,
        2
      ),
      'application/json'
    );
  };
  const exportCsvFile = (filename: string, rows: Record<string, unknown>[]) => {
    downloadFile(filename, toCsv(rows), 'text/csv;charset=utf-8;');
  };

  const reportCatalog = [
    {
      icon: <Droplets size={18} />,
      title: 'Historical Water Consumption Report',
      category: 'Baseline Analysis',
      accent: '#2a5c8a',
      status: 'Ready from Analytics',
      summary: 'Summarizes ward-wise and annual historical demand patterns from observed municipal records.',
      output: historicalRows.length ? `${formatK(historicalRows.reduce((sum, row) => sum + row.demand, 0))} total historical demand` : 'Available after analytics data loads',
      useCase: 'Best for explaining the existing consumption pattern before forecasting starts.',
    },
    {
      icon: <TrendingUp size={18} />,
      title: 'Five-Year Forecast Demand Report',
      category: 'Forecasting',
      accent: '#b85a18',
      status: 'Ready from Analytics',
      summary: 'Shows projected ward-wise and municipal demand for 2083–2087 BS using the deployed ML pipeline.',
      output: forecastRows.length ? `${formatK(forecastRows.reduce((sum, row) => sum + row.demand, 0))} projected demand` : 'Available after analytics data loads',
      useCase: 'Best for showing future pressure on the municipal water system.',
    },
    {
      icon: <Gauge size={18} />,
      title: 'Actual vs Predicted Validation Report',
      category: 'Model Validation',
      accent: '#6b4ea2',
      status: kpis.mae ? 'Ready after Training' : 'Needs Training',
      summary: 'Helps explain how closely the demand model follows historical patterns and supports viva discussion on reliability.',
      output: kpis.mae ? `MAE ${kpis.mae}, RMSE ${kpis.rmse}, R² ${kpis.model_accuracy}` : 'Available after training and analytics load',
      useCase: 'Best for defending model trustworthiness during examiner questions.',
    },
    {
      icon: <MapPinned size={18} />,
      title: 'Ward Priority Zone Report',
      category: 'Decision Support',
      accent: '#9e2d2d',
      status: highestPriorityWard ? 'Ready from Analytics' : 'Forecast Required',
      summary: 'Ranks wards by total forecasted demand and classifies them into high, medium, and low planning priority.',
      output: highestPriorityWard ? `Highest priority starts with Ward ${highestPriorityWard.ward}` : 'Available after forecast generation',
      useCase: 'Best for discussing where municipal intervention should happen first.',
    },
    {
      icon: <Users size={18} />,
      title: 'Population, Taps, and Demand Relationship Report',
      category: 'System Relationship',
      accent: '#1f6b4f',
      status: consumption.length ? 'Ready from Analytics' : 'Needs Analytics Data',
      summary: 'Supports explanation of how demographic growth and infrastructure expansion relate to future water demand.',
      output: consumption.length ? 'Derived from yearly demand, population, and tap connection trends' : 'Available after analytics data loads',
      useCase: 'Best for explaining why demand growth is linked to both people and connections.',
    },
    {
      icon: <BarChart3 size={18} />,
      title: 'Model Comparison Report',
      category: 'Methodology',
      accent: '#5d6f7d',
      status: selectedDemandModel ? 'Ready after Training' : 'Needs Training',
      summary: 'Compares Linear Regression, Random Forest, and XGBoost for the demand forecasting task.',
      output: selectedDemandModel ? `${selectedDemandModel.model} is marked as deployed` : 'Available after retraining with /train-model',
      useCase: 'Best for justifying why XGBoost was chosen as the deployed demand model.',
    },
  ];
  const exportCatalog = [
    {
      title: 'Full Analytics Package',
      description: 'Exports KPIs, meta information, yearly summaries, comparison data, priority zones, model comparison, and all consumption rows in one JSON file.',
      actionLabel: 'Export JSON',
      icon: <FileJson size={18} />,
      accent: '#2a5c8a',
      onClick: exportAnalyticsPackage,
    },
    {
      title: 'Ward-wise Historical vs Forecasted Demand',
      description: 'Exports all dashboard consumption rows with ward, period, demand, population, taps, holidays, and type so historical and forecasted demand are separated.',
      actionLabel: 'Export CSV',
      icon: <Droplets size={18} />,
      accent: '#b85a18',
      onClick: () => exportCsvFile('ward-wise-historical-vs-forecasted-demand.csv', wardForecastExportRows),
    },
    {
      title: 'Ward-wise Actual vs Predicted Demand',
      description: 'Exports historical rows only, including actual demand and fitted predicted demand for validation and defense discussion.',
      actionLabel: 'Export CSV',
      icon: <Gauge size={18} />,
      accent: '#6b4ea2',
      onClick: () => exportCsvFile('ward-wise-actual-vs-predicted-demand.csv', historicalValidationExportRows),
    },
    {
      title: 'Yearly Demand, Population, and Tap Connections',
      description: 'Exports municipal yearly chart data plus a ward-year summary using annual demand totals with year-end population and tap values.',
      actionLabel: 'Export CSVs',
      icon: <TrendingUp size={18} />,
      accent: '#1f6b4f',
      onClick: () => {
        exportCsvFile('yearly-demand-population-taps.csv', yearlydata as unknown as Record<string, unknown>[]);
        exportCsvFile('ward-year-demand-population-taps.csv', yearlyWardExportRows);
      },
    },
    {
      title: 'Priority Zones and Model Comparison',
      description: 'Exports ward priority classifications and the demand-model comparison used on the analytics dashboard.',
      actionLabel: 'Export CSVs',
      icon: <FileSpreadsheet size={18} />,
      accent: '#5d6f7d',
      onClick: () => {
        exportCsvFile('priority-zones.csv', priorityZones as unknown as Record<string, unknown>[]);
        exportCsvFile('model-comparison.csv', modelComparison as unknown as Record<string, unknown>[]);
      },
    },
  ];

  return (
    <div style={{ background: '#f7f4ef', minHeight: '100vh' }}>
      <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
        <section style={{ ...pageCardStyle, padding: '28px 30px', marginBottom: 22 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap' }}>
            <div style={{ maxWidth: 780 }}>
              <div style={sectionLabelStyle}>Report Center</div>
              <h1 style={{ margin: 0, fontSize: '2.1rem', lineHeight: 1.15, color: '#1d1a17' }}>
                Thesis Report Catalog
              </h1>
              <p style={{ marginTop: 12, marginBottom: 0, color: '#655f58', fontSize: '1.02rem' }}>
                This page summarizes the main reports that can be generated from the current water demand
                forecasting system. It is designed to help explain what the system produces for analysis,
                forecasting, validation, and municipal planning support.
              </p>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignContent: 'flex-start', gap: 10 }}>
              <span style={badgeStyle}><FileBarChart size={14} /> Thesis Reporting</span>
              <span style={badgeStyle}><ClipboardList size={14} /> Viva Support</span>
              <span style={badgeStyle}><FileSpreadsheet size={14} /> Planning Outputs</span>
            </div>
          </div>
        </section>

        {loading && (
          <section style={{ ...pageCardStyle, padding: '30px', marginBottom: 22 }}>
            <div style={sectionLabelStyle}>Loading</div>
            <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#201d18', marginBottom: 8 }}>
              Preparing report summaries...
            </div>
            <div style={{ color: '#6d675f' }}>
              Loading analytics data so the report catalog can show live report-ready values.
            </div>
          </section>
        )}

        {!loading && errorMessage && (
          <section style={{ ...pageCardStyle, padding: '30px', marginBottom: 22, borderColor: '#efcfcb', background: '#fff9f8' }}>
            <div style={sectionLabelStyle}>Reports Error</div>
            <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#a63b34', marginBottom: 8 }}>
              Reports could not be prepared.
            </div>
            <div style={{ color: '#6d675f', marginBottom: 14 }}>{errorMessage}</div>
            <button
              onClick={fetchReportData}
              style={{
                border: '1px solid #d6cec1',
                background: '#fff',
                borderRadius: 10,
                padding: '10px 14px',
                cursor: 'pointer',
                fontWeight: 700,
              }}
            >
              Retry
            </button>
          </section>
        )}

        {!loading && !errorMessage && (
          <>
            <section style={{ marginBottom: 22 }}>
              <div style={{ ...sectionLabelStyle, marginBottom: 12 }}>Available Reports</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
                {reportCatalog.map((report) => (
                  <div
                    key={report.title}
                    style={{
                      ...pageCardStyle,
                      padding: 0,
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        height: 6,
                        background: `linear-gradient(90deg, ${report.accent}, ${report.accent}aa)`,
                      }}
                    />
                    <div style={{ padding: '20px 20px 18px' }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 14 }}>
                        <div
                          style={{
                            width: 44,
                            height: 44,
                            borderRadius: 14,
                            background: `${report.accent}12`,
                            border: `1px solid ${report.accent}22`,
                            display: 'grid',
                            placeItems: 'center',
                            color: report.accent,
                            flexShrink: 0,
                          }}
                        >
                          {report.icon}
                        </div>
                        <span
                          style={{
                            display: 'inline-flex',
                            padding: '6px 10px',
                            borderRadius: 999,
                            background: '#f7f3ec',
                            border: '1px solid #ebe2d6',
                            color: '#6a6258',
                            fontSize: 11,
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: '0.04em',
                          }}
                        >
                          {report.status}
                        </span>
                      </div>

                      <div style={{ marginBottom: 8 }}>
                        <span
                          style={{
                            display: 'inline-flex',
                            padding: '4px 8px',
                            borderRadius: 999,
                            background: '#f3eee6',
                            color: report.accent,
                            fontSize: 11,
                            fontWeight: 700,
                            letterSpacing: '0.03em',
                          }}
                        >
                          {report.category}
                        </span>
                      </div>

                      <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#201d18', lineHeight: 1.35, marginBottom: 8 }}>
                        {report.title}
                      </div>
                      <div style={{ color: '#6d675f', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: 16 }}>
                        {report.summary}
                      </div>

                      <div
                        style={{
                          background: '#faf7f2',
                          border: '1px solid #eee4d8',
                          borderRadius: 14,
                          padding: '12px 12px 11px',
                          marginBottom: 14,
                        }}
                      >
                        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', color: '#7a756f', marginBottom: 5 }}>
                          Current Output
                        </div>
                        <div style={{ color: report.accent, fontWeight: 700, fontSize: '0.94rem', lineHeight: 1.5 }}>
                          {report.output}
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 10,
                          paddingTop: 14,
                          borderTop: '1px solid #eee5d9',
                        }}
                      >
                        <div
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: 999,
                            background: report.accent,
                            marginTop: 6,
                            flexShrink: 0,
                          }}
                        />
                        <div style={{ color: '#5f5952', fontSize: '0.9rem', lineHeight: 1.55 }}>
                          <strong style={{ color: '#201d18' }}>Best use:</strong> {report.useCase}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section style={{ marginBottom: 22 }}>
              <div style={{ ...sectionLabelStyle, marginBottom: 12 }}>File Exports</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
                {exportCatalog.map((item) => (
                  <div
                    key={item.title}
                    style={{ ...pageCardStyle, padding: '20px 20px 18px', display: 'grid', gap: 14 }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                      <div
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: 14,
                          background: `${item.accent}12`,
                          border: `1px solid ${item.accent}22`,
                          display: 'grid',
                          placeItems: 'center',
                          color: item.accent,
                          flexShrink: 0,
                        }}
                      >
                        {item.icon}
                      </div>
                      <span style={{ ...badgeStyle, color: item.accent }}>{item.actionLabel}</span>
                    </div>
                    <div>
                      <div style={{ fontSize: '1.02rem', fontWeight: 700, color: '#201d18', marginBottom: 8 }}>
                        {item.title}
                      </div>
                      <div style={{ color: '#6d675f', fontSize: '0.95rem', lineHeight: 1.6 }}>
                        {item.description}
                      </div>
                    </div>
                    <button
                      onClick={item.onClick}
                      style={{
                        border: `1px solid ${item.accent}33`,
                        background: `${item.accent}12`,
                        color: item.accent,
                        borderRadius: 12,
                        padding: '11px 14px',
                        cursor: 'pointer',
                        fontWeight: 800,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                      }}
                    >
                      <Download size={16} />
                      {item.actionLabel}
                    </button>
                  </div>
                ))}
              </div>
            </section>

            <section style={{ marginBottom: 22 }}>
              <div style={{ ...sectionLabelStyle, marginBottom: 12 }}>Graphical Exports</div>
              <div style={{ display: 'grid', gap: 18 }}>
                <div style={{ ...pageCardStyle, padding: '22px 24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: 14 }}>
                    <div>
                      <div style={{ fontSize: '1.02rem', fontWeight: 700, color: '#201d18', marginBottom: 6 }}>
                        Historical vs Forecasted Demand
                      </div>
                      <div style={{ color: '#6d675f', fontSize: '0.95rem', lineHeight: 1.6 }}>
                        Exports the same separated historical and forecast demand view shown on the analytics dashboard.
                      </div>
                    </div>
                    <button
                      onClick={() => exportChartSvg(historicalForecastChartRef.current, 'historical-vs-forecasted-demand.svg')}
                      style={{ border: '1px solid #d98a5e55', background: '#fff5ee', color: '#b85a18', borderRadius: 12, padding: '11px 14px', cursor: 'pointer', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 8 }}
                    >
                      <Download size={16} />
                      Export SVG
                    </button>
                  </div>
                  <div ref={historicalForecastChartRef}>
                    <ResponsiveContainer width="100%" height={300}>
                      <AreaChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ebe3d8" />
                        <XAxis dataKey="displayDate" minTickGap={30} interval="preserveStartEnd" tick={{ fontSize: 12, fill: '#6d675f' }} />
                        <YAxis tick={{ fontSize: 12, fill: '#6d675f' }} tickFormatter={(value) => formatK(Number(value))} />
                        <Tooltip formatter={(value: any) => [formatM3(toNumeric(value)), 'Demand']} />
                        <Legend />
                        <Area type="monotone" dataKey="historicalDemand" stroke="#2f6da1" fill="#2f6da1" fillOpacity={0.12} name="Historical Demand" strokeWidth={2} />
                        <Area type="monotone" dataKey="forecastDemand" stroke="#d6632e" fill="#d6632e" fillOpacity={0.12} name="Forecasted Demand" strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div style={{ ...pageCardStyle, padding: '22px 24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: 14 }}>
                    <div>
                      <div style={{ fontSize: '1.02rem', fontWeight: 700, color: '#201d18', marginBottom: 6 }}>
                        Actual vs Predicted Demand
                      </div>
                      <div style={{ color: '#6d675f', fontSize: '0.95rem', lineHeight: 1.6 }}>
                        Exports the validation chart that compares historical actual demand with fitted predicted demand.
                      </div>
                    </div>
                    <button
                      onClick={() => exportChartSvg(actualPredictedChartRef.current, 'actual-vs-predicted-demand.svg')}
                      style={{ border: '1px solid #7c629d55', background: '#f7f0ff', color: '#6b4ea2', borderRadius: 12, padding: '11px 14px', cursor: 'pointer', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 8 }}
                    >
                      <Download size={16} />
                      Export SVG
                    </button>
                  </div>
                  <div ref={actualPredictedChartRef}>
                    <ResponsiveContainer width="100%" height={300}>
                      <AreaChart data={comparisonChartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ebe3d8" />
                        <XAxis dataKey="displayDate" minTickGap={30} interval="preserveStartEnd" tick={{ fontSize: 12, fill: '#6d675f' }} />
                        <YAxis tick={{ fontSize: 12, fill: '#6d675f' }} tickFormatter={(value) => formatK(Number(value))} />
                        <Tooltip formatter={(value: any) => [formatM3(toNumeric(value)), 'Demand']} />
                        <Legend />
                        <Line type="monotone" dataKey="actual" stroke="#178343" strokeWidth={2} name="Actual Demand" dot={{ r: 2, fill: '#178343' }} activeDot={{ r: 4 }} />
                        <Line type="monotone" dataKey="predicted" stroke="#7b2f35" strokeWidth={2} name="Predicted Demand" dot={{ r: 2, fill: '#7b2f35' }} activeDot={{ r: 4 }} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div style={{ ...pageCardStyle, padding: '22px 24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: 14 }}>
                    <div>
                      <div style={{ fontSize: '1.02rem', fontWeight: 700, color: '#201d18', marginBottom: 6 }}>
                        Yearly Demand, Population, and Tap Connections
                      </div>
                      <div style={{ color: '#6d675f', fontSize: '0.95rem', lineHeight: 1.6 }}>
                        Exports the yearly relationship graph that combines annual demand totals with year-end population and tap values.
                      </div>
                    </div>
                    <button
                      onClick={() => exportChartSvg(yearlyRelationshipChartRef.current, 'yearly-demand-population-taps.svg')}
                      style={{ border: '1px solid #2b7a5655', background: '#eefaf4', color: '#1f6b4f', borderRadius: 12, padding: '11px 14px', cursor: 'pointer', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 8 }}
                    >
                      <Download size={16} />
                      Export SVG
                    </button>
                  </div>
                  <div ref={yearlyRelationshipChartRef}>
                    <ResponsiveContainer width="100%" height={320}>
                      <ComposedChart data={yearlydata}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ebe3d8" />
                        <XAxis dataKey="year" minTickGap={24} interval="preserveStartEnd" tick={{ fontSize: 12, fill: '#6d675f' }} />
                        <YAxis yAxisId="left" orientation="left" stroke="#2f6da1" tick={{ fontSize: 12, fill: '#6d675f' }} tickFormatter={(value) => formatK(Number(value))} />
                        <YAxis yAxisId="right" orientation="right" stroke="#5c3c84" tick={{ fontSize: 12, fill: '#6d675f' }} />
                        <Tooltip formatter={(value: any, name: any) => [name === 'Population' ? toNumeric(value).toLocaleString() : formatM3(toNumeric(value)), String(name)]} />
                        <Legend verticalAlign="bottom" align="right" height={36} />
                        <Bar yAxisId="left" dataKey="demand" stroke="#d45f1e" fill="#d45f1e" fillOpacity={0.82} name="Demand" />
                        <Line yAxisId="right" type="monotone" dataKey="population" name="Population" stroke="#178343" strokeWidth={3} dot={{ r: 4, fill: '#178343' }} activeDot={{ r: 6 }} />
                        <Line yAxisId="left" type="monotone" dataKey="no_of_taps" name="No of Taps" stroke="#051287" strokeWidth={3} dot={{ r: 4, fill: '#051287' }} activeDot={{ r: 6 }} />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </section>

            <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, marginBottom: 22 }}>
              <div style={{ ...pageCardStyle, padding: '22px' }}>
                <div style={sectionLabelStyle}>Executive Summary</div>
                <div style={{ fontSize: '1.02rem', fontWeight: 700, color: '#201d18', marginBottom: 8 }}>
                  Core thesis-ready reports
                </div>
                <ul style={{ margin: 0, paddingLeft: 18, color: '#655f58', lineHeight: 1.75 }}>
                  <li>Historical Demand Trend Report</li>
                  <li>Five-Year Forecast Demand Report</li>
                  <li>Actual vs Predicted Validation Report</li>
                  <li>Ward Priority Zone Report</li>
                  <li>Population-Tap-Demand Relationship Report</li>
                  <li>Model Comparison Report</li>
                </ul>
              </div>

              <div style={{ ...pageCardStyle, padding: '22px' }}>
                <div style={sectionLabelStyle}>Live Project Snapshot</div>
                <div style={{ display: 'grid', gap: 10 }}>
                  <SnapshotRow label="Total Historical Demand" value={historicalRows.length ? formatM3(historicalRows.reduce((sum, row) => sum + row.demand, 0)) : 'Unavailable'} />
                  <SnapshotRow label="Five-Year Forecast Demand" value={forecastRows.length ? formatM3(forecastRows.reduce((sum, row) => sum + row.demand, 0)) : 'Unavailable'} />
                  <SnapshotRow label="Highest Priority Ward" value={highestPriorityWard ? `Ward ${highestPriorityWard.ward}` : 'Unavailable'} />
                  <SnapshotRow label="Selected Demand Model" value={selectedDemandModel?.model || 'Unavailable'} />
                </div>
              </div>
            </section>

            <section style={{ ...pageCardStyle, padding: '24px 28px' }}>
              <div style={sectionLabelStyle}>Defense Guidance</div>
              <p style={{ margin: 0, color: '#5f5952', fontSize: '0.98rem', lineHeight: 1.7 }}>
                For final defense, the strongest report sequence is: start with historical demand behavior,
                move to forecasting results, validate model behavior using actual-versus-predicted comparison,
                then conclude with ward priority zones and model comparison. This creates a clear flow from
                data input to decision support.
              </p>
            </section>
          </>
        )}
      </div>
    </div>
  );
};

const SnapshotRow = ({
  label,
  value,
}: {
  label: string;
  value: string;
}) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, borderBottom: '1px solid #eee5d9', paddingBottom: 8 }}>
    <span style={{ color: '#6d675f', fontSize: '0.95rem' }}>{label}</span>
    <span style={{ color: '#201d18', fontWeight: 700, textAlign: 'right' }}>{value}</span>
  </div>
);
