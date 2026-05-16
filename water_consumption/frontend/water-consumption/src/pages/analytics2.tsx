// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Legend, BarChart, Bar,
  ComposedChart,
  Line
} from 'recharts';
import { analytics } from '../services/api';
import { ChartCard } from '../components/chartCard';
import DataCard from '../components/Card';


export const Analytics2 = () => {
  const [consumption, setConsumption] = useState([]);
  const [yearlydata, setYearlydata] = useState([]);
  const [selectedWard, setSelectedWard] = useState(1);
  const [kpis, setKpis] = useState({});
  const WARD_COLORS = ['#1d5fa8', '#b84f0a', '#1a6e48', '#6b4ea2', '#a81d1d', '#5f7d8e', '#d4a017', '#4b5320', '#7a7568'];

  
  useEffect(() => {
    fetchAnalytics();
  }, []);


const fetchAnalytics = async () => {
    try
    {
      const response = await analytics();
       if (response) {
            if (response && response.consumption) {
                setConsumption(response.consumption);
                setYearlydata(response.yearly_data)
                setKpis(response.kpis);
            }
        } 
    } catch (error) {
          console.error("Analytics not found:", error);
    }
      
};

const handleWardChange = (value) => {
    setSelectedWard(value); 
  };

// 3. Safety Check: Onl y filter if data is actually an array
    const chartData = Array.isArray(consumption) 
    ? consumption.filter(d => d.ward === parseInt(selectedWard))
          .map(d => ({
            ...d,
            displayDate: `${d.year}/${d.month}`,
            historicalDemand: d.type === 'Historical' ? d.demand : null,
            forecastDemand: d.type === 'Forecast' ? d.demand : null,
          }))
    : [];

    const barChartData = Array.isArray(yearlydata) 
    ? yearlydata.map(d => ({
            year: d.year,
            demand: d.demand,
            population: d.population,
            no_of_taps: d.no_of_taps
          }))
    : [];



  return (
    <div style={{ padding: '20px', backgroundColor: '#f4f7f9', minHeight: '100vh' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
        <h2>Urlabari Municipality: 5-Year Water Outlook</h2>
        <select 
          value={selectedWard} 
          onChange={(e) => setSelectedWard(e.target.value)}
          style={{ padding: '8px', borderRadius: '5px', border: '1px solid #ccc' }}
        >
          {[1,2,3,4,5,6,7,8,9].map(w => <option key={w} value={w}>Ward {w}</option>)}
        </select>
      </div>

      {/* KPI Section */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '15px', marginBottom: '30px' }}>
        <Card title="Avg Annual Need" value={`${kpis.average_forecasted_annual_demand?.toLocaleString()} m³`} color="#3b82f6" />
        <Card title="New Connections" value={`+${kpis.total_forecasted_connection}`} color="#10b981" />
        <Card title="Peak Demand Year" value={kpis.peak_demand_year} color="#ef4444" />
        <Card title="Target Population" value={Math.round(kpis.target_popn)} color="#8b5cf6" />
      </div>

      {/* Chart Section */}
      
        <DataCard selectedWard={selectedWard} onWardChange={handleWardChange} >
            <ChartCard chartData={chartData} ward={selectedWard}>
                <AreaChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="displayDate" interval={11} tick={{fontSize: 12}} />
                    <YAxis tick={{fontSize: 12}} />
                    <Tooltip />
                    <Legend />
                    {/* Historical Data Area */}
                    <Area 
                      type="monotone" 
                      dataKey="historicalDemand" 
                      stroke="#3b82f6" 
                      fill="#3b82f6" 
                      fillOpacity={0.1} 
                      name="Historical" 
                      strokeWidth={2}
                    />
                    {/* Forecast Data Area (Dashed Line) */}
                    <Area 
                      type="monotone" 
                      dataKey="forecastDemand" 
                      stroke="#ef4444" 
                      fill="#ef4444" 
                      fillOpacity={0.1} 
                      strokeDasharray="5 5" 
                      name="5-Year Forecast" 
                      strokeWidth={2}
                    />
                </AreaChart>
            </ChartCard>
        </DataCard>

        <DataCard selectedWard={selectedWard} onWardChange={handleWardChange} >
            <ChartCard chartData={barChartData} ward={selectedWard}>
                <ComposedChart data={barChartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="year" interval={1} tick={{fontSize: 12}} />
                    <YAxis yAxisId="left" orientation="left" stroke="#1d5fa8" />
                    <YAxis yAxisId="right" orientation="right" stroke="#18092d" />
                    <Tooltip 
                        contentStyle={{background: '#cdcdcd', 
                        border: '1px solid #ccc5b9', 
                        borderRadius: '0'}} 
                    />
                    <Legend verticalAlign="bottom" align="right" height={36}/>
                    {/* Historical Data Area */}
                    <Bar 
                      type="monotone" 
                      dataKey="demand" 
                      stroke="#14794a" 
                      fill="#1bae82" 
                      fillOpacity={0.6} 
                      name="Demand" 
                      strokeWidth={2}
                    />
                    <Line 
                        yAxisId="right" 
                        type="monotone" 
                        dataKey="population" 
                        name="Population" 
                        stroke="#b84f0a" 
                        strokeWidth={3} 
                        dot={{ r: 4, fill: '#b84f0a' }}
                        activeDot={{ r: 6 }}
                    />
                    <Line 
                        yAxisId="left" 
                        type="monotone" 
                        dataKey="no_of_taps" 
                        name="No of Taps" 
                        stroke="#051287" 
                        strokeWidth={3} 
                        dot={{ r: 4, fill: '#051287' }}
                        activeDot={{ r: 6 }}
                    />
                </ComposedChart>
            </ChartCard>
        </DataCard>
    </div>
  );
};

const Card = ({ title, value, color }) => (
  <div style={{ backgroundColor: '#fff', padding: '15px', borderRadius: '8px', borderLeft: `5px solid ${color}`, boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
    <span style={{ fontSize: '12px', color: '#666', fontWeight: 'bold', uppercase: 'true' }}>{title}</span>
    <div style={{ fontSize: '20px', fontWeight: 'bold', color: color, marginTop: '5px' }}>{value}</div>
  </div>
);
