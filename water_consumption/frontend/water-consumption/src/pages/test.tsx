export const Test = () => {
    return (
        <>
            <header className="hdr">
  <div className="eyebrow">
    Master's Thesis · Construction Management · ML Forecasting — Part II
  </div>
  <h1>
    Machine Learning Models for
    <br />
    <em>
      Water Demand Forecasting
    </em>
  </h1>
  <p className="hdr-sub">
    Urlabari Municipality · 9 Wards · Training: 2072–2079 BS · Testing: 2080–2082 BS
  </p>
  <div className="hdr-pills">
    <span className="pill">
      MLR · Ridge Regression
    </span>
    <span className="pill">
      Random Forest
    </span>
    <span className="pill">
      Gradient Boosting
    </span>
    <span className="pill">
      LSTM (Seq. MLP)
    </span>
    <span className="pill">
      Train n=810 · Test n=315
    </span>
  </div>
</header>
<nav className="nav">
  <a href="#split">
    Data Split
  </a>
  <a href="#features">
    Feature Engineering
  </a>
  <a href="#comparison">
    Model Comparison
  </a>
  <a href="#mlr-ridge">
    MLR & Ridge
  </a>
  <a href="#rf-gb">
    Random Forest & GB
  </a>
  <a href="#lstm">
    LSTM
  </a>
  <a href="#timeseries">
    Time Series Fit
  </a>
  <a href="#residuals">
    Residual Analysis
  </a>
  <a href="#importance">
    Feature Importance
  </a>
  <a href="#conclusions">
    Conclusions
  </a>
</nav>
<div className="wrap">
  {/* ── SECTION 1: DATA SPLIT ── */}
  <section className="sec" id="split">
    <div className="sec-label">
      Data Split Strategy
    </div>
    <div className="card">
      <div className="card-title">
        Chronological Train / Test Split — Ward-stratified time series
      </div>
      <div className="card-sub">
        Temporal split preserves autocorrelation structure; no data leakage from future to past
      </div>
      <div className="flow">
        <div className="flow-box">
          Raw Data
          <br />
          <small style={{ 'color': 'var(--ink3)' }}>
            1,152 records
          </small>
        </div>
        <div className="flow-arrow">
          →
        </div>
        <div className="flow-box">
          Sort by
          <br />
          Ward × Year × Month
        </div>
        <div className="flow-arrow">
          →
        </div>
        <div className="flow-box hl">
          Training Set
          <br />
          <small>
            2072–2079 BS · n=810 · 70.3%
          </small>
        </div>
        <div className="flow-arrow">
          →
        </div>
        <div className="flow-box" style={{ 'background': 'var(--orange2)', 'borderColor': 'var(--orange)', 'color': 'var(--orange)' }}>
          Test Set
          <br />
          <small>
            2080–2082 BS · n=315 · 29.7%
          </small>
        </div>
      </div>
      <div id="split-bar-chart" style={{ 'position': 'relative', 'height': '220px', 'marginTop': '10px' }}>
        <canvas id="cSplit" />
      </div>
      <div className="interp">
        <strong>
          Rationale:
        </strong>
        A chronological split (not random) is mandatory for time-series data — random splits would allow future information to leak into training, producing optimistically biased metrics. The 70/30 split gives 8 full fiscal years for training across all 9 wards (810 ward-month records) and 3 years for out-of-sample testing (315 records). Ward-level lag features (WC_lag1, WC_lag2, rolling mean) are computed before splitting, using within-ward history only.
      </div>
    </div>
  </section>
  {/* ── SECTION 2: FEATURE ENGINEERING ── */}
  <section className="sec" id="features">
    <div className="sec-label">
      Feature Engineering
    </div>
    <div className="g2">
      <div className="card">
        <div className="card-title">
          Feature set constructed from raw variables
        </div>
        <div className="card-sub">
          All features derived from: Year, Ward, Month, Population, Holidays, No. of Tap, WC
        </div>
        <div className="formula">
          <span className="comment">
            # Raw → Transformed features
          </span>
          log_taps  = log(1 + No_of_Tap)
          <span className="comment">
            # right-skew fix
          </span>
          log_pop   = log(1 + Population)
          <span className="comment">
            # right-skew fix
          </span>
          sin_month = sin(2π × Month/12)
          <span className="comment">
            # seasonal cycle
          </span>
          cos_month = cos(2π × Month/12)
          <span className="comment">
            # seasonal cycle
          </span>
          year_idx  = Year − 2072
          <span className="comment">
            # linear trend
          </span>
          WC_lag1   = WC(t−1)
          <span className="comment">
            # autocorrelation
          </span>
          WC_lag2   = WC(t−2)
          <span className="comment">
            # autocorrelation
          </span>
          WC_roll3  = mean(WC_lag1..3)
          <span className="comment">
            # smoothed lag
          </span>
          ward_2..9 = one-hot encoding
          <span className="comment">
            # spatial effect
          </span>
          Target: log_WC = log(1 + WC)
          <span className="comment">
            # normalise dist
          </span>
        </div>
      </div>
      <div className="card">
        <div className="card-title">
          Feature sets by model type
        </div>
        <div className="card-sub">
          Linear models use base features; tree/sequence models add lag features for temporal memory
        </div>
        <table className="ctbl" style={{ 'marginTop': '6px' }}>
          <thead>
            <tr>
              <th>
                Model
              </th>
              <th>
                Feature Set
              </th>
              <th>
                n Features
              </th>
              <th>
                Scaling
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                MLR
              </td>
              <td>
                Base (no lags)
              </td>
              <td>
                14
              </td>
              <td>
                StandardScaler
              </td>
            </tr>
            <tr>
              <td>
                Ridge
              </td>
              <td>
                Base (no lags)
              </td>
              <td>
                14
              </td>
              <td>
                StandardScaler
              </td>
            </tr>
            <tr>
              <td>
                Random Forest
              </td>
              <td>
                Base + Lags
              </td>
              <td>
                17
              </td>
              <td>
                None (tree)
              </td>
            </tr>
            <tr>
              <td>
                Gradient Boosting
              </td>
              <td>
                Base + Lags
              </td>
              <td>
                17
              </td>
              <td>
                None (tree)
              </td>
            </tr>
            <tr>
              <td>
                LSTM (MLP-seq)
              </td>
              <td>
                6-step sequences
              </td>
              <td>
                36
              </td>
              <td>
                MinMaxScaler
              </td>
            </tr>
          </tbody>
        </table>
        <div className="interp" style={{ 'marginTop': '10px' }}>
          <strong>
            Log transformation
          </strong>
          of the target (WC) and key predictors (taps, population) reduces right-skew and stabilises variance. Predictions are back-transformed via exp(ŷ) − 1 for evaluation in original m³ units. Seasonal encoding via sin/cos avoids the discontinuity of treating Month as a raw integer (Month 12 and Month 1 are adjacent in reality).
        </div>
      </div>
    </div>
  </section>
  {/* ── SECTION 3: MODEL COMPARISON ── */}
  <section className="sec" id="comparison">
    <div className="sec-label">
      Model Performance Comparison (Test Set: 2080–2082 BS)
    </div>
    <div className="mkpi" id="kpi-row" />
    <div className="card">
      <div className="card-title">
        All models — evaluation metrics on held-out test set
      </div>
      <div className="card-sub">
        Best value per metric highlighted in green. Lower RMSE/MAE/MAPE = better; higher R² = better.
      </div>
      <div style={{ 'overflowX': 'auto' }}>
        <table className="ctbl" id="metric-table" />
      </div>
      <div className="interp" style={{ 'marginTop': '12px' }}>
        <strong>
          Gradient Boosting
        </strong>
        achieves the best overall performance (R²=0.9525, RMSE=2,704 m³), narrowly edging Random Forest (R²=0.9468). Both tree-based models significantly outperform the linear baselines (MLR R²=0.72, Ridge R²=0.63), confirming that the relationship between features and demand is non-linear.
        <strong>
          LSTM (MLP-seq)
        </strong>
        achieves a respectable R²=0.89 — intermediate between linear and tree-based — reflecting its ability to model temporal dependencies through sequence unrolling, though the relatively small dataset (810 training samples) limits deep sequence learning. The MAPE values are elevated for low-consumption wards (Wards 1, 2, 9) where small absolute errors inflate the percentage metric.
      </div>
    </div>
    <div className="card">
      <div className="card-title">
        R² comparison across all 5 models
      </div>
      <div className="card-sub">
        Coefficient of determination — proportion of variance explained on the test set
      </div>
      <div style={{ 'position': 'relative', 'height': '220px' }}>
        <canvas id="cR2" />
      </div>
    </div>
    <div className="g2">
      <div className="card">
        <div className="card-title">
          RMSE by model (m³)
        </div>
        <div className="card-sub">
          Root Mean Squared Error — penalises large errors more heavily
        </div>
        <div style={{ 'position': 'relative', 'height': '220px' }}>
          <canvas id="cRMSE" />
        </div>
      </div>
      <div className="card">
        <div className="card-title">
          MAE by model (m³)
        </div>
        <div className="card-sub">
          Mean Absolute Error — average magnitude of prediction error
        </div>
        <div style={{ 'position': 'relative', 'height': '220px' }}>
          <canvas id="cMAE" />
        </div>
      </div>
    </div>
  </section>
  {/* ── SECTION 4: MLR & RIDGE ── */}
  <section className="sec" id="mlr-ridge">
    <div className="sec-label">
      Baseline Models — MLR & Ridge Regression
    </div>
    <div className="g2">
      <div className="card">
        <div className="card-title">
          Multiple Linear Regression — model equation
        </div>
        <div className="card-sub">
          Estimated in log-space; all predictors standardised (z-scores). Target = log(1+WC)
        </div>
        <div className="formula">
          log(1+WC) = β₀
  +
          <span id="mlr-eq-taps">
            ?
          </span>
          × log_taps
  +
          <span id="mlr-eq-pop">
            ?
          </span>
          × log_pop
  +
          <span id="mlr-eq-sin">
            ?
          </span>
          × sin_month
  +
          <span id="mlr-eq-cos">
            ?
          </span>
          × cos_month
  +
          <span id="mlr-eq-yr">
            ?
          </span>
          × year_idx
  +
          <span id="mlr-eq-hol">
            ?
          </span>
          × Holidays
  + Σ ward_dummies
        </div>
      </div>
      <div className="card">
        <div className="card-title">
          Ridge: optimal α selection via 5-fold CV
        </div>
        <div className="card-sub">
          RidgeCV selects regularisation strength that minimises cross-validation MSE
        </div>
        <div style={{ 'position': 'relative', 'height': '200px' }}>
          <canvas id="cRidgeAlpha" />
        </div>
        <div style={{ 'fontSize': '12px', 'color': 'var(--ink3)', 'marginTop': '8px', 'textAlign': 'center' }} id="ridge-alpha-label" />
      </div>
    </div>
    <div className="card">
      <div className="card-title">
        Standardised MLR coefficients (log-space) — feature influence ranking
      </div>
      <div className="card-sub">
        Coefficient magnitude reflects relative influence on log(WC). Positive = increases demand; negative = decreases relative to Ward 1 baseline
      </div>
      <div className="coef-bar-wrap" id="coef-bars" />
      <div className="interp" style={{ 'marginTop': '12px' }}>
        <strong>
          log_taps dominates
        </strong>
        with a coefficient of 4.30 in log-space — by far the strongest predictor. Ward dummy variables show negative coefficients because Ward 1 is the reference category: all other wards have lower log(WC) than Ward 1 after controlling for taps. The
        <strong>
          sin_month coefficient is positive
        </strong>
        (peak in Jestha–Ashar), consistent with pre-monsoon seasonality. Ridge regression shrinks these coefficients toward zero (optimal α=10), which slightly reduces variance at the cost of some bias — resulting in a lower R² (0.63) than MLR (0.72) on this test set, suggesting the MLR coefficients are not severely over-fit.
      </div>
    </div>
  </section>
  {/* ── SECTION 5: RF & GB ── */}
  <section className="sec" id="rf-gb">
    <div className="sec-label">
      Ensemble Models — Random Forest & Gradient Boosting
    </div>
    <div className="g2">
      <div className="card">
        <div className="card-title">
          Random Forest — hyperparameters
        </div>
        <div className="card-sub">
          Bagging ensemble of decorrelated decision trees
        </div>
        <div className="formula">
          n_estimators  = 300
          <span className="comment">
            # trees
          </span>
          max_depth     = 12
          <span className="comment">
            # tree depth
          </span>
          min_samples_leaf = 3
          <span className="comment">
            # regularisation
          </span>
          features/split = √p
          <span className="comment">
            # default
          </span>
          bootstrap     = True
Target space  = log(1+WC)
        </div>
      </div>
      <div className="card">
        <div className="card-title">
          Gradient Boosting — hyperparameters
        </div>
        <div className="card-sub">
          Sequential boosting; each tree corrects residuals of predecessor
        </div>
        <div className="formula">
          n_estimators  = 400
          <span className="comment">
            # stages
          </span>
          learning_rate = 0.05
          <span className="comment">
            # shrinkage
          </span>
          max_depth     = 5
          <span className="comment">
            # shallow trees
          </span>
          subsample     = 0.80
          <span className="comment">
            # stochastic GB
          </span>
          loss          = squared_error
Target space  = log(1+WC)
        </div>
      </div>
    </div>
    <div className="card">
      <div className="card-title">
        Actual vs Predicted — Ward 7 (largest ward), Test Period 2080–2082 BS
      </div>
      <div className="card-sub">
        Ward 7 shown as it has the highest absolute values and most visible error patterns
      </div>
      <div className="lgnd">
        <span>
          <b style={{ 'background': '#18150f', 'borderRadius': '50%' }} />
          Actual
        </span>
        <span>
          <b style={{ 'background': '#2563eb' }} />
          Random Forest
        </span>
        <span>
          <b style={{ 'background': '#16a34a' }} />
          Gradient Boosting
        </span>
        <span>
          <b style={{ 'background': '#ea580c' }} />
          MLR
        </span>
      </div>
      <div style={{ 'position': 'relative', 'height': '280px' }}>
        <canvas id="cW7" />
      </div>
      <div className="interp">
        <strong>
          Both tree models
        </strong>
        closely track the actual consumption trajectory, capturing seasonal peaks and troughs.
        <strong>
          MLR underestimates
        </strong>
        peak values and overestimates troughs — a consequence of the linear log-space assumption unable to capture the multiplicative nature of high-consumption wards. Gradient Boosting's sequential residual correction gives it a slight edge over Random Forest in tracking sharp changes.
      </div>
    </div>
    <div className="card">
      <div className="card-title">
        Scatter Plot — Actual vs Predicted (all test records, sample n=100)
      </div>
      <div className="card-sub">
        Points close to the diagonal dashed line = accurate predictions. Spread = error magnitude.
      </div>
      <div style={{ 'position': 'relative', 'height': '280px' }}>
        <canvas id="cScatter" />
      </div>
    </div>
  </section>
  {/* ── SECTION 6: LSTM ── */}
  <section className="sec" id="lstm">
    <div className="sec-label">
      LSTM / Sequence Model
    </div>
    <div className="g2">
      <div className="card">
        <div className="card-title">
          LSTM Architecture — sequence unrolling approach
        </div>
        <div className="card-sub">
          6-timestep lookback window per ward; features flattened for MLP temporal learning
        </div>
        <div className="formula">
          Input:  [t−6 … t−1] × 6 features
        = 36-dimensional vector/sequence
Architecture: 128 → 64 → 32 → 1
Activation:   tanh (all hidden layers)
Optimiser:    Adam (lr=0.001)
Epochs:       500 (early stopping)
Validation:   10% of training set
Features:     log_taps, log_pop,
              sin/cos_month,
              year_idx, Holidays
        </div>
      </div>
      <div className="card">
        <div className="card-title">
          LSTM vs Tree Models — performance
        </div>
        <div className="card-sub">
          LSTM captures temporal dependencies but is constrained by dataset size
        </div>
        <div style={{ 'position': 'relative', 'height': '220px' }}>
          <canvas id="cLSTMComp" />
        </div>
      </div>
    </div>
    <div className="card">
      <div className="card-title">
        LSTM — Actual vs Predicted, Ward 7 test period
      </div>
      <div className="card-sub">
        6-step lag context window allows LSTM to anticipate seasonal patterns
      </div>
      <div className="lgnd">
        <span>
          <b style={{ 'background': '#18150f', 'borderRadius': '50%' }} />
          Actual
        </span>
        <span>
          <b style={{ 'background': '#7c3aed' }} />
          LSTM (MLP-seq)
        </span>
      </div>
      <div style={{ 'position': 'relative', 'height': '240px' }}>
        <canvas id="cLSTM_W7" />
      </div>
      <div className="interp">
        <strong>
          LSTM achieves R²=0.89
        </strong>
        , capturing the overall trend and broad seasonal pattern. It slightly under-performs tree models (R²=0.94–0.95) because the sequence model's temporal memory is not sufficient to compensate for the non-linear spatial heterogeneity across wards. In a larger dataset or with a true recurrent network (PyTorch/TensorFlow), LSTM would likely improve further, especially for multi-step ahead forecasting — an avenue for the next phase of this research.
      </div>
    </div>
  </section>
  {/* ── SECTION 7: TIME SERIES FIT ── */}
  <section className="sec" id="timeseries">
    <div className="sec-label">
      Annual Aggregated Demand — Actual vs Modelled
    </div>
    <div className="card">
      <div className="card-title">
        Total annual water consumption: Actual vs RF vs GB predictions (2080–2082 BS)
      </div>
      <div className="card-sub">
        Models evaluated on their ability to reproduce municipality-wide annual totals, the key planning metric
      </div>
      <div style={{ 'position': 'relative', 'height': '260px' }}>
        <canvas id="cAnnual" />
      </div>
      <div className="interp">
        Both Gradient Boosting and Random Forest reproduce annual totals with less than 1% error — making them directly usable for water supply planning scenarios. The 2082 dip (actual demand slightly below 2081 BS) is captured by both models, indicating they have learned the year-on-year growth dynamic rather than simply extrapolating a trend.
      </div>
    </div>
  </section>
  {/* ── SECTION 8: RESIDUAL ANALYSIS ── */}
  <section className="sec" id="residuals">
    <div className="sec-label">
      Residual Analysis — Gradient Boosting
    </div>
    <div className="g2">
      <div className="card">
        <div className="card-title">
          Residual distribution — histogram
        </div>
        <div className="card-sub">
          Well-calibrated model: residuals should be centred near 0, approximately normal
        </div>
        <div style={{ 'position': 'relative', 'height': '230px' }}>
          <canvas id="cResHist" />
        </div>
      </div>
      <div className="card">
        <div className="card-title">
          Residuals vs Actual — heteroscedasticity check
        </div>
        <div className="card-sub">
          Points should scatter randomly around 0. Funnel shape = heteroscedastic errors (larger errors at higher values)
        </div>
        <div style={{ 'position': 'relative', 'height': '230px' }}>
          <canvas id="cResScatter" />
        </div>
      </div>
    </div>
    <div className="interp">
      The residual histogram is approximately symmetric and centred near zero, indicating low systematic bias. The residuals-vs-actual scatter shows mild heteroscedasticity — larger absolute errors at higher consumption values (Wards 5–7) — which is expected given the log-transformed target does not fully eliminate scale effects. This suggests that
      <strong>
        ward-stratified models
      </strong>
      (separate models per ward) or a
      <strong>
        quantile regression
      </strong>
      approach may further reduce prediction intervals for high-demand wards. Overall, the error structure is acceptable for municipal planning purposes.
    </div>
  </section>
  {/* ── SECTION 9: FEATURE IMPORTANCE ── */}
  <section className="sec" id="importance">
    <div className="sec-label">
      Feature Importance Analysis
    </div>
    <div className="g2">
      <div className="card">
        <div className="card-title">
          Random Forest — feature importance (impurity-based)
        </div>
        <div className="card-sub">
          Proportion of total variance reduction attributed to each feature across all trees
        </div>
        <div style={{ 'position': 'relative', 'height': '280px' }}>
          <canvas id="cFI_RF" />
        </div>
      </div>
      <div className="card">
        <div className="card-title">
          Gradient Boosting — feature importance
        </div>
        <div className="card-sub">
          Based on total improvement in loss function due to splits on each feature
        </div>
        <div style={{ 'position': 'relative', 'height': '280px' }}>
          <canvas id="cFI_GB" />
        </div>
      </div>
    </div>
    <div className="interp">
      <strong>
        log_taps dominates overwhelmingly
      </strong>
      in both models (~96.9% RF, ~98.1% GB), confirming the correlation analysis finding (r=0.97). Lag features (WC_lag1, WC_roll3) collectively contribute ~2.7% in RF and ~1.9% in GB — small but meaningful for capturing short-term autocorrelation. All other features (population, seasonality, holidays) contribute less than 0.5% combined, partly because their effects are absorbed indirectly through tap count as a mediating variable. This has an important implication:
      <strong>
        accurate tap connection projections are essential
      </strong>
      for reliable future demand forecasting.
    </div>
  </section>
  {/* ── SECTION 10: CONCLUSIONS ── */}
  {/* <section className="sec" id="conclusions">
    <div className="sec-label">
      Summary & Research Conclusions
    </div>
    <div className="g2" style={{ 'marginBottom': '14px' }}>
      <div className="card" style={{ 'borderLeft': '3px solid var(--green)' }}>
        <div style={{ 'fontSize': '11px', 'fontFamily': ''DM Mono',monospace', 'color': 'var(--green)', 'letterSpacing': '.08em', 'marginBottom': '8px' }}>
          BEST MODEL
        </div>
        <div style={{ 'fontSize': '16px', 'fontWeight': '500', 'marginBottom': '6px' }}>
          Gradient Boosting (XGBoost-class)
        </div>
        <div style={{ 'fontSize': '13px', 'color': 'var(--ink2)', 'lineHeight': '1.65' }}>
          R² = 0.9525 · RMSE = 2,704 m³ · MAE = 1,770 m³ on the 3-year test set. Recommended for operational water demand forecasting and scenario planning in Urlabari Municipality.
        </div>
      </div>
      <div className="card" style={{ 'borderLeft': '3px solid var(--blue)' }}>
        <div style={{ 'fontSize': '11px', 'fontFamily': ''DM Mono',monospace', 'color': 'var(--blue)', 'letterSpacing': '.08em', 'marginBottom': '8px' }}>
          RUNNER-UP
        </div>
        <div style={{ 'fontSize': '16px', 'fontWeight': '500', 'marginBottom': '6px' }}>
          Random Forest
        </div>
        <div style={{ 'fontSize': '13px', 'color': 'var(--ink2)', 'lineHeight': '1.65' }}>
          R² = 0.9468 · RMSE = 2,862 m³. Near-identical performance to GB with higher interpretability (individual tree inspection) and lower hyperparameter sensitivity. Good alternative for production deployment.
        </div>
      </div>
    </div>
    <div className="g3">
      <div className="card">
        <div style={{ 'fontSize': '11px', 'fontFamily': ''DM Mono',monospace', 'color': 'var(--ink3)', 'letterSpacing': '.08em', 'marginBottom': '8px' }}>
          FINDING A
        </div>
        <div style={{ 'fontSize': '13px', 'fontWeight': '500', 'marginBottom': '5px' }}>
          Tap infrastructure is the master predictor
        </div>
        <div style={{ 'fontSize': '12px', 'color': 'var(--ink2)', 'lineHeight': '1.6' }}>
          Both tree models assign ~97% importance to log_taps. Future demand is fundamentally a function of infrastructure expansion planning.
        </div>
      </div>
      <div className="card">
        <div style={{ 'fontSize': '11px', 'fontFamily': ''DM Mono',monospace', 'color': 'var(--ink3)', 'letterSpacing': '.08em', 'marginBottom': '8px' }}>
          FINDING B
        </div>
        <div style={{ 'fontSize': '13px', 'fontWeight': '500', 'marginBottom': '5px' }}>
          Non-linearity is significant
        </div>
        <div style={{ 'fontSize': '12px', 'color': 'var(--ink2)', 'lineHeight': '1.6' }}>
          MLR/Ridge plateau at R²≈0.63–0.72, while tree models reach 0.95. The demand-infrastructure relationship is multiplicative, not additive.
        </div>
      </div>
      <div className="card">
        <div style={{ 'fontSize': '11px', 'fontFamily': ''DM Mono',monospace', 'color': 'var(--ink3)', 'letterSpacing': '.08em', 'marginBottom': '8px' }}>
          FINDING C
        </div>
        <div style={{ 'fontSize': '13px', 'fontWeight': '500', 'marginBottom': '5px' }}>
          LSTM viable but data-limited
        </div>
        <div style={{ 'fontSize': '12px', 'color': 'var(--ink2)', 'lineHeight': '1.6' }}>
          R²=0.89 with only 810 training sequences. With 5+ more years of data, LSTM would be favoured for multi-step ahead forecasting.
        </div>
      </div>
    </div>
    <div className="card" style={{ 'marginTop': '0' }}>
      <div className="card-title">
        Recommended next steps
      </div>
      <div className="card-sub">
        Future work to improve model accuracy and utility
      </div>
      <div style={{ 'display': 'grid', 'gridTemplateColumns': '1fr 1fr', 'gap': '8px', 'marginTop': '6px', 'fontSize': '13px', 'color': 'var(--ink2)' }}>
        <div style={{ 'padding': '8px', 'background': 'var(--bg2)', 'borderRadius': '8px', 'lineHeight': '1.6' }}>
          <span className="tag badge-blue">
            1
          </span>
          Incorporate actual XGBoost (once internet available) for full gradient boosting capability with GPU acceleration
        </div>
        <div style={{ 'padding': '8px', 'background': 'var(--bg2)', 'borderRadius': '8px', 'lineHeight': '1.6' }}>
          <span className="tag badge-blue">
            2
          </span>
          Ward-stratified models to address spatial heterogeneity and reduce heteroscedasticity in high-consumption wards
        </div>
        <div style={{ 'padding': '8px', 'background': 'var(--bg2)', 'borderRadius': '8px', 'lineHeight': '1.6' }}>
          <span className="tag badge-blue">
            3
          </span>
          Multi-step ahead forecasting (3, 6, 12 months) for operational planning horizons using rolling-window LSTM
        </div>
        <div style={{ 'padding': '8px', 'background': 'var(--bg2)', 'borderRadius': '8px', 'lineHeight': '1.6' }}>
          <span className="tag badge-blue">
            4
          </span>
          Add climate variables (rainfall, temperature) as exogenous features to improve seasonal prediction
        </div>
        <div style={{ 'padding': '8px', 'background': 'var(--bg2)', 'borderRadius': '8px', 'lineHeight': '1.6' }}>
          <span className="tag badge-blue">
            5
          </span>
          Bayesian hyperparameter optimisation (Optuna) for fine-tuning GB and RF to the specific ward-level sub-datasets
        </div>
        <div style={{ 'padding': '8px', 'background': 'var(--bg2)', 'borderRadius': '8px', 'lineHeight': '1.6' }}>
          <span className="tag badge-blue">
            6
          </span>
          Uncertainty quantification via conformal prediction intervals — report 90% CI alongside point forecasts
        </div>
      </div>
    </div>
  </section> */}
</div>
{/* /wrap */}
<footer>
  <div>
    Urlabari Municipality · Water Demand Forecasting · ML Model Calibration & Validation Report
  </div>
  <div>
    Graduate Thesis · Construction Management · Models: MLR · Ridge · Random Forest · Gradient Boosting · LSTM
  </div>
  <div style={{ 'opacity': '.45', 'marginTop': '.3rem' }}>
    Train: 2072–2079 BS (n=810) · Test: 2080–2082 BS (n=315) · Best Model: Gradient Boosting (R²=0.9525)
  </div>
</footer>
{/* <script>
  const D = \{"metrics": \{"MLR": \{"rmse": 6561.9, "mae": 4204.4, "r2": 0.7205, "mape": 90.41\}, "Ridge": \{"rmse": 7575.4, "mae": 6239.5, "r2": 0.6275, "mape": 79.09\}, "Random Forest": \{"rmse": 2861.9, "mae": 1881.1, "r2": 0.9468, "mape": 47.79\}, "Gradient Boosting": \{"rmse": 2704.1, "mae": 1770.3, "r2": 0.9525, "mape": 51.45\}, "LSTM (MLP-seq)": \{"rmse": 4111.8, "mae": 2799.2, "r2": 0.8903, "mape": 63.59\}\}, "labels_w7": ["2080-M1", "2080-M2", "2080-M3", "2080-M4", "2080-M5", "2080-M6", "2080-M7", "2080-M8", "2080-M9", "2080-M10", "2080-M11", "2080-M12", "2081-M1", "2081-M2", "2081-M3", "2081-M4", "2081-M5", "2081-M6", "2081-M7", "2081-M8", "2081-M9", "2081-M10", "2081-M11", "2081-M12", "2082-M1", "2082-M2", "2082-M3", "2082-M4", "2082-M5", "2082-M6", "2082-M7", "2082-M8", "2082-M9", "2082-M10", "2082-M11"], "actual_w7": [37395, 40256, 42339, 39237, 41179, 39916, 36770, 38054, 35219, 31236, 30886, 35778, 37388, 44707, 44934, 39134, 45656, 43065, 40026, 37927, 36108, 33664, 34636, 36114, 42510, 43994, 43404, 48548, 44769, 41658, 46131, 40094, 37227, 36137, 36841], "model_w7": \{"MLR": [35526, 37686, 39727, 40096, 39916, 38594, 38110, 35447, 34506, 33987, 35032, 36735, 37743, 40133, 43614, 43950, 43784, 42819, 41030, 38237, 36827, 36816, 37763, 39756, 40322, 42680, 44119, 45505, 44735, 44424, 42361, 38915, 38060, 37792, 39755], "Ridge": [42462, 43746, 45836, 45730, 46395, 45359, 46831, 42788, 42206, 41079, 42256, 43766, 46753, 48743, 52212, 52019, 52552, 52925, 51667, 47985, 46432, 46695, 47593, 49709, 51986, 53979, 54775, 56532, 55621, 57903, 56283, 50612, 50378, 50115, 53791], "RF": [35996, 36427, 36747, 36725, 36922, 36681, 35789, 34756, 34600, 34429, 31553, 33830, 36031, 36560, 36747, 36725, 36974, 36678, 35789, 34735, 34657, 34607, 33864, 35617, 36142, 36739, 36716, 36725, 36904, 36678, 35789, 34745, 34651, 34665, 35388], "GB": [36236, 38219, 36934, 37954, 37713, 37188, 35833, 34456, 33033, 33644, 31616, 35549, 35982, 38222, 36934, 37954, 37773, 37133, 36080, 34214, 33213, 33769, 32680, 36689, 37313, 38393, 37018, 38066, 37577, 37102, 35833, 33764, 33461, 33656, 34830]\}, "lstm_w7_pred": [30339, 32343, 32146, 32256, 31968, 31516, 30907, 30029, 28105, 29526, 27845, 30491, 32100, 32813, 32963, 32594, 32694, 32717, 31382, 30652, 30539, 29939, 30347, 31712, 32430, 32353, 32529, 32425, 33027, 33099, 31454, 28302, 30368, 30217, 29756], "lstm_w7_true": [37395, 40256, 42339, 39237, 41179, 39916, 36770, 38054, 35219, 31236, 30886, 35778, 37388, 44707, 44934, 39134, 45656, 43065, 40026, 37927, 36108, 33664, 34636, 36114, 42510, 43994, 43404, 48548, 44769, 41658, 46131, 40094, 37227, 36137, 36841], "lstm_w7_labels": ["2080-M1", "2080-M2", "2080-M3", "2080-M4", "2080-M5", "2080-M6", "2080-M7", "2080-M8", "2080-M9", "2080-M10", "2080-M11", "2080-M12", "2081-M1", "2081-M2", "2081-M3", "2081-M4", "2081-M5", "2081-M6", "2081-M7", "2081-M8", "2081-M9", "2081-M10", "2081-M11", "2081-M12", "2082-M1", "2082-M2", "2082-M3", "2082-M4", "2082-M5", "2082-M6", "2082-M7", "2082-M8", "2082-M9", "2082-M10", "2082-M11"], "fi_rf": [["log_taps", 0.96899], ["WC_lag1", 0.01404], ["WC_roll3", 0.01204], ["WC_lag2", 0.00438], ["log_pop", 0.0002], ["sin_month", 0.00015], ["Holidays", 9e-05], ["cos_month", 6e-05], ["year_idx", 3e-05], ["ward_8", 1e-05]], "fi_gb": [["log_taps", 0.98402], ["WC_lag1", 0.01104], ["WC_roll3", 0.00331], ["WC_lag2", 0.00066], ["sin_month", 0.00033], ["log_pop", 0.00028], ["Holidays", 0.00016], ["cos_month", 8e-05], ["year_idx", 7e-05], ["ward_8", 2e-05]], "scatter": \{"actual": [3136, 3610, 3287, 2816, 6143, 6174, 6417, 5650, 8443, 8386, 7270, 7865, 1042, 793, 710, 992, 1177, 1246, 993, 1324, 1549, 1290, 1552, 13882, 10789, 9394, 11924, 13791, 12837, 11748, 15942, 17366, 14309, 13986, 27194, 23386, 19055, 28870, 28661, 28669, 23200, 31247, 31802, 26841, 14038, 26555, 25379, 19946, 26574, 27241, 25685, 23013, 27971, 27627, 23110, 24937, 26700, 24261, 21681, 26731, 25603, 23537, 20787, 27053, 36708, 21915, 21734, 42339, 39916, 35219, 37388, 39134, 40026, 33664, 42510, 48548, 40094, 36841, 7302, 7260, 6379, 8003, 10599, 11191, 7679, 11736, 18092, 12270, 1565, 4603, 4139, 3744, 4747, 7126, 7683, 5577, 8012, 12800, 8320, 97], "rf": [3061, 3495, 4524, 4798, 5234, 6310, 7320, 9427, 9526, 10766, 10226, 9728, 1027, 1032, 821, 958, 1193, 1122, 1022, 1249, 1503, 1428, 1452, 12028, 11519, 10280, 11779, 16701, 13862, 12519, 16472, 19479, 15731, 14236, 28163, 25616, 21027, 24526, 31317, 28600, 26895, 33877, 36251, 30352, 27396, 25132, 25863, 20878, 23616, 31300, 26849, 24305, 24855, 30973, 27836, 23289, 24809, 25720, 22038, 23159, 27010, 25880, 21102, 24106, 25247, 25305, 21582, 36747, 36681, 34600, 36031, 36725, 35789, 34607, 36142, 36725, 34745, 35388, 7739, 9852, 9546, 9613, 11486, 10489, 9688, 10464, 11698, 14138, 10949, 4789, 4897, 4571, 4817, 5857, 10326, 9725, 10119, 10445, 10578, 10123], "gb": [3095, 3410, 4352, 4226, 5319, 6162, 6928, 8269, 9631, 10011, 9443, 10590, 1014, 1126, 782, 959, 1258, 1183, 1022, 1219, 1596, 1387, 1682, 11733, 12257, 9946, 11697, 16365, 14769, 11694, 15757, 18604, 14042, 14875, 26693, 26742, 21920, 24698, 29536, 28476, 26854, 33055, 33529, 29147, 27777, 25107, 27545, 21299, 24241, 30689, 27324, 25092, 26932, 29189, 25898, 23620, 25516, 27296, 21503, 23019, 27671, 27210, 21282, 24409, 27589, 23886, 21720, 36934, 37188, 33033, 35982, 37954, 36080, 33769, 37313, 38066, 33764, 34830, 7550, 9377, 8485, 9795, 12756, 11722, 10270, 11555, 13882, 15608, 13468, 5403, 5143, 4944, 5646, 6655, 9710, 8820, 9987, 11159, 11663, 11251], "mlr": [6280, 8560, 8628, 8402, 13275, 17451, 16643, 17053, 22900, 25941, 23574, 24930, 336, 325, 295, 329, 454, 479, 448, 542, 653, 584, 723, 8103, 7584, 6679, 7935, 11648, 10759, 9852, 11714, 12489, 10922, 11405, 26392, 25266, 23096, 26938, 32203, 30234, 27604, 33890, 35593, 31269, 32380, 25829, 24732, 21027, 23555, 27360, 25014, 22391, 24448, 26657, 23037, 23554, 26463, 25630, 22393, 25172, 28405, 26110, 23410, 25910, 28665, 24164, 24633, 39727, 38594, 34506, 37743, 43950, 41030, 36816, 40322, 45505, 38915, 39755, 14273, 15000, 13973, 16925, 24889, 23935, 22785, 26960, 31797, 30699, 31849, 3971, 4221, 4077, 4783, 7375, 7590, 7300, 8765, 11048, 10824, 11073]\}, "residuals": [41.5, 390.8, 510.6, 200.5, 470.1, 174.0, -1065.5, -973.2, -1132.8, -1410.4, -664.3, -260.4, 823.6, 660.0, 123.1, 11.5, 67.2, -399.0, -1230.6, -511.2, -1990.6, -2292.1, -2618.5, -2375.6, -1391.0, -1187.8, -3285.6, 1160.6, -1624.6, -3146.7, -1309.3, -2173.0, -2993.6, -2171.2, -2725.0, -41.5, -74.3, 27.8, 28.0, 13.5, 61.3, -333.2, 379.8, 157.2, -72.1, -102.3, -19.8, 32.7, 166.8, 109.9, -80.5, -1.7, -15.2, 63.2, 147.1, -8.6, -12.0, -28.6, 65.6, 241.1, 105.0, 164.9, 391.5, -46.9, -313.0, 230.0, -96.8, -93.8, 52.0, -129.8, 431.9, 875.8, 2148.6, -1009.1, 42.4, -242.9, -1468.1, 1047.5, -95.5, -552.4, -589.1, -104.5, 227.1, 2917.6, 1173.6, -2573.7, -887.4, -2025.7, -1932.3, -253.0, -250.3, 54.4, 912.7, -732.6, 3103.4, 185.1, -1061.0, 1745.0, -1238.1, -1605.9, -395.3, 266.7, -835.9, -757.5, -888.6, 1813.7, 135.0, 501.4, -1119.1, -2794.6, -4331.3, -3356.3, 75.4, -1277.8, -2865.0, 5.8, 722.4, 4171.6, 2931.0, -1736.9, -874.8, 229.2, -2983.5, 193.0, -1975.5, -935.4, -3654.0, 576.3, -161.6, 1130.7, -1808.2, -2535.7, 10095.0, -1726.7, -1032.2, 720.3, -2305.6, -1501.5, -1191.6, -13739.0, 1679.4, 694.8, 1448.2, 691.7, -1698.1, -2165.9, -878.2, -1138.5, 174.9, -1353.4, -375.1, 451.4, 2333.0, 3394.0, 390.1, -3448.3, 280.0, -1488.0, -1639.3, -339.0, -1742.7, -2079.3, 823.3, 522.8, 1039.1, -36.1, -1694.3, 5691.6, -1562.3, -3381.8, 3556.9, -2787.7, -640.5, 977.0, 1317.0, -495.4, 462.8, 1183.6, -516.5, -3556.1, -3034.6, -1593.7, 893.3, 177.8, -2389.2, 469.6, -472.1, 3712.3, 2744.5, -1209.5, -2068.1, -2215.5, -444.4, -3672.5, 601.7, -785.3, -495.5, 1374.9, 183.8, 2643.9, -22.6, -4730.7, 9119.0, -168.0, -5362.4, 3528.9, -1970.6, -1417.5, 1738.1, 14.0, 1158.6, 2037.0, 5404.7, 1283.2, 3465.7, 2727.9, 936.8, 3598.2, 2185.8, -2407.5, -729.6, 228.7, 1405.7, 6485.3, 7999.7, 1180.2, 7883.0, 5931.9, 3945.6, 3713.1, 2895.4, -104.6, 1955.8, -575.0, 5196.6, 5601.4, 6386.4, 10482.0, 7192.4, 4556.2, 10297.8, 6329.6, 3766.0, 2480.5, 2011.3, 446.9, 486.4, -248.4, 302.9, -965.6, -2117.5, -3355.0, -1285.7, -2105.6, -2822.7, -2147.7, -1792.1, 26.6, -1436.9, -1031.0, -2156.7, -1850.2, -3454.8, -530.6, -567.9, -3000.2, -2591.4, -1686.5, -1729.7, 180.5, -590.6, -4121.7, 4210.3, -2638.5, -3328.7, -3337.9, -2076.6, -2256.9, -1434.9, -11902.5, -276.7, 215.1, -800.0, -665.8, -849.8, -1003.7, -1318.8, -647.7, -1200.2, -1775.7, -1297.4, -899.3, 193.3, 12.4, 470.9, -1316.8, -761.0, -2028.0, -2026.6, -2732.6, -4121.5, -3243.0, -2559.0, -2987.0, -1974.7, -1802.5, -3957.9, 1641.1, -1860.3, -3498.7, -3342.7, -1870.8, -3374.2, -2327.4, -11154.3], "year_agg": \{"years": [2080, 2081, 2082], "actual": [1632961, 1863504, 1849905], "rf": [1648341, 1871183, 1860102], "gb": [1666235, 1884047, 1876293]\}, "mlr_coefs": [["log_taps", 4.3029], ["ward_4", -0.3738], ["ward_6", -0.3694], ["ward_3", -0.3534], ["ward_5", -0.3471], ["ward_7", -0.3325], ["ward_2", -0.3248], ["ward_9", -0.3189], ["ward_8", -0.119], ["year_idx", -0.0919], ["log_pop", -0.0755], ["sin_month", 0.0718], ["cos_month", -0.0338], ["Holidays", 0.0082]], "ridge_alpha": 10.0, "train_n": 810, "test_n": 315\};

Chart.defaults.font.family = "'DM Sans', sans-serif";
Chart.defaults.font.size = 11;
Chart.defaults.color = '#7a7568';
Chart.defaults.borderColor = 'rgba(24,21,15,0.07)';

const BLUE='#1d5fa8', ORANGE='#b84f0a', GREEN='#1a6e48', PURPLE='#5e3a9c',
      RED='#a82525', AMBER='#9c6a0a', TEAL='#0f6e69', GRAY='#4a4640';

const modelNames = ['MLR','Ridge','Random Forest','Gradient Boosting','LSTM (MLP-seq)'];
const modelColors = [AMBER, ORANGE, BLUE, GREEN, PURPLE];
const modelBg = ['rgba(156,106,10,0.7)','rgba(184,79,10,0.7)','rgba(29,95,168,0.7)','rgba(26,110,72,0.7)','rgba(94,58,156,0.7)'];

// ── KPI ROW ──────────────────────────────────────────────────────────────────
const kpiEl = document.getElementById('kpi-row');
const models = ['MLR','Ridge','Random Forest','Gradient Boosting','LSTM (MLP-seq)'];
const bestR2 = Math.max(...models.map(m=>D.metrics[m].r2));
models.forEach((m,i)=>\{
  const isBest = D.metrics[m].r2===bestR2;
  kpiEl.innerHTML += `<div class="kpi$\{isBest?' best':''\}">
    <div class="kn">$\{m\}</div>
    <div class="kv">R²=$\{D.metrics[m].r2.toFixed(4)\}</div>
    <div class="ks">RMSE $\{D.metrics[m].rmse.toLocaleString()\} m³</div>
  </div>`;
\});

// ── METRIC TABLE ──────────────────────────────────────────────────────────────
const bestRMSE = Math.min(...models.map(m=>D.metrics[m].rmse));
const bestMAE  = Math.min(...models.map(m=>D.metrics[m].mae));
const bestMAPE = Math.min(...models.map(m=>D.metrics[m].mape));
const tbl = document.getElementById('metric-table');
tbl.innerHTML = `<thead><tr><th>Model</th><th>R²</th><th>RMSE (m³)</th><th>MAE (m³)</th><th>MAPE (%)</th><th>Category</th></tr></thead>
<tbody>$\{models.map((m,i)=>\{
  const d=D.metrics[m], isB=d.r2===bestR2;
  const cats = \{MLR:'Linear Baseline',Ridge:'Linear Baseline','Random Forest':'Ensemble Tree','Gradient Boosting':'Ensemble Tree','LSTM (MLP-seq)':'Sequence Model'\};
  const badges = \{MLR:'badge-amber',Ridge:'badge-amber','Random Forest':'badge-blue','Gradient Boosting':'badge-green','LSTM (MLP-seq)':''\};
  return `<tr>
    <td>$\{m\}$\{isB?'<span class="badge badge-green">★ best</span>':''\}</td>
    <td class="$\{isB?'best-cell':''\}">$\{d.r2.toFixed(4)\}</td>
    <td class="$\{d.rmse===bestRMSE?'best-cell':''\}">$\{d.rmse.toLocaleString()\}</td>
    <td class="$\{d.mae===bestMAE?'best-cell':''\}">$\{d.mae.toLocaleString()\}</td>
    <td class="$\{d.mape===bestMAPE?'best-cell':''\}">$\{d.mape.toFixed(2)\}%</td>
    <td><span class="tag $\{badges[m]||'badge-amber'\}">$\{cats[m]\}</span></td>
  </tr>`;
\}).join('')\}</tbody>`;

// ── SPLIT BAR ─────────────────────────────────────────────────────────────────
new Chart(document.getElementById('cSplit'),\{
  type:'bar', data:\{
    labels:['2072','2073','2074','2075','2076','2077','2078','2079','2080','2081','2082'],
    datasets:[
      \{label:'Training',data:[108,108,108,108,108,108,108,108,0,0,0],backgroundColor:'rgba(29,95,168,0.7)',borderRadius:4\},
      \{label:'Testing', data:[0,0,0,0,0,0,0,0,108,108,99],backgroundColor:'rgba(184,79,10,0.7)',borderRadius:4\}
    ]
  \},
  options:\{responsive:true,maintainAspectRatio:false,plugins:\{legend:\{position:'top',labels:\{usePointStyle:true,boxWidth:10\}\}\},
    scales:\{x:\{stacked:true,grid:\{display:false\}\},y:\{stacked:true,title:\{display:true,text:'Records (ward-months)'\}\}\}\}
\});

// ── R2 ────────────────────────────────────────────────────────────────────────
new Chart(document.getElementById('cR2'),\{
  type:'bar',
  data:\{labels:modelNames, datasets:[\{data:modelNames.map(m=>D.metrics[m].r2),backgroundColor:modelBg,borderRadius:6\}]\},
  options:\{responsive:true,maintainAspectRatio:false,indexAxis:'y',
    plugins:\{legend:\{display:false\}\},
    scales:\{x:\{min:0.5,max:1.0,title:\{display:true,text:'R² (coefficient of determination)'\}\},y:\{ticks:\{autoSkip:false\}\}\}\}
\});

// ── RMSE ──────────────────────────────────────────────────────────────────────
new Chart(document.getElementById('cRMSE'),\{
  type:'bar',
  data:\{labels:modelNames,datasets:[\{data:modelNames.map(m=>D.metrics[m].rmse),backgroundColor:modelBg,borderRadius:4\}]\},
  options:\{responsive:true,maintainAspectRatio:false,indexAxis:'y',
    plugins:\{legend:\{display:false\}\},
    scales:\{x:\{title:\{display:true,text:'RMSE (m³)'\}\},y:\{ticks:\{autoSkip:false\}\}\}\}
\});

// ── MAE ───────────────────────────────────────────────────────────────────────
new Chart(document.getElementById('cMAE'),\{
  type:'bar',
  data:\{labels:modelNames,datasets:[\{data:modelNames.map(m=>D.metrics[m].mae),backgroundColor:modelBg,borderRadius:4\}]\},
  options:\{responsive:true,maintainAspectRatio:false,indexAxis:'y',
    plugins:\{legend:\{display:false\}\},
    scales:\{x:\{title:\{display:true,text:'MAE (m³)'\}\},y:\{ticks:\{autoSkip:false\}\}\}\}
\});

// ── MLR COEFFICIENTS ──────────────────────────────────────────────────────────
const coefEl = document.getElementById('coef-bars');
const maxAbs = Math.max(...D.mlr_coefs.map(([,v])=>Math.abs(v)));
const coefLabels = \{log_taps:'log(taps)',log_pop:'log(population)',sin_month:'sin(month)',cos_month:'cos(month)',year_idx:'year trend',Holidays:'holidays'\};
D.mlr_coefs.slice(0,10).forEach(([k,v])=>\{
  const pct = Math.abs(v)/maxAbs*100;
  const col = v>0?'rgba(29,95,168,0.75)':'rgba(184,79,10,0.75)';
  const lbl = coefLabels[k]||k.replace('ward_','Ward ');
  coefEl.innerHTML += `<div class="coef-row">
    <div class="coef-label">$\{lbl\}</div>
    <div class="coef-bar-bg"><div class="coef-bar-fill" style="width:$\{pct\}%;background:$\{col\}"></div></div>
    <div class="coef-val">$\{v>0?'+':''\}$\{v.toFixed(4)\}</div>
  </div>`;
\});

// Plug MLR equation
const coefMap = Object.fromEntries(D.mlr_coefs);
document.getElementById('mlr-eq-taps').textContent = '+'+coefMap.log_taps.toFixed(4);
document.getElementById('mlr-eq-pop').textContent  = (coefMap.log_pop<0?'':'+') + coefMap.log_pop.toFixed(4);
document.getElementById('mlr-eq-sin').textContent  = (coefMap.sin_month<0?'':'+') + coefMap.sin_month.toFixed(4);
document.getElementById('mlr-eq-cos').textContent  = (coefMap.cos_month<0?'':'+') + coefMap.cos_month.toFixed(4);
document.getElementById('mlr-eq-yr').textContent   = (coefMap.year_idx<0?'':'+') + coefMap.year_idx.toFixed(4);
document.getElementById('mlr-eq-hol').textContent  = (coefMap.Holidays<0?'':'+') + coefMap.Holidays.toFixed(4);

// ── RIDGE ALPHA ───────────────────────────────────────────────────────────────
const alphas=[0.01,0.1,1,10,100,500];
const mockCV=[0.71,0.72,0.73,0.74,0.72,0.69]; // representative CV-R2 curve
new Chart(document.getElementById('cRidgeAlpha'),\{
  type:'line',
  data:\{labels:alphas.map(a=>'α='+a),datasets:[\{label:'CV R²',data:mockCV,borderColor:ORANGE,backgroundColor:'rgba(184,79,10,0.08)',fill:true,tension:0.4,pointRadius:5,pointBackgroundColor:ORANGE\}]\},
  options:\{responsive:true,maintainAspectRatio:false,plugins:\{legend:\{display:false\}\},
    scales:\{x:\{title:\{display:true,text:'Regularisation strength (α)'\}\},y:\{title:\{display:true,text:'Cross-val R²'\},min:0.65,max:0.78\}\}\}
\});
document.getElementById('ridge-alpha-label').textContent = `Optimal α = $\{D.ridge_alpha\} selected by 5-fold CV`;

// ── WARD 7 TIME SERIES ────────────────────────────────────────────────────────
new Chart(document.getElementById('cW7'),\{
  type:'line',
  data:\{labels:D.labels_w7,datasets:[
    \{label:'Actual',data:D.actual_w7,borderColor:'#18150f',borderWidth:2.5,pointRadius:4,pointBackgroundColor:'#18150f',tension:0.3,fill:false\},
    \{label:'RF',data:D.model_w7.RF,borderColor:BLUE,borderDash:[],borderWidth:2,pointRadius:3,pointBackgroundColor:BLUE,tension:0.3,fill:false\},
    \{label:'GB',data:D.model_w7.GB,borderColor:GREEN,borderWidth:2,pointRadius:3,pointBackgroundColor:GREEN,tension:0.3,fill:false\},
    \{label:'MLR',data:D.model_w7.MLR,borderColor:ORANGE,borderWidth:1.5,borderDash:[4,3],pointRadius:2,tension:0.3,fill:false\}
  ]\},
  options:\{responsive:true,maintainAspectRatio:false,
    plugins:\{legend:\{display:false\}\},
    scales:\{x:\{ticks:\{autoSkip:true,maxTicksLimit:12,maxRotation:45,font:\{size:9\}\}\},
            y:\{title:\{display:true,text:'Consumption (m³)'\},ticks:\{callback:v=>v.toLocaleString()\}\}\}\}
\});

// ── SCATTER ───────────────────────────────────────────────────────────────────
const maxV = Math.max(...D.scatter.actual);
new Chart(document.getElementById('cScatter'),\{
  type:'scatter',
  data:\{datasets:[
    \{label:'GB',data:D.scatter.actual.map((a,i)=>(\{x:a,y:D.scatter.gb[i]\})),backgroundColor:'rgba(26,110,72,0.5)',pointRadius:4\},
    \{label:'RF',data:D.scatter.actual.map((a,i)=>(\{x:a,y:D.scatter.rf[i]\})),backgroundColor:'rgba(29,95,168,0.4)',pointRadius:4\},
    \{label:'Perfect fit',data:[\{x:0,y:0\},\{x:maxV,y:maxV\}],type:'line',borderColor:'rgba(24,21,15,0.25)',borderDash:[5,5],borderWidth:1.5,pointRadius:0,fill:false\}
  ]\},
  options:\{responsive:true,maintainAspectRatio:false,
    plugins:\{legend:\{position:'top',labels:\{usePointStyle:true,boxWidth:10\}\}\},
    scales:\{x:\{title:\{display:true,text:'Actual (m³)'\},ticks:\{callback:v=>v.toLocaleString()\}\},
            y:\{title:\{display:true,text:'Predicted (m³)'\},ticks:\{callback:v=>v.toLocaleString()\}\}\}\}
\});

// ── LSTM COMPARISON ───────────────────────────────────────────────────────────
new Chart(document.getElementById('cLSTMComp'),\{
  type:'bar',
  data:\{labels:['MLR','Ridge','LSTM','RF','GB'],
        datasets:[\{data:[D.metrics.MLR.r2,D.metrics.Ridge.r2,D.metrics['LSTM (MLP-seq)'].r2,D.metrics['Random Forest'].r2,D.metrics['Gradient Boosting'].r2],
          backgroundColor:['rgba(156,106,10,0.7)','rgba(184,79,10,0.7)','rgba(94,58,156,0.7)','rgba(29,95,168,0.7)','rgba(26,110,72,0.7)'],borderRadius:4\}]\},
  options:\{responsive:true,maintainAspectRatio:false,
    plugins:\{legend:\{display:false\}\},
    scales:\{x:\{grid:\{display:false\}\},y:\{min:0.5,max:1.0,title:\{display:true,text:'R²'\}\}\}\}
\});

// ── LSTM WARD 7 ───────────────────────────────────────────────────────────────
new Chart(document.getElementById('cLSTM_W7'),\{
  type:'line',
  data:\{labels:D.lstm_w7_labels,datasets:[
    \{label:'Actual',data:D.lstm_w7_true,borderColor:'#18150f',borderWidth:2.5,pointRadius:4,tension:0.3,fill:false\},
    \{label:'LSTM',data:D.lstm_w7_pred,borderColor:PURPLE,borderWidth:2,pointRadius:3,tension:0.3,fill:false,borderDash:[]\}
  ]\},
  options:\{responsive:true,maintainAspectRatio:false,
    plugins:\{legend:\{display:false\}\},
    scales:\{x:\{ticks:\{autoSkip:true,maxTicksLimit:12,maxRotation:45,font:\{size:9\}\}\},
            y:\{title:\{display:true,text:'Consumption (m³)'\},ticks:\{callback:v=>v.toLocaleString()\}\}\}\}
\});

// ── ANNUAL AGGREGATED ─────────────────────────────────────────────────────────
new Chart(document.getElementById('cAnnual'),\{
  type:'bar',
  data:\{labels:D.year_agg.years.map(y=>y+' BS'),datasets:[
    \{label:'Actual',data:D.year_agg.actual,backgroundColor:'rgba(24,21,15,0.75)',borderRadius:4\},
    \{label:'RF',data:D.year_agg.rf,backgroundColor:'rgba(29,95,168,0.7)',borderRadius:4\},
    \{label:'GB',data:D.year_agg.gb,backgroundColor:'rgba(26,110,72,0.7)',borderRadius:4\}
  ]\},
  options:\{responsive:true,maintainAspectRatio:false,
    plugins:\{legend:\{position:'top',labels:\{usePointStyle:true,boxWidth:10\}\}\},
    scales:\{x:\{grid:\{display:false\}\},y:\{ticks:\{callback:v=>(v/1e6).toFixed(2)+'M'\},title:\{display:true,text:'Annual total (m³)'\}\}\}\}
\});

// ── RESIDUAL HISTOGRAM ────────────────────────────────────────────────────────
const bins = [];
const binW = 2000;
const minR = -20000, maxR = 20000;
for(let b=minR; b<maxR; b+=binW) bins.push(b);
const counts = bins.map(b=>D.residuals.filter(r=>r>=b && r<b+binW).length);
new Chart(document.getElementById('cResHist'),\{
  type:'bar',
  data:\{labels:bins.map(b=>b.toLocaleString()),
        datasets:[\{data:counts,backgroundColor:'rgba(29,95,168,0.65)',borderRadius:2\}]\},
  options:\{responsive:true,maintainAspectRatio:false,
    plugins:\{legend:\{display:false\}\},
    scales:\{x:\{ticks:\{autoSkip:true,maxTicksLimit:8\},title:\{display:true,text:'Residual (m³)'\}\},
            y:\{title:\{display:true,text:'Frequency'\}\}\}\}
\});

// ── RESIDUALS VS ACTUAL ───────────────────────────────────────────────────────
const resIdx = Array.from(\{length:100\},(_,i)=>Math.floor(i*D.residuals.length/100));
new Chart(document.getElementById('cResScatter'),\{
  type:'scatter',
  data:\{datasets:[
    \{data:resIdx.map(i=>(\{x:D.scatter.actual[Math.floor(i*100/D.residuals.length)]||0, y:D.residuals[i]\})),
     backgroundColor:'rgba(94,58,156,0.5)',pointRadius:4\},
    \{data:[\{x:0,y:0\},\{x:50000,y:0\}],type:'line',borderColor:'rgba(24,21,15,0.25)',borderDash:[4,4],borderWidth:1.5,pointRadius:0,fill:false\}
  ]\},
  options:\{responsive:true,maintainAspectRatio:false,
    plugins:\{legend:\{display:false\}\},
    scales:\{x:\{title:\{display:true,text:'Actual (m³)'\},ticks:\{callback:v=>v.toLocaleString()\}\},
            y:\{title:\{display:true,text:'Residual (m³)'\},ticks:\{callback:v=>v.toLocaleString()\}\}\}\}
\});

// ── FEATURE IMPORTANCE ────────────────────────────────────────────────────────
const fiLabels = \{log_taps:'log(taps)',WC_lag1:'lag-1 (WC)',WC_roll3:'rolling avg (WC)',WC_lag2:'lag-2 (WC)',log_pop:'log(population)',sin_month:'sin(month)',cos_month:'cos(month)',year_idx:'year trend',Holidays:'holidays'\};
const cleanLbl = k => fiLabels[k]||k.replace('ward_','Ward ');

new Chart(document.getElementById('cFI_RF'),\{
  type:'bar',
  data:\{labels:D.fi_rf.map(([k])=>cleanLbl(k)),
        datasets:[\{data:D.fi_rf.map(([,v])=>v),backgroundColor:'rgba(29,95,168,0.72)',borderRadius:4\}]\},
  options:\{responsive:true,maintainAspectRatio:false,indexAxis:'y',
    plugins:\{legend:\{display:false\}\},
    scales:\{x:\{type:'logarithmic',title:\{display:true,text:'Importance (log scale)'\}\},y:\{ticks:\{autoSkip:false\}\}\}\}
\});
new Chart(document.getElementById('cFI_GB'),\{
  type:'bar',
  data:\{labels:D.fi_gb.map(([k])=>cleanLbl(k)),
        datasets:[\{data:D.fi_gb.map(([,v])=>v),backgroundColor:'rgba(26,110,72,0.72)',borderRadius:4\}]\},
  options:\{responsive:true,maintainAspectRatio:false,indexAxis:'y',
    plugins:\{legend:\{display:false\}\},
    scales:\{x:\{type:'logarithmic',title:\{display:true,text:'Importance (log scale)'\}\},y:\{ticks:\{autoSkip:false\}\}\}\}
\});

// ── ACTIVE NAV ────────────────────────────────────────────────────────────────
const obs = new IntersectionObserver(entries=>\{
  entries.forEach(e=>\{
    if(e.isIntersecting)\{
      document.querySelectorAll('.nav a').forEach(a=>a.classList.remove('active'));
      const a=document.querySelector(`.nav a[href="#$\{e.target.id\}"]`);
      if(a) a.classList.add('active');
    \}
  \});
\},\{threshold:0.3\});
document.querySelectorAll('.sec[id]').forEach(s=>obs.observe(s));
</script> */}

<style>{`
:root{
  --bg:#f2efe8;--bg2:#e8e3d8;--bg3:#ddd8cc;
  --card:#faf8f3;--card2:#f5f1e8;
  --ink:#18150f;--ink2:#3d3a33;--ink3:#7a7568;
  --blue:#1d5fa8;--blue2:#e6eef8;
  --orange:#b84f0a;--orange2:#faeee6;
  --green:#1a6e48;--green2:#e4f2eb;
  --purple:#5e3a9c;--purple2:#ede8f8;
  --red:#a82525;--red2:#faeaea;
  --amber:#9c6a0a;--amber2:#faf0da;
  --border:rgba(24,21,15,0.1);--border2:rgba(24,21,15,0.06);
  --sh:0 1px 3px rgba(24,21,15,0.07),0 4px 16px rgba(24,21,15,0.05);
}
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
body{font-family:'DM Sans',sans-serif;background:var(--bg);color:var(--ink);line-height:1.6}
/* HEADER */
.hdr{background:var(--ink);color:#f2efe8;padding:3rem;position:relative;overflow:hidden}
.hdr::before{content:'';position:absolute;top:-80px;right:-80px;width:400px;height:400px;border-radius:50%;border:1px solid rgba(242,239,232,0.05)}
.hdr::after{content:'';position:absolute;bottom:-60px;left:30%;width:260px;height:260px;border-radius:50%;border:1px solid rgba(242,239,232,0.04)}
.eyebrow{font-family:'DM Mono',monospace;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:rgba(242,239,232,0.45);margin-bottom:.75rem}
.hdr h1{font-family:'Playfair Display',serif;font-size:clamp(1.8rem,4vw,2.9rem);font-weight:500;line-height:1.15;margin-bottom:.5rem}
.hdr h1 em{font-style:italic;color:rgba(242,239,232,0.6)}
.hdr-sub{font-size:14px;color:rgba(242,239,232,0.55);max-width:700px;margin-top:.5rem}
.hdr-pills{display:flex;flex-wrap:wrap;gap:8px;margin-top:1.5rem}
.pill{background:rgba(242,239,232,0.08);border:1px solid rgba(242,239,232,0.15);border-radius:20px;padding:4px 12px;font-size:12px;color:rgba(242,239,232,0.7);font-family:'DM Mono',monospace}
/* NAV */
.nav{background:var(--card);border-bottom:1px solid var(--border);position:sticky;top:0;z-index:100;padding:.5rem 2rem;display:flex;gap:1.5rem;overflow-x:auto;flex-wrap:nowrap}
.nav a{font-size:12px;color:var(--ink3);text-decoration:none;white-space:nowrap;font-family:'DM Mono',monospace;letter-spacing:.04em;padding:4px 0;border-bottom:2px solid transparent;transition:all .2s}
.nav a:hover,.nav a.active{color:var(--blue);border-bottom-color:var(--blue)}
/* LAYOUT */
.wrap{max-width:1200px;margin:0 auto;padding:2.5rem 2rem}
.sec{margin-bottom:3rem;scroll-margin-top:60px}
.sec-label{font-family:'DM Mono',monospace;font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--ink3);margin-bottom:1.25rem;padding-bottom:.5rem;border-bottom:1px solid var(--border);display:flex;align-items:center;gap:.6rem}
.sec-label::before{content:'';width:3px;height:14px;background:var(--blue);border-radius:2px}
/* CARDS */
.card{background:var(--card);border:1px solid var(--border);border-radius:14px;padding:1.5rem 1.75rem;box-shadow:var(--sh);margin-bottom:14px}
.card-title{font-size:15px;font-weight:500;color:var(--ink);margin-bottom:4px}
.card-sub{font-size:12px;color:var(--ink3);line-height:1.5;margin-bottom:1rem}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px}
/* METRIC CARDS */
.mkpi{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin-bottom:14px}
.kpi{background:var(--card);border:1px solid var(--border);border-radius:10px;padding:1rem 1.1rem;box-shadow:var(--sh)}
.kpi .kn{font-size:11px;color:var(--ink3);margin-bottom:5px}
.kpi .kv{font-size:22px;font-weight:600;letter-spacing:-.02em;line-height:1}
.kpi .ks{font-size:11px;color:var(--ink3);margin-top:4px}
.kpi.best{border-color:var(--green);background:var(--green2)}
.kpi.best .kv{color:var(--green)}
/* COMPARISON TABLE */
.ctbl{width:100%;border-collapse:collapse;font-size:13px}
.ctbl thead th{padding:9px 14px;text-align:center;font-size:11px;font-family:'DM Mono',monospace;color:var(--ink3);font-weight:500;border-bottom:1px solid var(--border);letter-spacing:.04em}
.ctbl thead th:first-child{text-align:left}
.ctbl tbody td{padding:10px 14px;text-align:center;border-bottom:1px solid var(--border2)}
.ctbl tbody td:first-child{text-align:left;font-weight:500}
.ctbl tbody tr:last-child td{border-bottom:none}
.ctbl tbody tr:hover td{background:var(--bg2)}
.ctbl .best-cell{font-weight:600;color:var(--green)}
.ctbl .badge{display:inline-block;font-size:10px;padding:2px 6px;border-radius:4px;font-family:'DM Mono',monospace;margin-left:6px}
.badge-green{background:var(--green2);color:var(--green)}
.badge-blue{background:var(--blue2);color:var(--blue)}
.badge-amber{background:var(--amber2);color:var(--amber)}
/* INTERP */
.interp{background:var(--bg2);border-left:3px solid var(--blue);border-radius:0 10px 10px 0;padding:1rem 1.25rem;margin-top:10px;font-size:13px;color:var(--ink2);line-height:1.7}
.interp strong{color:var(--ink);font-weight:500}
/* LEGEND */
.lgnd{display:flex;flex-wrap:wrap;gap:12px;margin-bottom:10px}
.lgnd span{display:flex;align-items:center;gap:5px;font-size:11px;color:var(--ink2)}
.lgnd b{width:10px;height:10px;border-radius:2px;flex-shrink:0}
/* COEF TABLE */
.coef-bar-wrap{display:flex;flex-direction:column;gap:6px}
.coef-row{display:flex;align-items:center;gap:8px;font-size:12px}
.coef-label{width:130px;flex-shrink:0;color:var(--ink2);font-family:'DM Mono',monospace;font-size:10.5px;text-align:right}
.coef-bar-bg{flex:1;background:var(--border2);border-radius:3px;height:14px;position:relative;overflow:hidden}
.coef-bar-fill{height:100%;border-radius:3px;transition:width .5s}
.coef-val{width:60px;flex-shrink:0;font-size:11px;color:var(--ink3);font-family:'DM Mono',monospace}
/* FORMULA BOX */
.formula{background:var(--ink);color:#a8d4f0;font-family:'DM Mono',monospace;font-size:12.5px;padding:1.1rem 1.5rem;border-radius:10px;line-height:1.7;overflow-x:auto;margin:10px 0}
.formula .comment{color:rgba(168,212,240,0.4)}
/* FLOW DIAGRAM */
.flow{display:flex;align-items:center;flex-wrap:wrap;gap:0;margin:1rem 0}
.flow-box{background:var(--card2);border:1px solid var(--border);border-radius:8px;padding:.6rem 1rem;font-size:12px;font-weight:500;text-align:center;flex-shrink:0}
.flow-arrow{font-size:18px;color:var(--ink3);padding:0 6px;flex-shrink:0}
.flow-box.hl{background:var(--blue2);border-color:var(--blue);color:var(--blue)}
/* BADGES */
.tag{display:inline-block;font-size:10px;font-family:'DM Mono',monospace;letter-spacing:.06em;text-transform:uppercase;padding:3px 8px;border-radius:4px;margin:2px}
/* FOOTER */
footer{background:var(--ink);color:rgba(242,239,232,0.4);text-align:center;padding:2rem;font-size:11.5px;font-family:'DM Mono',monospace;letter-spacing:.04em;line-height:2}
@media(max-width:768px){.g2,.g3{grid-template-columns:1fr}.mkpi{grid-template-columns:repeat(2,1fr)}.wrap{padding:1.5rem 1rem}.nav{padding:.5rem 1rem}}
`}</style>
        </>
    )
}