import numpy as np
import pandas as pd
from haversine import haversine, Unit
from typing import List, Dict, Optional

# --- Helper Functions ---

def calculate_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculates Haversine distance (straight line) in kilometers."""
    coords1 = (lat1, lon1)
    coords2 = (lat2, lon2)
    return haversine(coords1, coords2, unit=Unit.KILOMETERS)

def predict_availability(hospital_id) -> Dict[str, int]:
    """
    Simulates dynamic, real-time bed availability.
    
    Args:
        hospital_id: The hospital ID (can be None or any hashable type)
        
    Returns:
        Dictionary with bed availability information
    """
    np.random.seed()
    
    try:
        # Generate a consistent hash if hospital_id is not None, otherwise use a random value
        if hospital_id is not None:
            # Create a hash from the hospital_id to ensure consistent results
            # Convert to string first to handle different types
            hashed = hash(str(hospital_id)) % 100
        else:
            # If no hospital_id, use a random value
            hashed = np.random.randint(0, 100)
            
        # Calculate base values with some randomness but consistent for same hospital_id
        general_base = 15 + (hashed % 10)  # Between 15-24
        icu_base = 5 + (hashed % 5)       # Between 5-9
        
        # Add some randomness that changes with each call
        general_random = np.random.randint(-5, 10)  # Smaller range for less fluctuation
        icu_random = np.random.randint(-2, 3)      # Even smaller range for ICU
        
        return {
            'general_beds_free': max(0, general_base + general_random),
            'icu_beds_free': max(0, icu_base + icu_random)
        }
        
    except Exception as e:
        # Fallback in case of any error
        print(f"Warning in predict_availability: {str(e)}")
        return {
            'general_beds_free': max(0, 15 + np.random.randint(-5, 10)),
            'icu_beds_free': max(0, 5 + np.random.randint(-2, 5))
        }

# --- Main Logic Function ---

def filter_and_augment(df: pd.DataFrame, user_lat: float, user_lon: float, search_radius: float, pincode: Optional[str]) -> List[Dict]:
    """
    Filters hospitals first by Pincode, then by distance, and augments with predictions.
    Returns the top 5 closest results.
    
    Args:
        df (pd.DataFrame): The hospital data
        user_lat (float): User's latitude
        user_lon (float): User's longitude
        search_radius (float): Search radius in kilometers
        pincode (str, optional): 6-digit pincode for filtering
        
    Returns:
        List[Dict]: Top 5 filtered and augmented hospital records, sorted by distance
    """
    # --- Step 1: Initial Filter (Pincode or Full Dataset) ---
    
    # Assume the Pincode column is 'Pincode' and convert to string for robust comparison
    df['Pincode_str'] = df['Pincode'].astype(str).str.split('.').str[0]

    if pincode and len(pincode) == 6:
        # Filter strictly by the 6-digit Pincode
        initial_filter_df = df[df['Pincode_str'] == pincode].copy()
    else:
        # Fallback: Use the entire dataset if Pincode is invalid or missing
        initial_filter_df = df.copy()

    # If no results found with Pincode, fallback to a broader State/District search (optional)
    # For now, we proceed with whatever we have:
    if initial_filter_df.empty:
        return []

    # --- Step 2: Calculate Distance and Apply Geo-Filter ---

    # Calculate distance for all filtered records
    initial_filter_df['distance'] = initial_filter_df.apply(
        lambda row: calculate_distance(user_lat, user_lon, row['lat'], row['lon']), 
        axis=1
    )
    
    # Apply the search radius filter (e.g., within 30km)
    final_results_df = initial_filter_df[initial_filter_df['distance'] <= search_radius].copy()
    
    # Sort results by the calculated distance (closest first)
    final_results_df.sort_values(by='distance', inplace=True)

    # --- Step 3: Augment and Limit Results ---
    
    results = []
    
    # Use .head(5) to limit the output to the closest 5 hospitals
    for index, row in final_results_df.head(5).iterrows(): 
        beds = predict_availability(int(row['Sr_No']))
        
        # Structure the final data payload
        hospital_data = {
            "Hospital_Name": row["Hospital_Name"],
            "Specialties": row.get("Discipline_Systems_of_Medicine", "General Care"),
            "Address": row["Address_Original_First_Line"],
            "real_distance_km": round(row['distance'], 2),
            "general_beds_free": beds['general_beds_free'],
            "icu_beds_free": beds['icu_beds_free'],
            "Sr_No": int(row['Sr_No'])
        }
        results.append(hospital_data)

    return results