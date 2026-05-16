import { useEffect, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Database,
  Droplets,
  Eye,
  Filter,
  Layers3,
  LineChart,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  Waves,
} from 'lucide-react';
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

type AnalyticsResponse = {
  kpis?: Record<string, any>;
  consumption?: ConsumptionRow[];
  yearly_data?: YearlyRow[];
  comparision_data?: ComparisonRow[];
  priority_zones?: PriorityZoneRow[];
  model_comparison?: ModelComparisonRow[];
  meta?: {
    historical_year_range?: {
      start: number;
      end: number;
    };
    forecast_year_range?: {
      start: number;
      end: number;
      years: number;
      start_month?: number;
      end_month?: number;
    };
  };
};

type WardSummary = {
  ward: number;
  averageDemand: number;
  forecastDemand: number;
  historicalDemand: number;
  priority: 'High Priority' | 'Medium Priority' | 'Low Priority';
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

type PriorityTableRow = PriorityZoneRow & {
  demandChange: number;
  trend: 'up' | 'down';
};

const cardStyle: React.CSSProperties = {
  background: '#fff',
  border: '1px solid #e8e1d7',
  borderRadius: 18,
  boxShadow: '0 8px 28px rgba(46, 36, 24, 0.06)',
};

const sectionTitleStyle: React.CSSProperties = {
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

const chartDescriptionStyle: React.CSSProperties = {
  marginTop: 14,
  color: '#6d675f',
  fontSize: '0.95rem',
  lineHeight: 1.65,
};

const formatK = (value: number) => `${(value / 1000).toFixed(value >= 100000 ? 0 : 1)} K`;
const formatM3 = (value: number) => `${Math.round(value).toLocaleString()} m³`;
const formatShortM3 = (value: number) => `${formatK(value)} m³`;
const formatPercentLabel = (value: any) => typeof value === 'string' ? value : `${value}%`;
const toNumeric = (value: any) => Number(value ?? 0);
const formatPercentChange = (value: number) => `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
const clampPercent = (value: number) => Math.max(0, Math.min(100, value));
const normalizeR2 = (value: number | null) => {
  if (value === null || Number.isNaN(value)) {
    return 0;
  }
  return clampPercent(value <= 1 ? value * 100 : value);
};

export const Analytics = () => {
  const [consumption, setConsumption] = useState<ConsumptionRow[]>([]);
  const [yearlydata, setYearlydata] = useState<YearlyRow[]>([]);
  const [kpis, setKpis] = useState<Record<string, any>>({});
  const [priorityZones, setPriorityZones] = useState<PriorityZoneRow[]>([]);
  const [modelComparison, setModelComparison] = useState<ModelComparisonRow[]>([]);
  const [meta, setMeta] = useState<AnalyticsResponse['meta']>({});
  const [selectedWard, setSelectedWard] = useState<'all' | number>('all');
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const response: AnalyticsResponse = await analytics();
      if (response?.consumption) {
        setConsumption(response.consumption);
        setYearlydata(response.yearly_data || []);
        setKpis(response.kpis || {});
        setPriorityZones(response.priority_zones || []);
        setModelComparison(response.model_comparison || []);
        setMeta(response.meta || {});
      } else {
        setErrorMessage('Analytics response was received, but it did not contain chart data.');
      }
    } catch (error) {
      console.error('Analytics not found:', error);
      setErrorMessage(error instanceof Error ? error.message : 'Could not load analytics data.');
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

  const selectedRows = useMemo(() => {
    if (selectedWard === 'all') {
      return consumption;
    }
    return consumption.filter((row) => row.ward === selectedWard);
  }, [consumption, selectedWard]);

  const selectedHistoricalRows = useMemo(
    () => selectedRows.filter((row) => row.type === 'Historical'),
    [selectedRows]
  );

  const chartData = useMemo(() => {
    const grouped = new Map<string, any>();

    selectedRows.forEach((row) => {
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

      const item = grouped.get(key);
      if (row.type === 'Historical') {
        item.historicalDemand = Number(item.historicalDemand ?? 0) + Number(row.demand || 0);
      } else {
        item.forecastDemand = Number(item.forecastDemand ?? 0) + Number(row.demand || 0);
      }
    });

    return Array.from(grouped.values()).sort(
      (a, b) => a.year - b.year || a.month - b.month
    );
  }, [selectedRows]);

  const comparisonChartData = useMemo(() => {
    const grouped = new Map<string, any>();

    selectedHistoricalRows.forEach((row) => {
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
      const item = grouped.get(key);
      item.actual += Number(row.demand || 0);
      item.predicted += Number(row.predicted_demand || 0);
    });

    return Array.from(grouped.values()).sort(
      (a, b) => a.year - b.year || a.month - b.month
    );
  }, [selectedHistoricalRows]);

  const yearlyChartData = useMemo(() => {
    if (selectedWard === 'all') {
      return yearlydata;
    }

    const grouped = new Map<number, ConsumptionRow[]>();
    selectedRows.forEach((row) => {
      if (!grouped.has(row.year)) {
        grouped.set(row.year, []);
      }
      grouped.get(row.year)!.push(row);
    });

    return Array.from(grouped.entries())
      .filter(([, rows]) => new Set(rows.map((row) => row.month)).size === 12)
      .map(([year, rows]) => {
        const sortedRows = [...rows].sort((a, b) => a.month - b.month);
        const yearEndRow = sortedRows[sortedRows.length - 1];
        return {
          year,
          demand: rows.reduce((sum, row) => sum + Number(row.demand || 0), 0),
          population: Number(yearEndRow.population || 0),
          no_of_taps: Number(yearEndRow.no_of_taps || 0),
        };
      })
      .sort((a, b) => a.year - b.year);
  }, [selectedRows, selectedWard, yearlydata]);

  const wardSummaries = useMemo<WardSummary[]>(() => {
    const byWard = new Map<number, { historicalRows: ConsumptionRow[]; forecastRows: ConsumptionRow[] }>();

    consumption.forEach((row) => {
      if (!byWard.has(row.ward)) {
        byWard.set(row.ward, { historicalRows: [], forecastRows: [] });
      }
      const group = byWard.get(row.ward)!;
      if (row.type === 'Historical') {
        group.historicalRows.push(row);
      } else {
        group.forecastRows.push(row);
      }
    });

    const summaries = Array.from(byWard.entries()).map(([ward, group]) => {
      const historicalDemand = group.historicalRows.reduce((sum, row) => sum + Number(row.demand || 0), 0);
      const forecastDemand = group.forecastRows.reduce((sum, row) => sum + Number(row.demand || 0), 0);
      const averageDemand = group.historicalRows.length
        ? historicalDemand / group.historicalRows.length
        : 0;

      return {
        ward,
        historicalDemand,
        forecastDemand,
        averageDemand,
        priority: 'Low Priority' as WardSummary['priority'],
      };
    });

    const sortedByForecast = [...summaries].sort((a, b) => b.forecastDemand - a.forecastDemand);
    const total = sortedByForecast.length;

    return sortedByForecast.map((summary, index) => {
      let priority: WardSummary['priority'] = 'Low Priority';
      if (index < Math.ceil(total / 3)) {
        priority = 'High Priority';
      } else if (index < Math.ceil((2 * total) / 3)) {
        priority = 'Medium Priority';
      }

      return { ...summary, priority };
    });
  }, [consumption]);

  const highestWard = wardSummaries.length ? wardSummaries[0] : null;
  const lowestWard = wardSummaries.length ? [...wardSummaries].sort((a, b) => a.historicalDemand - b.historicalDemand)[0] : null;

  const totalHistoricalDemand = historicalRows.reduce((sum, row) => sum + Number(row.demand || 0), 0);
  const totalForecastDemand = forecastRows.reduce((sum, row) => sum + Number(row.demand || 0), 0);
  const averageMonthlyDemand = historicalRows.length ? totalHistoricalDemand / historicalRows.length : 0;
  const forecastChangePct = totalHistoricalDemand > 0
    ? ((totalForecastDemand - totalHistoricalDemand) / totalHistoricalDemand) * 100
    : 0;
  const historicalRange = meta?.historical_year_range;
  const forecastRange = meta?.forecast_year_range;
  const historicalRangeLabel = historicalRange ? `${historicalRange.start}-${historicalRange.end}` : 'historical';
  const forecastRangeLabel = forecastRange
    ? `${forecastRange.start_month ?? 1}/${forecastRange.start} - ${forecastRange.end_month ?? 12}/${forecastRange.end}`
    : 'forecast';
  const accuracyValue = formatPercentLabel(kpis.model_accuracy || 'N/A');
  const reliabilityNote = typeof accuracyValue === 'string' && accuracyValue !== 'N/A'
    ? 'Historical-fit reliability for the deployed demand model'
    : 'Reliability score becomes available after trained analytics data is loaded';
  const hasSelectedWardData = selectedRows.length > 0;
  const forecastTrendLabel = forecastRows.length && historicalRows.length
    ? totalForecastDemand > totalHistoricalDemand
      ? 'Rising future demand trend'
      : 'Stable to moderate future demand trend'
    : 'Forecast trend not available';

  const dataFlowSteps = [
    {
      icon: <Database size={18} />,
      title: 'Raw CSV Dataset',
      description: 'Ward, year, month, demand, population, holidays, and tap connections enter the system as structured municipal records.',
    },
    {
      icon: <Filter size={18} />,
      title: 'Data Cleaning',
      description: 'The backend validates required columns, converts values to numeric format, sorts records, and removes invalid rows.',
    },
    {
      icon: <Layers3 size={18} />,
      title: 'Feature Selection',
      description: 'The model pipeline selects ward, year, month, population, no_of_taps, and holidays depending on the prediction stage.',
    },
    {
      icon: <Users size={18} />,
      title: 'Population Prediction',
      description: 'Model 1 estimates ward-wise population trends using ward, year, and month.',
    },
    {
      icon: <Droplets size={18} />,
      title: 'Tap Connection Prediction',
      description: 'Model 2 estimates future tap connections using predicted population with ward, year, and month.',
    },
    {
      icon: <Waves size={18} />,
      title: 'Water Demand Forecast',
      description: 'Model 3 forecasts water demand using ward, year, month, population, taps, and holidays.',
    },
    {
      icon: <Eye size={18} />,
      title: 'Dashboard Visualization',
      description: 'FastAPI returns JSON and React converts the results into KPI cards, comparison charts, and ward-level insights.',
    },
  ];

  const selectedWardLabel = selectedWard === 'all' ? 'All Wards' : `Ward ${selectedWard}`;

  const displayedPriorityZones = priorityZones.length
    ? priorityZones
    : wardSummaries.map((row, index) => ({
        rank: index + 1,
        ward: row.ward,
        historical_demand: row.historicalDemand,
        forecasted_demand: row.forecastDemand,
        priority: row.priority,
      }));

  const displayedModelComparison = modelComparison.length
    ? modelComparison
    : [
        { model: 'Linear Regression', mae: null, rmse: null, r2: null, selected: false },
        { model: 'Random Forest', mae: null, rmse: null, r2: null, selected: false },
        { model: 'XGBoost', mae: null, rmse: null, r2: null, selected: true },
      ];

  const sortedPriorityZones = useMemo<PriorityTableRow[]>(
    () =>
      [...displayedPriorityZones]
        .sort((a, b) => b.forecasted_demand - a.forecasted_demand)
        .map((row, index) => {
          const demandChange = Number(row.forecasted_demand || 0) - Number(row.historical_demand || 0);
          return {
            ...row,
            rank: index + 1,
            demandChange,
            trend: demandChange >= 0 ? 'up' : 'down',
          };
        }),
    [displayedPriorityZones]
  );

  const rankedModelComparison = useMemo(
    () =>
      [...displayedModelComparison].sort((a, b) => {
        const selectedDiff = Number(Boolean(b.selected)) - Number(Boolean(a.selected));
        if (selectedDiff !== 0) {
          return selectedDiff;
        }
        return (b.r2 ?? -Infinity) - (a.r2 ?? -Infinity);
      }),
    [displayedModelComparison]
  );

  const topRiskWard = sortedPriorityZones[0] ?? null;

  const priorityBadgeStyle = (priority: WardSummary['priority']): React.CSSProperties => {
    if (priority === 'High Priority') {
      return { background: '#fdeceb', color: '#a63b34', border: '1px solid #f5d1ce' };
    }
    if (priority === 'Medium Priority') {
      return { background: '#fff4e6', color: '#b25e14', border: '1px solid #f1dcc0' };
    }
    return { background: '#edf7ef', color: '#25684a', border: '1px solid #cfe6d8' };
  };

  return (
    <div style={{ background: '#f7f4ef', minHeight: '100vh' }}>
      <style>{`
        .analytics-table-shell {
          overflow-x: auto;
          border: 1px solid #ece3d7;
          border-radius: 20px;
          background: linear-gradient(180deg, #fffdfa 0%, #fff 100%);
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.6);
        }

        .analytics-table {
          width: 100%;
          min-width: 760px;
          border-collapse: separate;
          border-spacing: 0;
        }

        .analytics-table thead th {
          position: sticky;
          top: 0;
          z-index: 1;
          backdrop-filter: blur(10px);
        }

        .analytics-table tbody tr {
          transition: background-color 180ms ease, transform 180ms ease, box-shadow 180ms ease;
        }

        .analytics-table tbody tr:hover {
          background: #fcfaf6;
        }

        .analytics-table tbody tr:hover td:first-child {
          box-shadow: inset 3px 0 0 #2a5c8a;
        }

        @media (max-width: 768px) {
          .analytics-table {
            min-width: 680px;
          }
        }
      `}</style>
      <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
        <section style={{ ...cardStyle, padding: '28px 30px', marginBottom: 22 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap' }}>
            <div style={{ maxWidth: 780 }}>
              <div style={sectionTitleStyle}>Thesis Analytics Dashboard</div>
              <h1 style={{ margin: 0, fontSize: '2.2rem', lineHeight: 1.15, color: '#1d1a17' }}>
                Water Demand Forecasting Dashboard
              </h1>
              <p style={{ marginTop: 12, marginBottom: 0, color: '#655f58', fontSize: '1.02rem' }}>
                ML-based ward-wise water consumption analysis and future demand forecasting. This page presents
                how historical municipal records are transformed into forecast-ready features, chained through
                three prediction stages, and visualized for planning and decision support.
              </p>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignContent: 'flex-start', gap: 10 }}>
              <span style={badgeStyle}><BarChart3 size={14} /> React Frontend</span>
              <span style={badgeStyle}><Activity size={14} /> FastAPI Backend</span>
              <span style={badgeStyle}><Sparkles size={14} /> XGBoost Forecasting</span>
              <span style={badgeStyle}><LineChart size={14} /> {forecastRangeLabel} Forecast</span>
            </div>
          </div>
        </section>

        {loading && (
          <section style={{ ...cardStyle, padding: '32px 30px', marginBottom: 22 }}>
            <div style={sectionTitleStyle}>Loading</div>
            <div style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 10 }}>Preparing analytics dashboard...</div>
            <div style={{ color: '#6d675f' }}>
              Fetching historical records, forecast data, KPIs, and ward-wise insights from the FastAPI backend.
            </div>
          </section>
        )}

        {!loading && errorMessage && (
          <section style={{ ...cardStyle, padding: '32px 30px', marginBottom: 22, borderColor: '#efcfcb', background: '#fff9f8' }}>
            <div style={sectionTitleStyle}>Analytics Error</div>
            <div style={{ fontSize: '1.1rem', fontWeight: 600, color: '#a63b34', marginBottom: 10 }}>
              The analytics page could not load.
            </div>
            <div style={{ color: '#6d675f', marginBottom: 16 }}>{errorMessage}</div>
            <button
              onClick={fetchAnalytics}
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
              <div style={{ ...cardStyle, padding: '22px 24px', marginBottom: 14, background: '#fcfaf6' }}>
                <div style={sectionTitleStyle}>Key Indicators</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
                  <div style={{ maxWidth: 760 }}>
                    <div style={{ fontSize: '1.08rem', fontWeight: 700, color: '#201d18', marginBottom: 6 }}>
                      Municipal demand snapshot for defense discussion
                    </div>
                    <div style={{ color: '#6d675f', lineHeight: 1.65, fontSize: '0.96rem' }}>
                      These indicators summarize the most important municipal-level findings from the
                      {` ${historicalRangeLabel} historical dataset and the ${forecastRangeLabel} forecast window. They are designed to give `}
                      examiners a quick view of scale, model confidence, and ward-level demand pressure.
                    </div>
                  </div>
                  <div
                    style={{
                      minWidth: 220,
                      borderRadius: 14,
                      border: '1px solid #ece3d7',
                      background: '#fff',
                      padding: '14px 16px',
                    }}
                  >
                    <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', color: '#7a756f', marginBottom: 6 }}>
                      Forecast Shift
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: forecastChangePct >= 0 ? '#b85a18' : '#1f6b4f', fontWeight: 800, fontSize: '1.35rem' }}>
                      <ArrowUpRight size={18} />
                      {formatPercentChange(forecastChangePct)}
                    </div>
                    <div style={{ marginTop: 6, color: '#6d675f', fontSize: '0.9rem', lineHeight: 1.5 }}>
                      Difference between total historical demand and total forecasted demand.
                    </div>
                  </div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 16 }}>
                <KpiCard
                  label="Total Historical Demand"
                  value={formatK(totalHistoricalDemand)}
                  subtext={`Cumulative observed demand · ${formatM3(totalHistoricalDemand)}`}
                  accent="#1f5f8b"
                  note="Baseline municipal demand from recorded historical consumption."
                  icon={<Droplets size={16} />}
                />
                <KpiCard
                  label="Forecasted Future Demand"
                  value={formatK(totalForecastDemand)}
                  subtext={`Projected for ${forecastRangeLabel} · ${formatM3(totalForecastDemand)}`}
                  accent="#b85a18"
                  note={`Forecast horizon summary · ${formatPercentChange(forecastChangePct)} vs historical total`}
                  icon={<TrendingUp size={16} />}
                />
                <KpiCard
                  label="Average Monthly Demand"
                  value={formatK(averageMonthlyDemand)}
                  subtext={`Average ward-month demand · ${formatM3(averageMonthlyDemand)}`}
                  accent="#1f6b4f"
                  note="Useful for explaining the typical monthly load on the system."
                  icon={<BarChart3 size={16} />}
                />
                <KpiCard
                  label="Model Accuracy / R²"
                  value={accuracyValue}
                  subtext="TimeSeriesSplit mean R²"
                  accent="#68469b"
                  note={reliabilityNote}
                  icon={<Target size={16} />}
                />
                <KpiCard
                  label="Highest Demand Ward"
                  value={highestWard ? `Ward ${highestWard.ward}` : 'N/A'}
                  subtext={highestWard ? `${formatShortM3(highestWard.historicalDemand)} historical demand` : 'No data'}
                  accent="#9e2d2d"
                  note="Represents the ward with the strongest historical infrastructure pressure."
                  icon={<Activity size={16} />}
                />
                <KpiCard
                  label="Lowest Demand Ward"
                  value={lowestWard ? `Ward ${lowestWard.ward}` : 'N/A'}
                  subtext={lowestWard ? `${formatShortM3(lowestWard.historicalDemand)} historical demand` : 'No data'}
                  accent="#5f7b8b"
                  note="May indicate lower demand intensity or lower service coverage."
                  icon={<Users size={16} />}
                />
              </div>
            </section>

            <section style={{ ...cardStyle, padding: '26px 28px', marginBottom: 22 }}>
              <div style={sectionTitleStyle}>Data Flow</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
                {dataFlowSteps.map((step, index) => (
                  <div
                    key={step.title}
                    style={{
                      border: '1px solid #ece4d8',
                      borderRadius: 16,
                      padding: '18px 16px',
                      background: index % 2 === 0 ? '#fffdfa' : '#fcf9f4',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                      <div style={{ width: 36, height: 36, borderRadius: 12, background: '#f1ece3', display: 'grid', placeItems: 'center', color: '#2a5c8a' }}>
                        {step.icon}
                      </div>
                      {index < dataFlowSteps.length - 1 && <span style={{ color: '#a59e93', fontWeight: 700 }}>→</span>}
                    </div>
                    <div style={{ fontWeight: 700, color: '#231f1a', marginBottom: 6 }}>{step.title}</div>
                    <div style={{ fontSize: '0.93rem', color: '#6d675f', lineHeight: 1.55 }}>{step.description}</div>
                  </div>
                ))}
              </div>
            </section>

            <section style={{ ...cardStyle, padding: '26px 28px', marginBottom: 22 }}>
              <div style={sectionTitleStyle}>ML Pipeline Explanation</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
                <PipelineCard
                  title="Model 1: Population Prediction"
                  description="The first model estimates ward-wise population using ward, year, and month. This creates a future population baseline for each ward-month combination."
                  footer="Inputs: ward, year, month"
                />
                <PipelineCard
                  title="Model 2: Tap Connection Prediction"
                  description="The second model uses predicted population together with ward, year, and month to estimate the number of tap connections expected in each ward."
                  footer="Inputs: population, ward, year, month"
                />
                <PipelineCard
                  title="Model 3: Water Demand Forecast"
                  description="The final model combines ward, year, month, population, tap connections, and holidays to forecast water demand, which is then displayed in the dashboard."
                  footer="Inputs: ward, year, month, population, taps, holidays"
                />
              </div>
            </section>

            <section style={{ ...cardStyle, padding: '24px 28px', marginBottom: 22 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
                <div>
                  <div style={sectionTitleStyle}>Ward Filter</div>
                <div style={{ color: '#6d675f' }}>
                  Filter charts by specific ward for ward-level planning discussion.
                </div>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  {['all', 1, 2, 3, 4, 5, 6, 7, 8, 9].map((value) => {
                    const active = selectedWard === value;
                    const label = value === 'all' ? 'All Wards' : `Ward ${value}`;
                    return (
                      <button
                        key={String(value)}
                        onClick={() => setSelectedWard(value as 'all' | number)}
                        style={{
                          borderRadius: 999,
                          padding: '10px 14px',
                          border: active ? '1px solid #2a5c8a' : '1px solid #ddd5c9',
                          background: active ? '#2a5c8a' : '#fff',
                          color: active ? '#fff' : '#564f47',
                          cursor: 'pointer',
                          fontWeight: 700,
                        }}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {!hasSelectedWardData && (
              <section style={{ ...cardStyle, padding: '26px 28px', marginBottom: 22 }}>
                <div style={sectionTitleStyle}>No Data Available</div>
                <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#201d18', marginBottom: 8 }}>
                  No records were found for {selectedWardLabel}.
                </div>
                <div style={{ color: '#6d675f' }}>
                  Try switching back to <strong>All Wards</strong> or select another ward to continue the analysis.
                </div>
              </section>
            )}

            {hasSelectedWardData && (
            <section style={{ marginBottom: 22 }}>
              <div style={{ ...sectionTitleStyle, marginBottom: 12 }}>Charts and Evidence</div>
              <div style={{ display: 'grid', gap: 18 }}>
                <ChartSection
                  title={`Historical vs Forecasted Demand (${selectedWardLabel})`}
                  subtitle="This chart compares historical consumption with the projected five-year demand forecast. Values are shown in cubic metres (m³) and summarize how observed demand transitions into future projected demand."
                >
                  <ResponsiveContainer width="100%" height={320}>
                    <AreaChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ebe3d8" />
                      <XAxis dataKey="displayDate" minTickGap={30} interval="preserveStartEnd" tick={{ fontSize: 12, fill: '#6d675f' }} />
                      <YAxis tick={{ fontSize: 12, fill: '#6d675f' }} tickFormatter={(value) => formatK(Number(value))} label={{ value: 'Demand (m³)', angle: -90, position: 'insideLeft', fill: '#6d675f', fontSize: 12 }} />
                      <Tooltip formatter={(value: any) => [formatM3(toNumeric(value)), 'Demand']} />
                      <Legend />
                      <Area type="monotone" dataKey="historicalDemand" stroke="#2f6da1" fill="#2f6da1" fillOpacity={0.12} name="Historical Demand" strokeWidth={2} />
                      <Area type="monotone" dataKey="forecastDemand" stroke="#d6632e" fill="#d6632e" fillOpacity={0.12} name="Forecasted Demand" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                  <p style={chartDescriptionStyle}>
                    Historical records are shown separately from forecasted values so the examiner can see exactly
                    where observed data ends and model-driven forecasting begins.
                  </p>
                </ChartSection>

                <ChartSection
                  title={`Actual vs Predicted Demand (${selectedWardLabel})`}
                  subtitle="This validation chart compares historical actual demand with the model’s fitted demand for the same period. Values are shown in cubic metres (m³) to show how closely the regression model follows observed demand."
                >
                  <ResponsiveContainer width="100%" height={320}>
                    <AreaChart data={comparisonChartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ebe3d8" />
                      <XAxis dataKey="displayDate" minTickGap={30} interval="preserveStartEnd" tick={{ fontSize: 12, fill: '#6d675f' }} />
                      <YAxis tick={{ fontSize: 12, fill: '#6d675f' }} tickFormatter={(value) => formatK(Number(value))} label={{ value: 'Demand (m³)', angle: -90, position: 'insideLeft', fill: '#6d675f', fontSize: 12 }} />
                      <Tooltip formatter={(value: any) => [formatM3(toNumeric(value)), 'Demand']} />
                      <Legend />
                      <Line yAxisId="right" type="monotone" dataKey="actual" stroke="#178343" strokeWidth={2} name="Actual Demand" dot={{ r: 2, fill: '#178343' }} activeDot={{ r: 4 }} />
                      <Line yAxisId="right" type="monotone" dataKey="predicted" stroke="#7b2f35" strokeWidth={2} name="Predicted Demand" dot={{ r: 2, fill: '#7b2f35' }} activeDot={{ r: 4 }} />
                    </AreaChart>
                  </ResponsiveContainer>
                  <p style={chartDescriptionStyle}>
                    A smaller gap between the actual and predicted lines indicates that the deployed forecasting
                    model is tracking the historical pattern more closely.
                  </p>
                </ChartSection>

                <ChartSection
                  title={`Yearly Demand, Population, and Tap Connections (${selectedWardLabel})`}
                  subtitle="This multi-series chart shows how annual water demand in cubic metres (m³) relates to population growth and infrastructure expansion through tap connections."
                >
                  <ResponsiveContainer width="100%" height={320}>
                    <ComposedChart data={yearlyChartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ebe3d8" />
                      <XAxis dataKey="year" minTickGap={24} interval="preserveStartEnd" tick={{ fontSize: 12, fill: '#6d675f' }} />
                      <YAxis yAxisId="left" orientation="left" stroke="#2f6da1" tick={{ fontSize: 12, fill: '#6d675f' }} tickFormatter={(value) => formatK(Number(value))} label={{ value: 'Demand / Taps', angle: -90, position: 'insideLeft', fill: '#6d675f', fontSize: 12 }} />
                      <YAxis yAxisId="right" orientation="right" stroke="#5c3c84" tick={{ fontSize: 12, fill: '#6d675f' }} label={{ value: 'Population', angle: 90, position: 'insideRight', fill: '#6d675f', fontSize: 12 }} />
                      <Tooltip formatter={(value: any, name: any) => [name === 'Population' ? toNumeric(value).toLocaleString() : formatM3(toNumeric(value)), String(name)]} />
                      <Legend verticalAlign="bottom" align="right" height={36} />
                      <Bar yAxisId="left" dataKey="demand" stroke="#d45f1e" fill="#d45f1e" fillOpacity={0.82} name="Demand" />
                      <Line yAxisId="right" type="monotone" dataKey="population" name="Population" stroke="#178343" strokeWidth={3} dot={{ r: 4, fill: '#178343' }} activeDot={{ r: 6 }} />
                      <Line yAxisId="left" type="monotone" dataKey="no_of_taps" name="No of Taps" stroke="#051287" strokeWidth={3} dot={{ r: 4, fill: '#051287' }} activeDot={{ r: 6 }} />
                    </ComposedChart>
                  </ResponsiveContainer>
                  <p style={chartDescriptionStyle}>
                    This figure is useful in viva because it links demographic growth, infrastructure expansion,
                    and total demand in one view instead of discussing them separately.
                  </p>
                </ChartSection>
              </div>
            </section>
            )}

            <section style={{ marginBottom: 22 }}>
              <div style={{ ...sectionTitleStyle, marginBottom: 12 }}>Planning Insights</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
                <InsightCard
                  title="Highest Demand Ward"
                  text={highestWard ? `Ward ${highestWard.ward} has the highest historical demand, suggesting higher infrastructure pressure and stronger future planning importance.` : 'Ward-level demand insight is not available.'}
                />
                <InsightCard
                  title="Lowest Demand Ward"
                  text={lowestWard ? `Ward ${lowestWard.ward} has the lowest recorded demand, possibly due to lower consumption intensity, limited service coverage, or fewer tap connections.` : 'Ward-level demand insight is not available.'}
                />
                <InsightCard
                  title="Forecasted Demand Trend"
                  text={`${forecastTrendLabel}. This indicates how future ward-wise demand may evolve across the ${forecastRangeLabel} forecast horizon.`}
                />
                <InsightCard
                  title="Model Reliability Note"
                  text="The displayed reliability score is based on regression performance and historical fit. It is useful for planning discussion but should still be interpreted as a forecasting support tool, not an exact future guarantee."
                />
              </div>
            </section>

            <section style={{ ...cardStyle, padding: '26px 28px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                  <div style={{ maxWidth: 760 }}>
                    <div style={sectionTitleStyle}>Ward Priority Classification</div>
                    <div style={{ color: '#4f4941', fontSize: '1.18rem', fontWeight: 700, marginBottom: 6 }}>
                      Ward Priority Classification
                    </div>
                    <div style={{ color: '#6d675f', lineHeight: 1.65 }}>
                      Priority level is determined using forecasted ward-wise water demand from ${forecastRangeLabel}.
                    </div>
                  </div>
                  {topRiskWard && (
                    <div
                      style={{
                        minWidth: 240,
                        maxWidth: 320,
                        padding: '16px 18px',
                        borderRadius: 18,
                        background: 'linear-gradient(135deg, #fff4ef 0%, #fff 100%)',
                        border: '1px solid #f0ddd2',
                        boxShadow: '0 10px 24px rgba(166, 59, 52, 0.08)',
                      }}
                    >
                      <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#9d6057', marginBottom: 8 }}>
                        Top Risk Ward
                      </div>
                      <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#2a201d', marginBottom: 6 }}>
                        {`Ward ${topRiskWard.ward}`}
                      </div>
                      <div style={{ color: '#6d675f', fontSize: '0.92rem', lineHeight: 1.55 }}>
                        Highest forecasted demand with {formatPercentChange(topRiskWard.demandChange / Math.max(topRiskWard.historical_demand || 1, 1) * 100)} change against the historical baseline.
                      </div>
                    </div>
                  )}
                </div>

                <div className="analytics-table-shell">
                  <table className="analytics-table">
                    <thead>
                      <tr>
                        <TableHead>Rank</TableHead>
                        <TableHead>Ward</TableHead>
                        <TableHead>Historical Demand</TableHead>
                        <TableHead>Forecasted Demand</TableHead>
                        <TableHead>Priority Level</TableHead>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedPriorityZones.map((row) => (
                        <tr key={row.ward}>
                          <TableCell style={{ fontWeight: 700, color: row.rank === 1 ? '#9e2d2d' : '#4f4941' }}>
                            {row.rank}
                          </TableCell>
                          <TableCell style={{ fontWeight: 700 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <span>{`Ward ${row.ward}`}</span>
                              {row.rank === 1 && <TablePill tone="accent">Top Risk</TablePill>}
                            </div>
                          </TableCell>
                          <TableCell>{formatShortM3(row.historical_demand)}</TableCell>
                          <TableCell>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                              <span style={{ fontWeight: 700, color: '#201d18' }}>{formatShortM3(row.forecasted_demand)}</span>
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                  padding: '5px 9px',
                                  borderRadius: 999,
                                  fontSize: 12,
                                  fontWeight: 700,
                                  color: row.trend === 'up' ? '#a63b34' : '#25684a',
                                  background: row.trend === 'up' ? '#fff0ee' : '#edf7ef',
                                  border: row.trend === 'up' ? '1px solid #f4d4cf' : '1px solid #d5e8dc',
                                }}
                              >
                                {row.trend === 'up' ? '↑ increasing demand' : '↓ lower demand'}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <span
                              style={{
                                ...priorityBadgeStyle(row.priority),
                                display: 'inline-flex',
                                padding: '7px 12px',
                                borderRadius: 999,
                                fontWeight: 700,
                                fontSize: 12,
                              }}
                            >
                              {row.priority}
                            </span>
                          </TableCell>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            <section style={{ ...cardStyle, padding: '26px 28px', marginTop: 22 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                  <div style={{ maxWidth: 760 }}>
                    <div style={sectionTitleStyle}>Model Performance Comparison</div>
                    <div style={{ color: '#4f4941', fontSize: '1.18rem', fontWeight: 700, marginBottom: 6 }}>
                      Model Performance Comparison
                    </div>
                    <div style={{ color: '#6d675f', lineHeight: 1.65 }}>
                      This table compares the forecasting performance of different machine learning models using historical water demand data.
                    </div>
                    <div style={{ color: '#7a756f', lineHeight: 1.6, fontSize: '0.92rem', marginTop: 8 }}>
                      Area under the curve (AUC) is not included because this study evaluates regression models for continuous demand forecasting rather than classification performance.
                    </div>
                  </div>
                </div>

                <div className="analytics-table-shell">
                  <table className="analytics-table">
                    <thead>
                      <tr>
                        <TableHead>Model</TableHead>
                        <TableHead>MAE</TableHead>
                        <TableHead>RMSE</TableHead>
                        <TableHead>R² Score</TableHead>
                        <TableHead>Status</TableHead>
                      </tr>
                    </thead>
                    <tbody>
                      {rankedModelComparison.map((row) => {
                        const isSelected = row.selected || row.model.toLowerCase() === 'xgboost';
                        const r2Percent = normalizeR2(row.r2);

                        return (
                          <tr key={row.model} style={isSelected ? { background: 'linear-gradient(90deg, #f7fbff 0%, #fff 70%)' } : undefined}>
                            <TableCell style={{ fontWeight: 700 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                                <span style={{ color: '#201d18' }}>{row.model}</span>
                                {isSelected && <TablePill tone="accent">Selected Model</TablePill>}
                              </div>
                            </TableCell>
                            <TableCell>{row.mae !== null ? row.mae.toFixed(4) : 'Unavailable'}</TableCell>
                            <TableCell>{row.rmse !== null ? row.rmse.toFixed(4) : 'Unavailable'}</TableCell>
                            <TableCell>
                              <div style={{ display: 'grid', gap: 8 }}>
                                <span style={{ fontWeight: 700, color: '#201d18' }}>
                                  {row.r2 !== null ? row.r2.toFixed(4) : 'Unavailable'}
                                </span>
                                <div style={{ width: '100%', maxWidth: 160, height: 8, borderRadius: 999, background: '#ece7df', overflow: 'hidden' }}>
                                  <div
                                    style={{
                                      width: `${r2Percent}%`,
                                      height: '100%',
                                      borderRadius: 999,
                                      background: isSelected ? 'linear-gradient(90deg, #2a5c8a 0%, #5f8fc1 100%)' : 'linear-gradient(90deg, #c7bdb2 0%, #ded5ca 100%)',
                                    }}
                                  />
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <span
                                style={{
                                  display: 'inline-flex',
                                  padding: '7px 12px',
                                  borderRadius: 999,
                                  fontWeight: 700,
                                  fontSize: 12,
                                  background: isSelected ? '#e8f2ff' : '#f3efe8',
                                  color: isSelected ? '#225a8c' : '#6f675d',
                                  border: isSelected ? '1px solid #c9dbf3' : '1px solid #e1d8cc',
                                }}
                              >
                                {isSelected ? 'Deployed' : 'Candidate'}
                              </span>
                            </TableCell>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div style={{ color: '#6d675f', lineHeight: 1.65 }}>
                  XGBoost was selected as the deployed forecasting model because it demonstrated better stability for nonlinear demand patterns.
                </div>
              </div>
            </section>

            <section style={{ ...cardStyle, padding: '24px 28px', marginTop: 22, background: '#fcfaf6' }}>
              <div style={sectionTitleStyle}>Academic Note</div>
              <p style={{ margin: 0, color: '#5f5952', fontSize: '0.98rem', lineHeight: 1.7 }}>
                This dashboard supports municipal water planning by converting historical consumption records into
                ward-wise demand forecasts using machine learning. It is a regression-based ML forecasting system
                that links population growth, tap connection expansion, and ward-level water demand. In future work,
                the system can be improved with weather data, GIS maps, lag features, and real-time monitoring.
              </p>
            </section>
          </>
        )}
      </div>
    </div>
  );
};

const KpiCard = ({
  label,
  value,
  subtext,
  accent,
  note,
  icon,
}: {
  label: string;
  value: string;
  subtext: string;
  accent: string;
  note: string;
  icon: React.ReactNode;
}) => (
  <div style={{ ...cardStyle, padding: '18px 18px 16px', display: 'flex', flexDirection: 'column', minHeight: 196 }}>
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 14 }}>
      <div style={{ width: 42, height: 42, borderRadius: 14, background: `${accent}14`, border: `1px solid ${accent}22`, display: 'grid', placeItems: 'center', color: accent }}>
        {icon}
      </div>
      <div style={{ width: 42, height: 4, background: accent, borderRadius: 999, marginTop: 6 }} />
    </div>
    <div style={{ color: '#7a756f', fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 8 }}>
      {label}
    </div>
    <div style={{ fontSize: '1.85rem', fontWeight: 800, color: '#201d18', lineHeight: 1.1 }}>{value}</div>
    <div style={{ marginTop: 8, color: '#6d675f', fontSize: '0.93rem', lineHeight: 1.55 }}>{subtext}</div>
    <div style={{ marginTop: 'auto', paddingTop: 14, borderTop: '1px solid #eee5d9', color: '#59534c', fontSize: '0.88rem', lineHeight: 1.55 }}>
      {note}
    </div>
  </div>
);

const PipelineCard = ({
  title,
  description,
  footer,
}: {
  title: string;
  description: string;
  footer: string;
}) => (
  <div style={{ border: '1px solid #ece4d8', borderRadius: 16, padding: '18px 18px 16px', background: '#fffdfa' }}>
    <div style={{ fontWeight: 700, color: '#231f1a', marginBottom: 8 }}>{title}</div>
    <div style={{ color: '#6d675f', fontSize: '0.95rem', lineHeight: 1.6 }}>{description}</div>
    <div style={{ marginTop: 12, color: '#2a5c8a', fontWeight: 700, fontSize: '0.88rem' }}>{footer}</div>
  </div>
);

const ChartSection = ({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) => (
  <div style={{ ...cardStyle, padding: '24px 26px' }}>
    <div style={{ fontSize: '1.12rem', fontWeight: 700, color: '#1f1b18', marginBottom: 4 }}>{title}</div>
    <div style={{ color: '#6d675f', fontSize: '0.96rem', lineHeight: 1.6, marginBottom: 16 }}>{subtitle}</div>
    {children}
  </div>
);

const TableHead = ({ children }: { children: React.ReactNode }) => (
  <th
    style={{
      textAlign: 'left',
      padding: '15px 16px',
      fontSize: 12,
      letterSpacing: '0.08em',
      textTransform: 'uppercase',
      color: '#7a756f',
      borderBottom: '1px solid #e9e1d6',
      background: 'rgba(250, 247, 242, 0.92)',
      whiteSpace: 'nowrap',
    }}
  >
    {children}
  </th>
);

const TableCell = ({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: React.CSSProperties;
}) => (
  <td
    style={{
      padding: '16px',
      borderBottom: '1px solid #efe7dc',
      color: '#4f4941',
      fontSize: '0.96rem',
      verticalAlign: 'middle',
      ...style,
    }}
  >
    {children}
  </td>
);

const TablePill = ({
  children,
  tone = 'neutral',
}: {
  children: React.ReactNode;
  tone?: 'neutral' | 'accent';
}) => (
  <span
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      padding: '5px 10px',
      borderRadius: 999,
      fontSize: 12,
      fontWeight: 700,
      background: tone === 'accent' ? '#e8f2ff' : '#f3efe8',
      color: tone === 'accent' ? '#225a8c' : '#6f675d',
      border: tone === 'accent' ? '1px solid #c9dbf3' : '1px solid #e1d8cc',
      whiteSpace: 'nowrap',
    }}
  >
    {children}
  </span>
);

const InsightCard = ({
  title,
  text,
}: {
  title: string;
  text: string;
}) => (
  <div style={{ ...cardStyle, padding: '18px 18px 16px' }}>
    <div style={{ fontWeight: 700, color: '#201d18', marginBottom: 8 }}>{title}</div>
    <div style={{ color: '#6d675f', fontSize: '0.95rem', lineHeight: 1.65 }}>{text}</div>
  </div>
);
