export const Header = () => {
    return (
        <header className="header">
            <div className="header-eyebrow">
                Master's Thesis · Construction Management · Mid-Term Report
            </div>
            <h1>
                Assessment of Water Consumption
                <br />
                <em>
                Pattern & Demand Forecasting
                </em>
            </h1>
            <div className="header-meta">
                <div className="header-meta-item">
                <strong>
                    Study Area
                </strong>
                Urlabari Municipality, 9 Wards
                </div>
                <div className="header-meta-item">
                <strong>
                    Data Period
                </strong>
                2072–2082 BS (11 Years)
                </div>
                <div className="header-meta-item">
                <strong>
                    Records
                </strong>
                1,152 ward-month observations
                </div>
                <div className="header-meta-item">
                <strong>
                    Variables
                </strong>
                Population · Holidays · Taps · Consumption
                </div>
                <div className="header-meta-item">
                <strong>
                    Method
                </strong>
                Descriptive Statistics + ML Forecasting
                </div>
            </div>
        </header>

    );
}