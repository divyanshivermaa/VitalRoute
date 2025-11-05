import random
import math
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
    random.seed()
    
    try:
        # Generate a consistent hash if hospital_id is not None, otherwise use a random value
        if hospital_id is not None:
            # Create a hash from the hospital_id to ensure consistent results
            # Convert to string first to handle different types
            hashed = hash(str(hospital_id)) % 100
        else:
            # If no hospital_id, use a random value
            hashed = random.randint(0, 100)
            
        # Calculate base values with some randomness but consistent for same hospital_id
        general_base = 15 + (hashed % 10)  # Between 15-24
        icu_base = 5 + (hashed % 5)       # Between 5-9
        
        # Add some randomness that changes with each call
        general_random = random.randint(-5, 10)  # Smaller range for less fluctuation
        icu_random = random.randint(-2, 3)      # Even smaller range for ICU
        
        return {
            'general_beds_free': max(0, general_base + general_random),
            'icu_beds_free': max(0, icu_base + icu_random)
        }
        
    except Exception as e:
        # Fallback in case of any error
        print(f"Warning in predict_availability: {str(e)}")
        return {
            'general_beds_free': max(0, 15 + random.randint(-5, 10)),
            'icu_beds_free': max(0, 5 + random.randint(-2, 5))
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
        # First, try exact pincode match
        pincode_hospitals = df[df['Pincode_str'] == pincode].copy()
        
        if not pincode_hospitals.empty:
            # If we have hospitals with exact pincode, use only those
            df_filtered = pincode_hospitals
            pincode_priority = True
        else:
            # If no exact match, try same area code (first 3 digits)
            area_code = pincode[:3]
            area_hospitals = df[df['Pincode_str'].str.startswith(area_code)].copy()
            
            if not area_hospitals.empty:
                # Use hospitals from same area
                df_filtered = area_hospitals
                pincode_priority = True
            else:
                # If no area match, use all hospitals but mark as no pincode match
                df_filtered = df.copy()
                pincode_priority = False
    else:
        # If no pincode provided, use location-based search
        df_filtered = df.copy()
        pincode_priority = False

    # --- Step 2: Calculate Distance and (optionally) Apply Geo-Filter ---
    
    # Calculate distance for all filtered records; handle missing coords gracefully
    def _safe_distance(row):
        try:
            if pd.isna(row.get('lat')) or pd.isna(row.get('lon')):
                return None
            return calculate_distance(user_lat, user_lon, row['lat'], row['lon'])
        except Exception:
            return None
    df_filtered['distance'] = df_filtered.apply(_safe_distance, axis=1)

    # If a pincode was provided (exact or area), DO NOT filter by distance/coords.
    # Only filter by distance when no pincode was provided.
    if not pincode_priority:
        df_filtered = df_filtered[
            (df_filtered['distance'].notna()) & (df_filtered['distance'] <= search_radius)
        ].copy()

    if df_filtered.empty:
        return []

    # Sort by distance; entries without distance go last
    df_filtered.sort_values(by='distance', inplace=True, na_position='last')

    # --- Step 3: Augment and Limit Results ---
    
    results = []
    
    # Use .head(5) to limit the output to the closest 5 hospitals
    for index, row in df_filtered.head(5).iterrows(): 
        beds = predict_availability(int(row['Sr_No']))
        
        # Structure the final data payload
        hospital_data = {
            "Hospital_Name": row["Hospital_Name"],
            "Specialties": row.get("Discipline_Systems_of_Medicine", "General Care"),
            "Address": row["Address_Original_First_Line"],
            "real_distance_km": (round(row['distance'], 2) if pd.notna(row.get('distance')) else None),
            "general_beds_free": beds['general_beds_free'],
            "icu_beds_free": beds['icu_beds_free'],
            "Sr_No": int(row['Sr_No']),
            "Pincode": row.get('Pincode', ''),
            "Contact": row.get('Telephone', row.get('Mobile_Number', '')),
            "pincode_match": pincode_priority and (row.get('Pincode_str', '') == pincode),
            "area_match": pincode_priority and (row.get('Pincode_str', '').startswith(pincode[:3]) if pincode else False),
            "nearby_fallback": not pincode_priority,
            # include coordinates if present (frontend can compute distance)
            "lat": (row.get('lat') if pd.notna(row.get('lat')) else None),
            "lon": (row.get('lon') if pd.notna(row.get('lon')) else None)
        }
        results.append(hospital_data)

    return results