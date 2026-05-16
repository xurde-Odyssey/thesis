from fastapi import FastAPI, Request, Form
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.templating import Jinja2Templates
import pandas as pd
from prophet import Prophet
import json
import plotly
import plotly.express as px

app = FastAPI()
templates = Jinja2Templates(directory="templates")

def get_prediction(days: int):
    # Load and prep data
    df = pd.read_csv('upper.xlsx - Sheet1.csv')
    df_prophet = df[['Date', 'LTP']].rename(columns={'Date': 'ds', 'LTP': 'y'})
    df_prophet['ds'] = pd.to_datetime(df_prophet['ds'])
    
    # Train Prophet
    model = Prophet(daily_seasonality=True)
    model.fit(df_prophet)
    
    # Predict
    future = model.make_future_dataframe(periods=days)
    forecast = model.predict(future)
    
    # Create a Plotly chart
    fig = px.line(forecast, x='ds', y='yhat', title=f"Stock Forecast for {days} Days")
    # Add actual data points for context
    fig.add_scatter(x=df_prophet['ds'], y=df_prophet['y'], mode='markers', name='Actual')
    
    graphJSON = json.dumps(fig, cls=plotly.utils.PlotlyJSONEncoder)
    
    # Convert forecast tail to a format serializable by JSON
    forecast_data = forecast[['ds', 'yhat', 'yhat_lower', 'yhat_upper']].tail(days).to_dict('records')
    # Convert timestamps to strings for JSON
    for record in forecast_data:
        record['ds'] = record['ds'].strftime('%Y-%m-%d')
        
    return graphJSON, forecast_data

@app.get("/", response_class=HTMLResponse)
async def index(request: Request):
    return templates.TemplateResponse("index.html", {"request": request})

@app.post("/predict")
async def predict(days: int = Form(...)):
    graph, data = get_prediction(days)
    return JSONResponse(content={'graph': graph, 'forecast': data})

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)