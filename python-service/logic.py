import numpy as np
import pandas as pd
from haversine import haversine, Unit
from typing import List, Dict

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

def filter_and_augment(df: pd.DataFrame, user_lat: float, user_lon: float, search_radius: float = 30, pincode: str = None):
    """
    Filter hospitals by pincode and distance, then augment with additional information.
    
    Args:
        df (pd.DataFrame): The hospital data
        user_lat (float): User's latitude
        user_lon (float): User's longitude
        search_radius (float): Search radius in kilometers (default: 30)
        pincode (str, optional): 6-digit pincode for filtering
        
    Returns:
        List[Dict]: Top 5 filtered and augmented hospital records, sorted by distance
    """
    try:
        # Make a copy to avoid modifying the original dataframe
        df = df.copy()
        
        # Step 1: Filter by pincode if provided
        if pincode and 'Pincode' in df.columns:
            df = df[df['Pincode'].astype(str) == str(pincode)].copy()
            if df.empty:
                return []  # No hospitals found for this pincode
        
        # Step 2: Calculate distance for each hospital
        df['distance_km'] = df.apply(
            lambda row: calculate_distance(
                user_lat, user_lon,
                row['lat'], row['lon']
            ),
            axis=1
        )
        
        # Step 3: Filter by distance
        filtered = df[df['distance_km'] <= search_radius].copy()
        
        if filtered.empty:
            return []  # No hospitals within the search radius
            
        # Step 4: Sort by distance and get top 5
        filtered = filtered.sort_values('distance_km').head(5)
        
        # Step 5: Convert to list of dictionaries and add additional fields
        result = []
        for _, row in filtered.iterrows():
            hospital = row.to_dict()
            
            # Add real distance for display
            hospital['real_distance_km'] = round(hospital['distance_km'], 2)
            
            # Add bed availability prediction
            bed_availability = predict_availability(hospital.get('Hospital_ID'))
            hospital.update(bed_availability)
            
            # Clean up any NaN or None values
            for key, value in hospital.items():
                if pd.isna(value) or value == 'nan' or value == 'None':
                    hospital[key] = None
            
            result.append(hospital)
        
        # Final sort by distance (redundant but ensures correct order)
        result.sort(key=lambda x: x['real_distance_km'])
        
        return result
        
    except Exception as e:
        print(f"Error in filter_and_augment: {str(e)}")
        raise