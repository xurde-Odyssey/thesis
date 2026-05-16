

interface ChartCardProps {
  title: string;     
  desc?: string;      
  children?: any;
  interp?: string;
}
export const ChartCard = ({
    title,
    desc,
    children,
    interp
} : ChartCardProps) => {
    return (
        <div className="chart-card">
            <div className="chart-card-header">
                <div className="chart-title">
                    {title}
                </div>
                <div className="chart-desc">
                    {desc}
                </div>
            </div>
            {/* <div className="legend">
                <div className="legend-item">
                <div className="legend-dot" style={{ 'background': '#2a5c8a' }} />
                Total Consumption (m³)
                </div>
                <div className="legend-item">
                <div className="legend-dot" style={{ 'background': '#c8580a', 'borderRadius': '50%' }} />
                Tap Connections (avg)
                </div>
            </div> */}
            <div style={{ 'position': 'relative', 'height': '300px' }}>
                {children}
            </div>
            { interp && 
                <div className="interp">
                    <strong>
                    Interpretation:
                    </strong>
                    {interp}
                </div>
            }
        </div>
    );
}