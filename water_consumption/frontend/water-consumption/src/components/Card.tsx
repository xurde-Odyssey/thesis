// @ts-nocheck

export const Card = ({ selectedWard, onWardChange, children }) => {
  return (
    <div className="card-container">
      {/* ── CARD HEADER ────────────────────────────────────────── */}
      <header className="card-header">
        <div className="header-main">
          <div className="title-group">
            <span className="category-tag">Forecasting Engine</span>
            <h3>Water Consumption Projection</h3>
            <p className="subtitle">Projected Demand for the next 60 months (XGBoost v2.4)</p>
          </div>

          <div className="header-actions">
            {/* WARD SELECTOR INSIDE HEADER */}
            <div className="selector-group">
              <select 
                value={selectedWard} 
                onChange={(e) => onWardChange(e.target.value)}
                className="ward-select"
              >
                {[1,2,3,4,5,6,7,8,9].map(w => (
                  <option key={w} value={w}>Ward No. {w}</option>
                ))}
              </select>
            </div>

            {/* ACTION BUTTONS */}
            <div className="button-group">
              {/* <button className="btn-icon" title="Refresh Data">↻</button> */}
               {/* <button className="btn-primary" >
                Export PDF
              </button>  */}
            </div>
          </div>
        </div>
      </header>

      {/* ── CARD CONTENT ───────────────────────────────────────── */}
      <div className="card-content">
        {children}
      </div>

      {/* ── CARD FOOTER ────────────────────────────────────────── */}
      <footer className="card-footer">
        <div className="status">
          <span className="dot"></span>
          Model Confidence: 94.2%
        </div>
        <div className="timestamp">Updated: 2026-03-23</div>
      </footer>
        
    </div>
  );
};

export default Card;
