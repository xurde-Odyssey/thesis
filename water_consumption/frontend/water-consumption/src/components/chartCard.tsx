// @ts-nocheck
import { ResponsiveContainer } from 'recharts';
export const ChartCard = ({chartData, ward, children}) => {
  
  return (
    <>
      <div style={{ backgroundColor: '#fff', padding: '20px', borderRadius: '10px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
              <h4 style={{ marginBottom: '20px' }}>Demand Projection (m³) - Ward {ward}</h4>
              <div style={{ width: '100%', height: 400 }}>
                <ResponsiveContainer>
                  {children}
                </ResponsiveContainer>
              </div>
            </div>
    </>
  );
};





