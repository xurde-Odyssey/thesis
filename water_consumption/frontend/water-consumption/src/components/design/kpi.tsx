interface KpiProps {
    kpis?: Record<string, any>;
}

export const Kpi = ({kpis = {}}: KpiProps) => {
    return (
        <section className="section">
            <div className="section-label">
            Key Performance Indicators
            </div>
            <div className="kpi-grid">
            <div className="kpi-card kpi-accent-blue">
                <div className="kpi-label">
                Total Consumption (cumulative)
                </div>
                <div className="kpi-value">
                    {`${kpis.total_consumption} K`}
                </div>
                <div className="kpi-sub">
                    cubic metres · 2072–2082 BS
                </div>
            </div>
            <div className="kpi-card kpi-accent-orange">
                <div className="kpi-label">
                Forecasted Avg. Annual Demand
                </div>
                <div className="kpi-value">
                    {`${kpis.average_forecasted_annual_demand} K`}
                </div>
                <div className="kpi-sub">
                    cubic metres · 2083-2087 BS
                </div>
            </div>
            <div className="kpi-card kpi-accent-green">
                <div className="kpi-label">
                Peak Annual Demand
                </div>
                <div className="kpi-value">
                    {`${kpis.peak_annual_demand} K`}
                </div>
                <div className="kpi-sub">
                    m³ in {kpis.peak_demand_year} BS · All  wards
                </div>
            </div>
            <div className="kpi-card kpi-accent-purple">
                <div className="kpi-label">
                Peak Forecasted Annual Demand
                </div>
                <div className="kpi-value">
                    {kpis.peak_annual_forecasted_demand} K
                </div>
                <div className="kpi-sub">
                    m³ in {kpis.peak_forecasted_demand_year} BS · All  wards
                </div>
            </div>
            <div className="kpi-card">
                <div className="kpi-label">
                Peak Monthly Consumption
                </div>
                <div className="kpi-value">
                {kpis.peak_monthly_demand} K
                </div>
                <div className="kpi-sub">
                m³ in {kpis.peak_demand_month_year} - {kpis.peak_demand_month} BS 
                </div>
            </div>
            <div className="kpi-card">
                <div className="kpi-label">
                Cross Validation Score
                </div>
                <div className="kpi-value">
                    {kpis.model_accuracy}
                </div>
                <div className="kpi-sub">
                    using XGBOOST
                </div>
            </div>
            <div className="kpi-card">
                <div className="kpi-label">
                MAE
                </div>
                <div className="kpi-value">
                    { kpis.mae }
                </div>
                <div className="kpi-sub">
                </div>
            </div>
            <div className="kpi-card">
                <div className="kpi-label">
                    RMSE
                </div>
                <div className="kpi-value">
                    { kpis.rmse}
                </div>
                <div className="kpi-sub">
                
                </div>
            </div>
            </div>
        </section>
    );
}
