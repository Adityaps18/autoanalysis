import os
import pandas as pd
import numpy as np
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import Optional

from backend.analyzer import CarDataAnalyzer

app = FastAPI(title="Car Price Estimation & Analysis API")

# Allow CORS for development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

backend_dir = os.path.dirname(os.path.abspath(__file__))
workspace_dir = os.path.dirname(backend_dir)
frontend_dir = os.path.join(workspace_dir, 'frontend')

# Initialize analyzer
analyzer = CarDataAnalyzer()

class PredictionRequest(BaseModel):
    Brand: str
    Year: int
    Mileage: int
    Fuel_Type: str
    Transmission: str
    Owner_Type: str
    Engine: int
    Power: int
    Seats: int

@app.get("/api/analytics")
def get_analytics():
    if analyzer.df is None:
        raise HTTPException(status_code=500, detail="Dataset not loaded. Please run generator first.")
        
    return {
        "summary": analyzer.get_summary_stats(),
        "brand_analysis": analyzer.get_brand_analysis(),
        "depreciation_analysis": analyzer.get_depreciation_analysis(),
        "mileage_relation": analyzer.get_mileage_price_relation(250),
        "distributions": analyzer.get_distributions(),
        "feature_importances": analyzer.get_feature_importances()
    }

@app.post("/api/predict")
def predict_price(req: PredictionRequest):
    if analyzer.model is None or analyzer.df is None:
        raise HTTPException(status_code=500, detail="ML Model or Dataset not loaded.")
        
    # Convert input to DataFrame for model pipeline
    input_data = pd.DataFrame([{
        'Brand': req.Brand,
        'Year': req.Year,
        'Mileage': req.Mileage,
        'Fuel_Type': req.Fuel_Type,
        'Transmission': req.Transmission,
        'Owner_Type': req.Owner_Type,
        'Engine': req.Engine,
        'Power': req.Power,
        'Seats': req.Seats
    }])
    
    try:
        # Predict price (in Lakhs)
        predicted_price = float(analyzer.model.predict(input_data)[0])
        predicted_price = max(0.40, round(predicted_price, 2))
        
        # Calculate original price estimation for context
        # Find similar cars in dataset (same brand and similar engine class)
        brand_cars = analyzer.df[analyzer.df['Brand'] == req.Brand]
        if len(brand_cars) > 0:
            # Get closest match by engine or average of brand
            engine_diff = (brand_cars['Engine'] - req.Engine).abs()
            closest_cars = brand_cars[engine_diff == engine_diff.min()]
            est_original = float(closest_cars['Original_Price'].mean())
        else:
            est_original = predicted_price * 1.5 # fallback
            
        est_original = round(est_original, 2)
        if est_original < predicted_price:
            est_original = round(predicted_price * 1.25, 2)
            
        # Resale details breakdown
        depreciation_pct = round(((est_original - predicted_price) / est_original) * 100, 1)
        
        # Calculate factors (simple estimates based on age and mileage for UI representation)
        age = 2026 - req.Year
        age_depreciation_impact = round(15.0 * age, 1) # simple scaling for representation
        mileage_impact = round((req.Mileage / 10000.0) * 2.5, 1)
        
        return {
            "estimated_price_lakhs": predicted_price,
            "estimated_price_inr": int(predicted_price * 100000),
            "estimated_price_formatted": f"₹{predicted_price:.2f} Lakh",
            "original_price_lakhs": est_original,
            "original_price_formatted": f"₹{est_original:.2f} Lakh",
            "depreciation_percent": depreciation_pct,
            "age_impact_percent": min(85.0, age_depreciation_impact),
            "mileage_impact_percent": min(40.0, mileage_impact),
            "engine_power_ratio": round(req.Power / (req.Engine / 1000.0), 1) if req.Engine > 0 else 0
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Prediction error: {str(e)}")

@app.get("/api/cars")
def get_cars(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    search: Optional[str] = Query(None)
):
    if analyzer.df is None:
        raise HTTPException(status_code=500, detail="Dataset not loaded.")
        
    df_filtered = analyzer.df.copy()
    
    if search:
        search_lower = search.lower()
        df_filtered = df_filtered[
            df_filtered['Brand'].str.lower().str.contains(search_lower) |
            df_filtered['Fuel_Type'].str.lower().str.contains(search_lower) |
            df_filtered['Transmission'].str.lower().str.contains(search_lower)
        ]
        
    total_records = len(df_filtered)
    total_pages = int(np.ceil(total_records / limit))
    
    # Slice the dataframe for pagination
    start_idx = (page - 1) * limit
    end_idx = start_idx + limit
    sliced_df = df_filtered.iloc[start_idx:end_idx]
    
    # Replace NaN or infinity if any (though there shouldn't be)
    sliced_df = sliced_df.replace({np.nan: None, np.inf: None, -np.inf: None})
    
    records = sliced_df.to_dict(orient='records')
    
    return {
        "page": page,
        "limit": limit,
        "total_records": total_records,
        "total_pages": total_pages,
        "data": records
    }

# Check and mount static files last
if os.path.exists(frontend_dir):
    @app.get("/")
    async def read_index():
        index_file = os.path.join(frontend_dir, 'index.html')
        if os.path.exists(index_file):
            return FileResponse(index_file)
        return {"message": "Frontend index.html not found, but API is running."}

    app.mount("/", StaticFiles(directory=frontend_dir), name="frontend")
else:
    @app.get("/")
    async def read_index():
        return {"message": "Frontend directory not found, but API is running."}
