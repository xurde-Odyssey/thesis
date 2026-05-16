from pathlib import Path
import random
import json

import joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import TimeSeriesSplit, cross_val_score
from xgboost import XGBRegressor


app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
ACTIVE_TRAINING_DATA = DATA_DIR / "training_data.csv"
TRAINING_SUMMARY_PATH = DATA_DIR / "training_summary.json"
DEFAULT_ANALYTICS_DATA = BASE_DIR / "all_data.csv"

REQUIRED_COLUMNS = [
    "year",
    "ward",
    "month",
    "demand",
    "population",
    "holidays",
    "no_of_taps",
]

POP_FEATURES = ["ward", "year", "month"]
TAP_FEATURES = ["population", "ward", "year", "month"]
CONS_FEATURES = [
    "ward",
    "year",
    "month",
    "population",
    "no_of_taps",
    "holidays",
    "month_sin",
    "month_cos",
    "population_per_tap",
    "taps_per_1000_population",
    "lag_1",
    "lag_3",
    "lag_12",
    "rolling_3",
    "rolling_6",
]

DEPLOYED_MODEL_PATHS = {
    "population": BASE_DIR / "linear_regression" / "population_model.pkl",
    "taps": BASE_DIR / "linear_regression" / "tap_model.pkl",
    "demand": BASE_DIR / "xg_boost" / "cons_model.pkl",
}

ALL_MODEL_PATHS = {
    "linear_regression": {
        "population": BASE_DIR / "linear_regression" / "population_model.pkl",
        "taps": BASE_DIR / "linear_regression" / "tap_model.pkl",
    },
    "random_forest": {
        "population": BASE_DIR / "random_forest" / "population_model.pkl",
        "taps": BASE_DIR / "random_forest" / "tap_model.pkl",
        "demand": BASE_DIR / "random_forest" / "cons_model.pkl",
    },
    "xg_boost": {
        "population": BASE_DIR / "xg_boost" / "population_model.pkl",
        "taps": BASE_DIR / "xg_boost" / "tap_model.pkl",
        "demand": BASE_DIR / "xg_boost" / "cons_model.pkl",
    },
}


def _load_uploaded_dataframe(file: UploadFile) -> pd.DataFrame:
    filename = (file.filename or "").lower()
    if not filename.endswith(".csv"):
        raise HTTPException(
            status_code=400,
            detail="Only CSV uploads are supported. Please upload a .csv file with the required columns.",
        )

    try:
        df = pd.read_csv(file.file)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Could not read uploaded CSV file: {exc}") from exc

    return df


def _prepare_dataframe(df: pd.DataFrame, dataset_name: str) -> tuple[pd.DataFrame, dict]:
    missing_columns = [col for col in REQUIRED_COLUMNS if col not in df.columns]
    if missing_columns:
        raise HTTPException(
            status_code=400,
            detail={
                "message": f"{dataset_name} is missing required columns.",
                "missing_columns": missing_columns,
                "required_columns": REQUIRED_COLUMNS,
            },
        )

    cleaned_df = df[REQUIRED_COLUMNS].copy()
    rows_before = len(cleaned_df)

    for column in REQUIRED_COLUMNS:
        cleaned_df[column] = pd.to_numeric(cleaned_df[column], errors="coerce")

    cleaned_df = cleaned_df.sort_values(by=["ward", "year", "month"]).dropna().reset_index(drop=True)

    if cleaned_df.empty:
        raise HTTPException(
            status_code=400,
            detail=f"{dataset_name} became empty after numeric conversion and null removal.",
        )

    summary = {
        "rows_before_cleaning": rows_before,
        "rows_after_cleaning": len(cleaned_df),
        "dropped_rows": rows_before - len(cleaned_df),
        "required_columns": REQUIRED_COLUMNS,
    }
    return cleaned_df, summary


def _load_reference_dataframe() -> pd.DataFrame:
    dataset_path = ACTIVE_TRAINING_DATA if ACTIVE_TRAINING_DATA.exists() else DEFAULT_ANALYTICS_DATA
    try:
        raw_df = pd.read_csv(dataset_path)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Could not read analytics dataset at {dataset_path.name}: {exc}") from exc

    prepared_df, _ = _prepare_dataframe(raw_df, dataset_path.name)
    return prepared_df


def _save_active_training_data(df: pd.DataFrame) -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    df.to_csv(ACTIVE_TRAINING_DATA, index=False)


def _save_training_summary(summary: dict) -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    TRAINING_SUMMARY_PATH.write_text(json.dumps(summary, indent=2), encoding="utf-8")


def _load_training_summary() -> dict | None:
    if not TRAINING_SUMMARY_PATH.exists():
        return None
    try:
        return json.loads(TRAINING_SUMMARY_PATH.read_text(encoding="utf-8"))
    except Exception:
        return None


def _build_models() -> dict:
    return {
        "linear_regression": {
            "population": LinearRegression(),
            "taps": LinearRegression(),
        },
        "random_forest": {
            "population": RandomForestRegressor(n_estimators=150, random_state=42),
            "taps": RandomForestRegressor(n_estimators=150, random_state=42),
            "demand": RandomForestRegressor(n_estimators=150, random_state=42),
        },
        "xg_boost": {
            "population": XGBRegressor(
                n_estimators=600,
                learning_rate=0.03,
                max_depth=4,
                min_child_weight=2,
                subsample=0.9,
                colsample_bytree=0.9,
                reg_alpha=0.05,
                reg_lambda=1.2,
                objective="reg:squarederror",
                random_state=42,
            ),
            "taps": XGBRegressor(
                n_estimators=600,
                learning_rate=0.03,
                max_depth=4,
                min_child_weight=2,
                subsample=0.9,
                colsample_bytree=0.9,
                reg_alpha=0.05,
                reg_lambda=1.2,
                objective="reg:squarederror",
                random_state=42,
            ),
            "demand": XGBRegressor(
                n_estimators=900,
                learning_rate=0.025,
                max_depth=5,
                min_child_weight=2,
                subsample=0.9,
                colsample_bytree=0.85,
                reg_alpha=0.1,
                reg_lambda=1.4,
                objective="reg:squarederror",
                random_state=42,
            ),
        },
    }


def _metric_summary(model, X: pd.DataFrame, y: pd.Series) -> dict:
    predictions = model.predict(X)
    rmse = float(np.sqrt(mean_squared_error(y, predictions)))
    metrics = {
        "fit_mae": round(float(mean_absolute_error(y, predictions)), 4),
        "fit_rmse": round(rmse, 4),
        "fit_r2": round(float(r2_score(y, predictions)), 4),
        "time_series_cv_r2": None,
        "rows_evaluated": int(len(y)),
    }

    if len(X) >= 10:
        n_splits = min(4, len(X) - 1)
        if n_splits >= 2:
            try:
                cv = TimeSeriesSplit(n_splits=n_splits)
                scores = cross_val_score(model, X, y, cv=cv, scoring="r2")
                metrics["time_series_cv_r2"] = round(float(np.mean(scores)), 4)
            except Exception:
                metrics["time_series_cv_r2"] = None

    return metrics


def _save_models(models: dict) -> None:
    for family, model_map in models.items():
        for model_name, model in model_map.items():
            target_path = ALL_MODEL_PATHS[family][model_name]
            target_path.parent.mkdir(parents=True, exist_ok=True)
            joblib.dump(model, target_path)


def _load_deployed_models() -> tuple:
    missing = [name for name, path in DEPLOYED_MODEL_PATHS.items() if not path.exists()]
    if missing:
        raise HTTPException(
            status_code=404,
            detail=f"Missing saved model files for: {', '.join(missing)}. Train models first using /train-model.",
        )

    return (
        joblib.load(DEPLOYED_MODEL_PATHS["population"]),
        joblib.load(DEPLOYED_MODEL_PATHS["taps"]),
        joblib.load(DEPLOYED_MODEL_PATHS["demand"]),
    )


def _monthly_holiday_lookup(df: pd.DataFrame) -> dict:
    monthly_means = df.groupby("month")["holidays"].mean().round().to_dict()
    overall = int(round(float(df["holidays"].mean()))) if not df["holidays"].empty else 0
    return {month: int(monthly_means.get(month, overall)) for month in range(1, 13)}


def _safe_mape(y_true: pd.Series, y_pred: pd.Series) -> float | None:
    mask = y_true != 0
    if not mask.any():
        return None
    return float(np.mean(np.abs((y_true[mask] - y_pred[mask]) / y_true[mask])) * 100)


def _add_months(year: int, month: int, offset: int) -> tuple[int, int]:
    total_months = (year * 12 + (month - 1)) + offset
    next_year = total_months // 12
    next_month = total_months % 12 + 1
    return next_year, next_month


def _add_demand_features(df: pd.DataFrame) -> pd.DataFrame:
    feature_df = df.copy().sort_values(by=["ward", "year", "month"]).reset_index(drop=True)
    month_angle = 2 * np.pi * feature_df["month"] / 12.0
    feature_df["month_sin"] = np.sin(month_angle)
    feature_df["month_cos"] = np.cos(month_angle)
    feature_df["population_per_tap"] = feature_df["population"] / feature_df["no_of_taps"].clip(lower=1)
    feature_df["taps_per_1000_population"] = (
        feature_df["no_of_taps"] / feature_df["population"].clip(lower=1)
    ) * 1000.0

    grouped = feature_df.groupby("ward", group_keys=False)["demand"]
    feature_df["lag_1"] = grouped.shift(1)
    feature_df["lag_3"] = grouped.shift(3)
    feature_df["lag_12"] = grouped.shift(12)
    feature_df["rolling_3"] = grouped.transform(lambda series: series.shift(1).rolling(3, min_periods=1).mean())
    feature_df["rolling_6"] = grouped.transform(lambda series: series.shift(1).rolling(6, min_periods=1).mean())
    feature_df["prior_mean"] = grouped.transform(lambda series: series.shift(1).expanding(min_periods=1).mean())

    global_demand_median = float(feature_df["demand"].median())

    feature_df["lag_1"] = feature_df["lag_1"].fillna(feature_df["prior_mean"]).fillna(global_demand_median)
    feature_df["lag_3"] = (
        feature_df["lag_3"].fillna(feature_df["rolling_3"]).fillna(feature_df["lag_1"]).fillna(global_demand_median)
    )
    feature_df["lag_12"] = (
        feature_df["lag_12"].fillna(feature_df["rolling_6"]).fillna(feature_df["lag_3"]).fillna(feature_df["lag_1"]).fillna(global_demand_median)
    )
    feature_df["rolling_3"] = feature_df["rolling_3"].fillna(feature_df["lag_1"]).fillna(global_demand_median)
    feature_df["rolling_6"] = feature_df["rolling_6"].fillna(feature_df["rolling_3"]).fillna(feature_df["lag_3"]).fillna(global_demand_median)

    return feature_df.drop(columns=["prior_mean"])


def _build_demand_training_frame(df: pd.DataFrame) -> tuple[pd.DataFrame, pd.Series]:
    feature_df = _add_demand_features(df).sort_values(by=["year", "month", "ward"]).reset_index(drop=True)
    return feature_df[CONS_FEATURES], feature_df["demand"]


def _predict_historical_demand(model, df: pd.DataFrame) -> pd.DataFrame:
    feature_df = _add_demand_features(df)
    feature_df["predicted_demand"] = model.predict(feature_df[CONS_FEATURES]).astype(float)
    return feature_df


def _apply_demand_growth_floor(history_df: pd.DataFrame, row: dict, raw_prediction: float) -> float:
    ward_history = history_df[history_df["ward"] == row["ward"]].sort_values(["year", "month"])
    same_month_history = ward_history[ward_history["month"] == row["month"]]

    adjusted_prediction = max(raw_prediction, 0.0)

    if not same_month_history.empty:
        last_same_month = same_month_history.iloc[-1]
        prior_population = max(float(last_same_month["population"]), 1.0)
        population_growth = max(float(row["population"]) / prior_population, 1.0)
        adjusted_prediction = max(adjusted_prediction, float(last_same_month["demand"]) * min(population_growth, 1.12))

    if len(ward_history) >= 3:
        adjusted_prediction = max(adjusted_prediction, float(ward_history.tail(3)["demand"].mean()) * 0.96)

    return adjusted_prediction


def _forecast_future_demand(model, historical_df: pd.DataFrame, future_df: pd.DataFrame) -> pd.DataFrame:
    rolling_history = historical_df.copy().sort_values(["ward", "year", "month"]).reset_index(drop=True)
    forecast_rows: list[dict] = []

    for row in future_df.sort_values(["year", "month", "ward"]).to_dict(orient="records"):
        candidate_row = {**row, "demand": 0.0}
        candidate_df = pd.concat([rolling_history, pd.DataFrame([candidate_row])], ignore_index=True)
        candidate_features = _add_demand_features(candidate_df)
        raw_prediction = float(model.predict(candidate_features.iloc[[-1]][CONS_FEATURES])[0])
        demand_prediction = _apply_demand_growth_floor(rolling_history, row, raw_prediction)

        completed_row = {**row, "demand": float(demand_prediction)}
        forecast_rows.append(completed_row)
        rolling_history = pd.concat([rolling_history, pd.DataFrame([completed_row])], ignore_index=True)

    return pd.DataFrame(forecast_rows)


def _evaluate_demand_models(df: pd.DataFrame) -> list[dict]:
    X, y = _build_demand_training_frame(df)

    split_index = max(int(len(df) * 0.8), 1)
    split_index = min(split_index, len(df) - 1)
    if split_index <= 0 or split_index >= len(df):
        return []

    X_train, X_test = X.iloc[:split_index], X.iloc[split_index:]
    y_train, y_test = y.iloc[:split_index], y.iloc[split_index:]

    comparison_models = [
        ("Linear Regression", LinearRegression()),
        ("Random Forest", RandomForestRegressor(n_estimators=150, random_state=42)),
        (
            "XGBoost",
            XGBRegressor(
                n_estimators=900,
                learning_rate=0.025,
                max_depth=5,
                min_child_weight=2,
                subsample=0.9,
                colsample_bytree=0.85,
                reg_alpha=0.1,
                reg_lambda=1.4,
                objective="reg:squarederror",
                random_state=42,
            ),
        ),
    ]

    results = []
    for name, model in comparison_models:
        model.fit(X_train, y_train)
        predictions = model.predict(X_test)
        rmse = float(np.sqrt(mean_squared_error(y_test, predictions)))
        results.append(
            {
                "model": name,
                "mae": round(float(mean_absolute_error(y_test, predictions)), 4),
                "rmse": round(rmse, 4),
                "r2": round(float(r2_score(y_test, predictions)), 4),
                "selected": name == "XGBoost",
            }
        )

    return results


@app.post("/train-model")
def train_model(file: UploadFile = File(...)):
    raw_df = _load_uploaded_dataframe(file)
    df, dataset_summary = _prepare_dataframe(raw_df, file.filename or "uploaded file")

    X_pop = df[POP_FEATURES]
    y_pop = df["population"]
    X_tap = df[TAP_FEATURES]
    y_tap = df["no_of_taps"]
    X_cons, y_cons = _build_demand_training_frame(df)

    models = _build_models()

    models["linear_regression"]["population"].fit(X_pop, y_pop)
    models["random_forest"]["population"].fit(X_pop, y_pop)
    models["xg_boost"]["population"].fit(X_pop, y_pop)

    models["linear_regression"]["taps"].fit(X_tap, y_tap)
    models["random_forest"]["taps"].fit(X_tap, y_tap)
    models["xg_boost"]["taps"].fit(X_tap, y_tap)

    models["random_forest"]["demand"].fit(X_cons, y_cons)
    models["xg_boost"]["demand"].fit(X_cons, y_cons)

    _save_models(models)
    _save_active_training_data(df)
    model_comparison = _evaluate_demand_models(df)

    deployed_results = {
        "population": {
            "model": "LinearRegression",
            **_metric_summary(models["linear_regression"]["population"], X_pop, y_pop),
        },
        "taps": {
            "model": "LinearRegression",
            **_metric_summary(models["linear_regression"]["taps"], X_tap, y_tap),
        },
        "consumption": {
            "model": "XGBRegressor",
            **_metric_summary(models["xg_boost"]["demand"], X_cons, y_cons),
        },
    }

    _save_training_summary({"model_comparison": model_comparison})

    return {
        "message": "Models trained and saved successfully.",
        "dataset_summary": dataset_summary,
        "required_columns": REQUIRED_COLUMNS,
        "deployed_models": {
            "population": str(DEPLOYED_MODEL_PATHS["population"].relative_to(BASE_DIR)),
            "taps": str(DEPLOYED_MODEL_PATHS["taps"].relative_to(BASE_DIR)),
            "consumption": str(DEPLOYED_MODEL_PATHS["demand"].relative_to(BASE_DIR)),
        },
        "results": deployed_results,
        "model_comparison": model_comparison,
        "notes": [
            "Fit MAE/RMSE/R2 are calculated on the training dataset used for fitting.",
            "time_series_cv_r2 is the mean TimeSeriesSplit R2 when enough rows are available.",
            "The analytics page uses the deployed combination: Linear Regression for population and taps, XGBoost for demand.",
            "Model comparison uses a chronological train-test split on the demand prediction task.",
        ],
    }


@app.get("/analytics")
def analytics():
    pop_model, tap_model, cons_model = _load_deployed_models()
    historical_base_df = _load_reference_dataframe()
    holiday_lookup = _monthly_holiday_lookup(historical_base_df)
    historical_min_year = int(historical_base_df["year"].min())
    historical_max_year = int(historical_base_df["year"].max())
    latest_historical_row = historical_base_df.sort_values(["year", "month"]).iloc[-1]
    last_historical_year = int(latest_historical_row["year"])
    last_historical_month = int(latest_historical_row["month"])
    forecast_years_count = 5
    forecast_months_count = forecast_years_count * 12
    forecast_start_year, forecast_start_month = _add_months(last_historical_year, last_historical_month, 1)
    forecast_end_year, forecast_end_month = _add_months(last_historical_year, last_historical_month, forecast_months_count)

    historical_df = _predict_historical_demand(cons_model, historical_base_df)
    X_cons = historical_df[CONS_FEATURES]
    y_cons = historical_df["demand"]
    X_cons_cv, y_cons_cv = _build_demand_training_frame(historical_base_df)

    mae = float(mean_absolute_error(y_cons, historical_df["predicted_demand"]))
    rmse = float(np.sqrt(mean_squared_error(y_cons, historical_df["predicted_demand"])))
    mape = _safe_mape(y_cons, historical_df["predicted_demand"])
    cv_r2 = _metric_summary(cons_model, X_cons_cv, y_cons_cv)["time_series_cv_r2"]

    comparison_df = historical_df.groupby(["year", "month"]).agg(
        demand=("demand", "sum"),
        predicted_demand=("predicted_demand", "sum"),
    ).reset_index()

    wards = range(1, 10)
    future_data = []
    for offset in range(forecast_months_count):
        year, month = _add_months(forecast_start_year, forecast_start_month, offset)
        for ward in wards:
            future_data.append(
                {
                    "year": year,
                    "ward": ward,
                    "month": month,
                    "holidays": holiday_lookup.get(month, 0),
                }
            )

    future_df = pd.DataFrame(future_data)
    future_df["population"] = pop_model.predict(future_df[POP_FEATURES])
    future_df["no_of_taps"] = tap_model.predict(future_df[TAP_FEATURES])

    future_df["population"] = future_df["population"].astype(float)
    future_df["no_of_taps"] = future_df["no_of_taps"].astype(float)
    future_df = _forecast_future_demand(cons_model, historical_base_df, future_df)

    historical_by_ward = historical_df.groupby("ward")["demand"].sum().to_dict()
    forecast_by_ward = future_df.groupby("ward")["demand"].sum().to_dict()
    sorted_wards = sorted(forecast_by_ward.items(), key=lambda item: item[1], reverse=True)
    priority_zones = []
    total_wards = len(sorted_wards)
    for index, (ward, forecast_total) in enumerate(sorted_wards, start=1):
        if index <= 3:
            priority = "High Priority"
        elif index <= 6:
            priority = "Medium Priority"
        else:
            priority = "Low Priority"

        priority_zones.append(
            {
                "rank": index,
                "ward": int(ward),
                "historical_demand": round(float(historical_by_ward.get(ward, 0.0)), 2),
                "forecasted_demand": round(float(forecast_total), 2),
                "priority": priority,
            }
        )

    historical_df["type"] = "Historical"
    future_df["type"] = "Forecast"
    final_df = pd.concat([historical_df, future_df], ignore_index=True).replace({np.nan: None})

    full_years = (
        final_df.groupby("year")["month"].nunique().reset_index(name="month_count").query("month_count == 12")["year"].tolist()
    )
    yearly_source_df = final_df[final_df["year"].isin(full_years)].copy()
    yearly_demand = yearly_source_df.groupby("year")["demand"].sum().reset_index()
    year_end_rows = (
        yearly_source_df.sort_values(["year", "month"])
        .groupby(["year", "ward"], as_index=False)
        .tail(1)
    )
    yearly_population = year_end_rows.groupby("year")["population"].sum().reset_index()
    yearly_taps = year_end_rows.groupby("year")["no_of_taps"].sum().reset_index()
    yearly_data = (
        yearly_demand.merge(yearly_population, on="year").merge(yearly_taps, on="year").sort_values("year").to_dict(orient="records")
    )

    peak_monthly_demand = historical_df.groupby(["year", "month"])["demand"].sum().reset_index()
    peak_monthly_row = peak_monthly_demand.loc[peak_monthly_demand["demand"].idxmax()]

    kpis = {
        "total_consumption": round(float(historical_df["demand"].sum() / 1000), 2),
        "average_forecasted_annual_demand": round(float(future_df["demand"].sum() / forecast_years_count / 1000), 2),
        "peak_annual_demand": int(historical_df.groupby("year")["demand"].sum().max() / 1000),
        "peak_annual_forecasted_demand": int(final_df.groupby("year")["demand"].sum().max() / 1000),
        "peak_demand_year": int(historical_df.groupby("year")["demand"].sum().idxmax()),
        "peak_forecasted_demand_year": int(final_df.groupby("year")["demand"].sum().idxmax()),
        "peak_monthly_demand": round(float(peak_monthly_row["demand"] / 1000), 2),
        "peak_demand_month": int(peak_monthly_row["month"]),
        "peak_demand_month_year": int(peak_monthly_row["year"]),
        "total_forecasted_connection": round(float(future_df["no_of_taps"].sum() / 1000), 2),
        "target_popn": round(
            float(final_df[(final_df["year"] == forecast_end_year) & (final_df["month"] == forecast_end_month)]["population"].sum() / 1000),
            2,
        ),
        "mae": round(mae, 2),
        "rmse": round(rmse, 2),
        "mape": f"{round(mape, 2)}%" if mape is not None else "N/A",
        "model_accuracy": f"{round(cv_r2 * 100, 2)}%" if cv_r2 is not None else "N/A",
    }

    training_summary = _load_training_summary() or {}
    model_comparison = training_summary.get("model_comparison", [])

    return {
        "kpis": kpis,
        "consumption": final_df.to_dict(orient="records"),
        "yearly_data": yearly_data,
        "comparision_data": comparison_df.to_dict(orient="records"),
        "priority_zones": priority_zones,
        "model_comparison": model_comparison,
        "meta": {
            "data_source": ACTIVE_TRAINING_DATA.name if ACTIVE_TRAINING_DATA.exists() else DEFAULT_ANALYTICS_DATA.name,
            "historical_year_range": {
                "start": historical_min_year,
                "end": historical_max_year,
            },
            "forecast_year_range": {
                "start": forecast_start_year,
                "end": forecast_end_year,
                "years": forecast_years_count,
                "start_month": forecast_start_month,
                "end_month": forecast_end_month,
            },
            "future_holiday_strategy": "monthly average holiday count from historical data",
            "deployed_models": {
                "population": str(DEPLOYED_MODEL_PATHS["population"].relative_to(BASE_DIR)),
                "taps": str(DEPLOYED_MODEL_PATHS["taps"].relative_to(BASE_DIR)),
                "consumption": str(DEPLOYED_MODEL_PATHS["demand"].relative_to(BASE_DIR)),
            },
            "evaluation_note": "MAE/RMSE/MAPE are historical-fit metrics on the analytics dataset.",
        },
    }


@app.get("/predict-consumption")
def predict_consumption(ward_id: int, year: int, month: int, holidays: int | None = None):
    if ward_id < 1 or ward_id > 9:
        raise HTTPException(status_code=400, detail="ward_id must be between 1 and 9.")
    if month < 1 or month > 12:
        raise HTTPException(status_code=400, detail="month must be between 1 and 12.")

    pop_model, tap_model, cons_model = _load_deployed_models()
    reference_df = _load_reference_dataframe()
    holiday_lookup = _monthly_holiday_lookup(reference_df)

    holidays_used = int(holiday_lookup.get(month, 0) if holidays is None else holidays)
    population = float(pop_model.predict(pd.DataFrame([{"ward": ward_id, "year": year, "month": month}]))[0])
    taps = float(
        tap_model.predict(
            pd.DataFrame([{"population": population, "ward": ward_id, "year": year, "month": month}])
        )[0]
    )
    future_row = pd.DataFrame(
        [
            {
                "ward": ward_id,
                "year": year,
                "month": month,
                "population": population,
                "no_of_taps": taps,
                "holidays": holidays_used,
            }
        ]
    )
    demand = float(_forecast_future_demand(cons_model, reference_df, future_row)["demand"].iloc[0])

    return {
        "inputs": {
            "ward_id": ward_id,
            "year": year,
            "month": month,
            "holidays": holidays_used,
        },
        "predictions": {
            "population": round(population, 2),
            "no_of_taps": round(taps, 2),
            "demand": round(demand, 2),
        },
        "models_used": {
            "population": str(DEPLOYED_MODEL_PATHS["population"].relative_to(BASE_DIR)),
            "taps": str(DEPLOYED_MODEL_PATHS["taps"].relative_to(BASE_DIR)),
            "consumption": str(DEPLOYED_MODEL_PATHS["demand"].relative_to(BASE_DIR)),
        },
    }


@app.get("/generate-dataset")
def generate_dataset():
    years = list(range(2072, 2082))
    months = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
    wards = list(range(1, 10))

    data = []
    for year in years:
        for month in months:
            for ward in wards:
                demand = random.randint(1000, 5000)
                population = random.randint(4000, 8000)
                holidays = random.randint(0, 5)
                taps = random.randint(100, 300)
                data.append([year, ward, month, demand, population, holidays, taps])

    df = pd.DataFrame(
        data,
        columns=["year", "ward", "month", "demand", "population", "holidays", "no_of_taps"],
    )
    target_path = BASE_DIR / "dataset.csv"
    df.to_csv(target_path, index=False)
    return {"message": "Dataset generated.", "path": str(target_path.relative_to(BASE_DIR)), "rows": len(df)}
