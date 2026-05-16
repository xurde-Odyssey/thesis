# Water Consumption Forecasting Thesis Project

Project title:
`Assessment of Current Water Consumption Pattern and Demand Forecasting Using Machine Learning Techniques`

This project contains:

- A `FastAPI` backend for training models, generating forecasts, and serving analytics data
- A `React + Vite + TypeScript` frontend for upload, KPI display, and charts
- CSV datasets and saved `.pkl` ML model files

## Project Structure

```text
water_consumption/
├── frontend/
│   └── water-consumption/
│       ├── src/
│       ├── package.json
│       └── React frontend
├── myapp/
│   ├── app.py
│   ├── all_data.csv
│   ├── dataset.csv
│   ├── data/
│   ├── linear_regression/
│   ├── random_forest/
│   └── xg_boost/
└── README.md
```

## Backend Setup

Working directory:

```bash
cd water_consumption/myapp
```

Create a virtual environment:

```bash
python -m venv .venv
source .venv/bin/activate
```

Install dependencies:

```bash
pip install fastapi uvicorn pandas numpy scikit-learn xgboost python-multipart joblib
```

Run backend:

```bash
uvicorn app:app --reload --host 127.0.0.1 --port 8000
```

Backend URLs:

- API root: `http://127.0.0.1:8000`
- Swagger docs: `http://127.0.0.1:8000/docs`

## Frontend Setup

Working directory:

```bash
cd water_consumption/frontend/water-consumption
```

Install dependencies:

```bash
npm install
```

Run frontend:

```bash
npm run dev
```

Frontend URL:

- `http://localhost:5173`

## Correct Startup Order

1. Start the backend first.
2. Start the frontend second.
3. Open `http://localhost:5173`.
4. Use the dashboard at `/` to upload a CSV and train models.
5. Open `/analytics` to see KPIs and forecast charts.

## Required CSV Columns

The uploaded training CSV must contain these exact column names:

```text
year
ward
month
demand
population
holidays
no_of_taps
```

Only `.csv` uploads are supported in the current stable version.

## Main API Endpoints

### `POST /train-model`

Purpose:

- Upload a CSV
- Clean and sort the data
- Train three model stages
- Save the deployed model files
- Return training metrics

Deployed model combination:

- Population: `linear_regression/population_model.pkl`
- Taps: `linear_regression/tap_model.pkl`
- Demand: `xg_boost/cons_model.pkl`

### `GET /analytics`

Purpose:

- Load deployed models
- Load historical dataset
- Predict historical demand for comparison
- Forecast 2083 to 2087 BS
- Return KPIs, chart series, and metadata

### `GET /predict-consumption`

Example:

```text
http://127.0.0.1:8000/predict-consumption?ward_id=3&year=2085&month=4
```

Optional holidays override:

```text
http://127.0.0.1:8000/predict-consumption?ward_id=3&year=2085&month=4&holidays=5
```

## How Training Works

Training flow:

```text
CSV upload
-> read with pandas
-> validate required columns
-> convert required columns to numeric
-> sort by ward, year, month
-> drop invalid/null rows
-> train:
   population model
   taps model
   demand model
-> save model files
-> save cleaned training dataset
-> return metrics
```

## How Analytics Works

Analytics flow:

```text
load deployed models
-> load active training dataset if available
   otherwise fallback to all_data.csv
-> predict historical demand
-> compute KPIs
-> build future rows for 2083-2087
-> estimate holidays using historical monthly averages
-> predict population
-> predict taps
-> predict demand
-> return JSON to React
```

## Common Errors and Fixes

### 1. "Only CSV uploads are supported"

Cause:
- The stable version supports only `.csv` training uploads.

Fix:
- Convert Excel file to CSV and upload again.

### 2. "Missing required columns"

Cause:
- Uploaded file does not contain one or more required columns.

Fix:
- Make sure these exact columns exist:
  `year, ward, month, demand, population, holidays, no_of_taps`

### 3. Frontend cannot connect to backend

Cause:
- Backend is not running at `http://127.0.0.1:8000`

Fix:
- Start backend first with `uvicorn app:app --reload --host 127.0.0.1 --port 8000`

### 4. `/analytics` shows an error

Cause:
- Models may not have been trained yet
- Dataset may be invalid

Fix:
- Train models from the dashboard first
- Check backend logs

### 5. `npm run build` fails

Cause:
- The checked-in `node_modules` in this project may have permission issues

Fix:
- Remove `node_modules`
- Run `npm install` again

## Minimal Improvement Suggestions

These are safe improvements that do not overcomplicate the thesis:

1. Keep only CSV for training to reduce failure points.
2. Keep the deployed model combination fixed and document it clearly for viva.
3. Explain that MAE/RMSE shown today are fit metrics, not strict unseen-test metrics.
4. Mention that future holidays are estimated using historical monthly averages.
5. Add a future enhancement note for lag features and stronger time-series evaluation.

## Viva Notes

Strong explanation:

- The system is an end-to-end prototype that covers data ingestion, model training, forecasting, API serving, and visualization.
- The chained model design follows domain logic:
  population influences tap connections, and both influence demand.
- The project is suitable as a thesis prototype, while acknowledging that more rigorous time-series feature engineering can improve future work.
