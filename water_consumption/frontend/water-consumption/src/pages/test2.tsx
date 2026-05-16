// @ts-nocheck
import { ChartCard } from "../components/design/chartCard";
import { Header } from "../components/design/header";
import { Kpi } from "../components/design/kpi";

export const Test2 = () => {
    return (
        <>
          <Header />
          <div className="container">
            <Kpi />
            
            {/* ── SECTION 2: ANNUAL TREND ── */}
            <section className="section">
              <div className="section-label">
                Annual Trend Analysis
              </div>
              <ChartCard 
                title="Year-wise Total Water Consumption & Tap Connection Growth (2072–2082 BS)"
                desc="Bar = total annual consumption (left axis, m³) · Line = average tap connections (right axis). The near-parallel growth confirms infrastructure expansion as the primary demand driver." 
                interp = "Consumption grew 4.3× over 11 years — from 432,701 m³ in 2072 BS to a peak of 1,863,504 m³ in 2081 BS. The slight decline in 2082 BS (1,849,905 m³) likely reflects incomplete data for the current year rather than a genuine reduction in demand. The growth trajectory is broadly consistent with accelerated urban expansion in the Terai corridor."
              />
            </section>
            {/* ── SECTION 3: SEASONAL PATTERN ── */}
            <section className="section">
              <div className="section-label">
                Seasonal Pattern & Monthly Distribution
              </div>
              <div className="grid-2">
                <ChartCard 
                  title="Average Monthly Consumption Across All Wards & Years"
                  desc="Colour-coded by season: warm = pre-monsoon, blue = monsoon, green = post-monsoon, pale = winter." 
                />

                <ChartCard 
                  title="Seasonal Index (Magh = 100 baseline)"
                  desc="Radar chart showing relative demand intensity. Peak in Jestha–Ashar; trough in Mangsir–Poush." 
                />
              </div>
              
              <div className="interp">
                <strong>
                  Interpretation:
                </strong>
                <strong>
                  Jestha (Month 2)
                </strong>
                records the highest average consumption (~12,216 m³/ward-month), driven by the pre-monsoon dry spell and rising temperatures.
                <strong>
                  Mangsir–Poush
                </strong>
                (winter months) mark the lowest demand (~9,366–9,589 m³). This U-shaped seasonal cycle — with a secondary peak in Falgun–Baisakh — has direct implications for forecasting: a seasonal component (Fourier terms or monthly dummy variables) must be included in the ML model to capture this periodicity accurately.
              </div>
              
            </section>
            {/* ── SECTION 4: WARD DISTRIBUTION ── */}
            <section className="section">
              <div className="section-label">
                Ward-wise Spatial Distribution
              </div>
              <div className="grid-2">
                <div className="chart-card">
                  <div className="chart-card-header">
                    <div className="chart-title">
                      Total Consumption by Ward (m³) — 2072–2082 BS
                    </div>
                    <div className="chart-desc">
                      Highly skewed distribution: Wards 4–7 account for ~85% of total municipal demand.
                    </div>
                  </div>
                  <div style={{ 'position': 'relative', 'height': '300px' }}>
                    <canvas id="c4" />
                  </div>
                </div>
                <div className="chart-card">
                  <div className="chart-card-header">
                    <div className="chart-title">
                      Per Capita Monthly Consumption (Litres/Person)
                    </div>
                    <div className="chart-desc">
                      Red = very high (commercial/industrial likely), amber = elevated, blue = residential norm.
                    </div>
                  </div>
                  <div style={{ 'position': 'relative', 'height': '300px' }}>
                    <canvas id="c5" />
                  </div>
                </div>
              </div>
              <div className="interp">
                <strong>
                  Interpretation:
                </strong>
                Demand inequality is pronounced.
                <strong>
                  Ward 7
                </strong>
                is the largest consumer (3.95M m³), while
                <strong>
                  Ward 2
                </strong>
                contributes only 45,921 m³. Per-capita analysis reveals that
                <strong>
                  Wards 5, 6, and 7
                </strong>
                consume 2,839–3,536 litres/person/month — far exceeding typical domestic norms (~150–200 L/person/day) — suggesting significant commercial, institutional, or industrial water use.
                <strong>
                  Ward 2's extremely low figure
                </strong>
                (39 L/person/month) points to inadequate tap infrastructure rather than low actual demand, which should be flagged as a service gap in policy recommendations.
              </div>
            </section>
            {/* ── SECTION 5: POPULATION & TAPS ── */}
            <section className="section">
              <div className="section-label">
                Population Growth vs Infrastructure Expansion
              </div>
              <div className="grid-2">
                <div className="chart-card">
                  <div className="chart-card-header">
                    <div className="chart-title">
                      Population Growth vs Annual Water Consumption
                    </div>
                    <div className="chart-desc">
                      Dual-axis line chart showing that demand growth outpaces population growth.
                    </div>
                  </div>
                  <div className="legend">
                    <div className="legend-item">
                      <div className="legend-dot" style={{ 'background': '#1e7a55', 'borderRadius': '50%' }} />
                      Population (persons)
                    </div>
                    <div className="legend-item">
                      <div className="legend-dot" style={{ 'background': '#6b3fa0', 'borderRadius': '50%' }} />
                      Annual Consumption (m³)
                    </div>
                  </div>
                  <div style={{ 'position': 'relative', 'height': '240px' }}>
                    <canvas id="c7" />
                  </div>
                </div>
                <div className="chart-card">
                  <div className="chart-card-header">
                    <div className="chart-title">
                      Tap Connection Growth by Year
                    </div>
                    <div className="chart-desc">
                      Infrastructure scale-up mirrors demand trajectory closely (r = 0.97 with consumption).
                    </div>
                  </div>
                  <div style={{ 'position': 'relative', 'height': '240px' }}>
                    <canvas id="c8" />
                  </div>
                </div>
              </div>
              <div className="interp">
                <strong>
                  Interpretation:
                </strong>
                Municipal population grew ~68% from ~46,561 (2072 BS) to ~78,411 (2081 BS). However, water demand grew ~331% in the same period — confirming that
                <strong>
                  per-capita consumption is rising
                </strong>
                alongside coverage expansion. This divergence is explained by infrastructure rollout (tap connections grew from ~1,828 to ~8,819), a hallmark of rapidly urbanising municipalities. The forecasting model should treat population and tap count as separate independent variables.
              </div>
            </section>
            {/* ── SECTION 6: HEATMAP ── */}
            <section className="section">
              <div className="section-label">
                Heatmap — Ward × Month Average Consumption (m³)
              </div>
              <div className="chart-card">
                <div className="chart-card-header">
                  <div className="chart-title">
                    Monthly Consumption Intensity by Ward (Average across 2072–2082 BS)
                  </div>
                  <div className="chart-desc">
                    Cell colour intensity is proportional to average consumption — darker blue = higher demand. Hover for details.
                  </div>
                </div>
                <div className="hm-scroll">
                  <table className="heatmap" id="heatmap-table" />
                </div>
                <div className="hm-legend">
                  <span>
                    Low
                  </span>
                  <div className="hm-scale" />
                  <span>
                    High
                  </span>
                  <span style={{ 'marginLeft': '8px', 'fontSize': '10px'}}>
                    Values in m³ (K = thousands)
                  </span>
                </div>
                <div className="interp" style={{ 'marginTop': '12px' }}>
                  <strong>
                    Interpretation:
                  </strong>
                  The heatmap confirms two key findings: (1)
                  <strong>
                    Wards 5, 6, and 7
                  </strong>
                  dominate demand across every month, forming a persistent high-consumption cluster; (2)
                  <strong>
                    Baisakh–Jestha
                  </strong>
                  rows are consistently darkest, confirming pre-monsoon seasonal peaks. The relative uniformity within high-consumption wards across months suggests demand in these wards is driven by base infrastructure (taps), not seasonality alone, while lower-consumption wards (1, 2, 9) show proportionally larger seasonal fluctuations.
                </div>
              </div>
            </section>
            {/* ── SECTION 7: CORRELATION ── */}
            <section className="section">
              <div className="section-label">
                Correlation Analysis
              </div>
              <div className="grid-2">
                <div className="chart-card">
                  <div className="chart-card-header">
                    <div className="chart-title">
                      Pearson Correlation Matrix
                    </div>
                    <div className="chart-desc">
                      Blue intensity = strength of positive correlation. Values range from −1 (negative) to +1 (perfect positive).
                    </div>
                  </div>
                  <div className="corr-matrix" id="corr-matrix" />
                  <div style={{ 'marginTop': '12px', 'display': 'flex', 'gap': '8px', 'flexWrap': 'wrap' }}>
                    <span className="finding-tag tag-blue">
                      Taps↔Demand: r=0.97 ✦ Very Strong
                    </span>
                    <span className="finding-tag tag-orange">
                      Population↔Demand: r=0.31 ✦ Moderate
                    </span>
                    <span className="finding-tag tag-purple">
                      Holidays↔Demand: r=0.06 ✦ Negligible
                    </span>
                  </div>
                </div>
                <div className="chart-card">
                  <div className="chart-card-header">
                    <div className="chart-title">
                      Scatter Plot: Tap Connections vs Water Consumption
                    </div>
                    <div className="chart-desc">
                      Each point = one ward-month observation. Near-linear relationship confirms r = 0.97.
                    </div>
                  </div>
                  <div style={{ 'position': 'relative', 'height': '260px' }}>
                    <canvas id="c6" />
                  </div>
                </div>
              </div>
              <div className="interp">
                <strong>
                  Interpretation:
                </strong>
                The dominant finding is the
                <strong>
                  near-perfect correlation between tap connections and water consumption (r = 0.97)
                </strong>
                . This implies that infrastructure coverage — not population size or seasonal holidays — is the primary determinant of demand in Urlabari Municipality. For the ML forecasting models (ANN, SVR, Random Forest, LSTM),
                <em>
                  number of taps
                </em>
                should be the lead independent variable. Population has a moderate relationship (r = 0.31), partly mediated through tap coverage. Public holidays are a negligible predictor (r = 0.06) and may be excluded from parsimonious models.
              </div>
            </section>
            {/* ── SECTION 8: STATS TABLE ── */}
            <section className="section">
              <div className="section-label">
                Descriptive Statistics Summary
              </div>
              <div className="chart-card">
                <div className="chart-card-header">
                  <div className="chart-title">
                    Univariate Statistics for All Variables (n = 1,152 ward-month records)
                  </div>
                  <div className="chart-desc">
                    Note the high standard deviation in consumption (CV ≈ 1.05) and taps (CV ≈ 0.98), indicating strong inter-ward heterogeneity.
                  </div>
                </div>
                <div style={{ 'overflowX': 'auto' }}>
                  <table className="stats-table">
                    <thead>
                      <tr>
                        <th>
                          Statistic
                        </th>
                        <th>
                          Population (persons)
                        </th>
                        <th>
                          Holidays / month
                        </th>
                        <th>
                          No. of Taps
                        </th>
                        <th>
                          Consumption (m³)
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>
                          Count (n)
                        </td>
                        <td>
                          1,152
                        </td>
                        <td>
                          1,152
                        </td>
                        <td>
                          1,152
                        </td>
                        <td>
                          1,152
                        </td>
                      </tr>
                      <tr>
                        <td>
                          Mean (x̄)
                        </td>
                        <td>
                          7,882
                        </td>
                        <td>
                          6.62
                        </td>
                        <td>
                          565
                        </td>
                        <td>
                          10,982
                        </td>
                      </tr>
                      <tr>
                        <td>
                          Std Deviation (σ)
                        </td>
                        <td>
                          1,798
                        </td>
                        <td>
                          2.14
                        </td>
                        <td>
                          553
                        </td>
                        <td>
                          11,542
                        </td>
                      </tr>
                      <tr>
                        <td>
                          Coeff. of Variation
                        </td>
                        <td>
                          0.23
                        </td>
                        <td>
                          0.32
                        </td>
                        <td>
                          0.98
                        </td>
                        <td>
                          1.05
                        </td>
                      </tr>
                      <tr>
                        <td>
                          Minimum
                        </td>
                        <td>
                          4,288
                        </td>
                        <td>
                          4
                        </td>
                        <td>
                          0
                        </td>
                        <td>
                          0
                        </td>
                      </tr>
                      <tr>
                        <td>
                          25th Percentile (Q1)
                        </td>
                        <td>
                          6,624
                        </td>
                        <td>
                          5
                        </td>
                        <td>
                          2
                        </td>
                        <td>
                          22
                        </td>
                      </tr>
                      <tr>
                        <td>
                          Median (Q2)
                        </td>
                        <td>
                          7,789
                        </td>
                        <td>
                          6
                        </td>
                        <td>
                          520
                        </td>
                        <td>
                          7,872
                        </td>
                      </tr>
                      <tr>
                        <td>
                          75th Percentile (Q3)
                        </td>
                        <td>
                          9,059
                        </td>
                        <td>
                          7
                        </td>
                        <td>
                          961
                        </td>
                        <td>
                          20,339
                        </td>
                      </tr>
                      <tr>
                        <td>
                          Maximum
                        </td>
                        <td>
                          12,749
                        </td>
                        <td>
                          14
                        </td>
                        <td>
                          2,072
                        </td>
                        <td>
                          48,548
                        </td>
                      </tr>
                      <tr>
                        <td>
                          Skewness (approx.)
                        </td>
                        <td>
                          +0.21
                        </td>
                        <td>
                          +0.81
                        </td>
                        <td>
                          +0.54
                        </td>
                        <td>
                          +1.13
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div className="interp" style={{ 'marginTop': '12px' }}>
                  <strong>
                    Interpretation:
                  </strong>
                  The high coefficient of variation for consumption (CV = 1.05) and taps (CV = 0.98) confirms extreme inter-ward variability — essential context for any forecasting model. The
                  <strong>
                    large gap between median (7,872 m³) and mean (10,982 m³)
                  </strong>
                  signals right-skew driven by a few high-consuming wards (4–7). Positive skewness (1.13) in consumption suggests log-transformation may improve model performance. The IQR (Q3–Q1 = 20,317 m³) is very wide, warranting
                  <strong>
                    ward-level stratified modelling
                  </strong>
                  rather than a single pooled model for accurate predictions.
                </div>
              </div>
            </section>
            {/* ── SECTION 9: KEY FINDINGS ── */}
            <section className="section">
              <div className="section-label">
                Key Findings & Research Implications
              </div>
              <div style={{ 'display': 'grid', 'gridTemplateColumns': 'repeat(auto-fit,minmax(280px,1fr))', 'gap': '14px' }}>
                <div className="chart-card" style={{ 'borderLeft': '3px solid var(--accent)' }}>
                  <div style={{ 'fontSize': '11px', 'color': 'var(--accent)', 'letterSpacing': '0.08em', 'marginBottom': '8px' }}>
                    FINDING 01 · DEMAND GROWTH
                  </div>
                  <div style={{ 'fontSize': '14px', 'fontWeight': '500', 'marginBottom': '6px' }}>
                    4.3× consumption increase over a decade
                  </div>
                  <div style={{ 'fontSize': '12px', 'color': 'var(--ink2)', 'lineHeight': '1.6' }}>
                    From 432,701 m³ (2072) to 1,863,504 m³ (2081 BS), the trajectory demands immediate infrastructure planning to prevent supply deficits by 2085–2090 BS.
                  </div>
                </div>
                <div className="chart-card" style={{ 'borderLeft': '3px solid var(--accent2)' }}>
                  <div style={{ 'fontSize': '11px', 'color': 'var(--accent2)', 'letterSpacing': '0.08em', 'marginBottom': '8px' }}>
                    FINDING 02 · KEY PREDICTOR
                  </div>
                  <div style={{ 'fontSize': '14px', 'fontWeight': '500', 'marginBottom': '6px' }}>
                    Tap connections explain 93.5% of demand variance
                  </div>
                  <div style={{ 'fontSize': '12px', 'color': 'var(--ink2)', 'lineHeight': '1.6' }}>
                    r = 0.97 correlation makes tap count the dominant input feature for ML models. Infrastructure planning decisions directly translate into future demand scenarios.
                  </div>
                </div>
                <div className="chart-card" style={{ 'borderLeft': '3px solid var(--accent3)' }}>
                  <div style={{ 'fontSize': '11px', 'color': 'var(--accent3)', 'letterSpacing': '0.08em', 'marginBottom': '8px' }}>
                    FINDING 03 · SEASONALITY
                  </div>
                  <div style={{ 'fontSize': '14px', 'fontWeight': '500', 'marginBottom': '6px' }}>
                    Pre-monsoon peak demand 30% above winter trough
                  </div>
                  <div style={{ 'fontSize': '12px', 'color': 'var(--ink2)', 'lineHeight': '1.6' }}>
                    Jestha–Ashar (May–July) consistently peak while Mangsir–Poush trough. Models must incorporate a seasonal component to avoid systematic bias in predictions.
                  </div>
                </div>
                <div className="chart-card" style={{ 'borderLeft': '3px solid var(--accent4)' }}>
                  <div style={{ 'fontSize': '11px', 'color': 'var(--accent4)', 'letterSpacing': '0.08em', 'marginBottom': '8px' }}>
                    FINDING 04 · SPATIAL EQUITY
                  </div>
                  <div style={{ 'fontSize': '14px', 'fontWeight': '500', 'marginBottom': '6px' }}>
                    Ward 2 severely under-served; Wards 5–7 over-indexed
                  </div>
                  <div style={{ 'fontSize': '12px', 'color': 'var(--ink2)', 'lineHeight': '1.6' }}>
                    Per-capita disparity ranging from 39 to 3,536 L/person/month indicates deeply unequal service delivery. Policy must prioritise Ward 2 for infrastructure investment.
                  </div>
                </div>
                <div className="chart-card" style={{ 'borderLeft': '3px solid #888' }}>
                  <div style={{ 'fontSize': '11px', 'color': 'var(--ink3)', 'letterSpacing': '0.08em', 'marginBottom': '8px' }}>
                    FINDING 05 · ML MODEL GUIDANCE
                  </div>
                  <div style={{ 'fontSize': '14px', 'fontWeight': '500', 'marginBottom': '6px' }}>
                    Recommended model inputs & architecture
                  </div>
                  <div style={{ 'fontSize': '12px', 'color': 'var(--ink2)', 'lineHeight': '1.6' }}>
                    Lead features: No. of Taps, Population, Month (seasonal encoding). Consider stratified ward-level models or panel data approach. Baseline: MLR → Random Forest → LSTM for temporal autocorrelation capture.
                  </div>
                </div>
                <div className="chart-card" style={{ 'borderLeft': '3px solid #888' }}>
                  <div style={{ 'fontSize': '11px', 'color': 'var(--ink3)', 'letterSpacing': '0.08em', 'marginBottom': '8px' }}>
                    FINDING 06 · DATA QUALITY
                  </div>
                  <div style={{ 'fontSize': '14px', 'fontWeight': '500', 'marginBottom': '6px' }}>
                    Clean dataset; high-CV variables need transformation
                  </div>
                  <div style={{ 'fontSize': '12px', 'color': 'var(--ink2)', 'lineHeight': '1.6' }}>
                    Zero missing values across 1,152 records. Right-skewed distribution (skewness = 1.13) in consumption suggests log-transformation before linear model fitting. Train/test split recommended: 2072–2079 training, 2080–2082 testing.
                  </div>
                </div>
              </div>
            </section>
          </div>
          {/* /container */}
          <footer className="footer">
            <div>
              Urlabari Municipality · Water Consumption Pattern Assessment & ML-based Demand Forecasting
            </div>
            <div>
              Graduate Thesis · Department of Construction Management · Mid-Term Presentation
            </div>
            <div style={{ 'marginTop': '0.5rem', 'opacity': '0.4' }}>
              Data: 2072–2082 BS · 9 Wards · 1,152 Observations · Generated for academic research purposes
            </div>
          </footer>
      


        </>
    );
};
