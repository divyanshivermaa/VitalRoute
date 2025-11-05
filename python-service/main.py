from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
from typing import List, Dict, Optional
from data_loader import load_data
from logic import filter_and_augment

# Initialize FastAPI app
app = FastAPI(
    title="VitalRoute AI Data Service",
    description="API for hospital data and routing information",
    version="1.0.0"
)

# CORS middleware configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load hospital data on startup
hospital_df = None

@app.on_event("startup")
async def startup_event():
    global hospital_df
    try:
        hospital_df = load_data()
        print(f"Successfully loaded {len(hospital_df)} hospital records")
    except Exception as e:
        print(f"Error loading hospital data: {str(e)}")
        raise

# Health check endpoint
@app.get("/")
async def health_check():
    return {
        "status": "healthy",
        "service": "VitalRoute AI Data Service",
        "hospitals_loaded": len(hospital_df) if hospital_df is not None else 0
    }

# Main endpoint to get nearby hospitals
@app.get("/api/data/hospitals", response_model=List[Dict])
async def get_nearby_hospitals(
    lat: float = Query(..., description="Latitude of the user's location"),
    lon: float = Query(..., description="Longitude of the user's location"),
    radius: float = Query(30, description="Search radius in kilometers", gt=0, le=100),
    pincode: str = Query(None, description="Optional pincode for filtering")
):
    global hospital_df
    if hospital_df is None:
        hospital_df = load_data()

    try:
        # Validate coordinates
        if not (-90 <= lat <= 90) or not (-180 <= lon <= 180):
            raise HTTPException(
                status_code=400,
                detail="Invalid coordinates. Latitude must be between -90 and 90, and longitude between -180 and 180."
            )

        # Get filtered and augmented hospital data
        results = filter_and_augment(
            hospital_df,
            user_lat=lat,
            user_lon=lon,
            search_radius=radius,
            pincode=pincode
        )
        
        return results

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Test endpoint to debug data loading
@app.get("/api/test")
async def test_data():
    global hospital_df
    if hospital_df is None:
        hospital_df = load_data()
    
    # Test pincode 226010
    test_pincode = "226010"
    
    # Check what pincodes actually exist
    up_hospitals = hospital_df[hospital_df['State'] == 'Uttar Pradesh']
    unique_pincodes = up_hospitals['Pincode'].unique()[:10]  # First 10 unique pincodes
    
    filtered = hospital_df[(hospital_df['State'] == 'Uttar Pradesh') & (hospital_df['Pincode'] == test_pincode)]
    
    # Check actual values
    sample_data = []
    for idx, row in filtered.head(3).iterrows():
        sample_data.append({
            "Hospital_Name": row['Hospital_Name'],
            "lat": row['lat'],
            "lon": row['lon']
        })
    
    return {
        "total_hospitals": len(hospital_df),
        "up_226010_count": len(filtered),
        "unique_pincodes": unique_pincodes.tolist(),
        "sample": sample_data
    }

# Run the application with uvicorn when executed directly
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)