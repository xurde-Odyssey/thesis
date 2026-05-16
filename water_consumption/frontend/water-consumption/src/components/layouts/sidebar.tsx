import { useState } from 'react';
export const Sidebar = () => {
    const [view, setView] = useState<'train' | 'report'>('train');
    
  return (
    <aside className="sidebar">
        <div className="logo-area">
          <div style={{width: 30, height: 30, background: '#6366f1', borderRadius: 6}}></div>
          <span>WaterPredict</span>
        </div>
        
        <nav className="nav-group">
          <div className={`nav-item ${view === 'train' ? 'active' : ''}`} onClick={() => setView('train')}>
            Model Training
          </div>
          <div className={`nav-item ${view === 'report' ? 'active' : ''}`} onClick={() => setView('report')}>
            Analysis Reports
          </div>
        </nav>
      </aside>
  );
};
