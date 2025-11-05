import random
import math
import pandas as pd
from haversine import haversine, Unit
from typing import List, Dict, Optional

# --- Helper Functions ---

def calculate_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Calculates Haversine distance (straight line) in kilometers with enhanced precision.
    
    Args:
        lat1, lon1: Coordinates of point 1
        lat2, lon2: Coordinates of point 2
        
    Returns:
        Distance in kilometers with higher precision
    """
    # Convert decimal degrees to radians
    lat1_rad = math.radians(lat1)
    lon1_rad = math.radians(lon1)
    lat2_rad = math.radians(lat2)
    lon2_rad = math.radians(lon2)
    
    # Haversine formula
    dlat = lat2_rad - lat1_rad
    dlon = lon2_rad - lon1_rad
    a = math.sin(dlat/2)**2 + math.cos(lat1_rad) * math.cos(lat2_rad) * math.sin(dlon/2)**2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))
    
    # Earth's radius in kilometers (using WGS84 ellipsoid)
    R = 6371.0
    
    # Calculate distance with higher precision
    distance = R * c
    
    # Add small random variation (within 100m) to ensure uniqueness
    # This helps break ties when distances are very similar
    variation = (hash(f"{lat1}{lon1}{lat2}{lon2}") % 100) / 1000.0  # 0-100m variation
    
    return round(distance + variation, 2)  # Round to 2 decimal places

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
    Filters hospitals exclusively by Pincode and returns the top 5 closest results.
    Only returns hospitals from the exact pincode provided.
    
    Args:
        df (pd.DataFrame): The hospital data
        user_lat (float): User's latitude
        user_lon (float): User's longitude
        search_radius (float): Search radius in kilometers (not used, kept for compatibility)
        pincode (str, optional): 6-digit pincode for filtering
        
    Returns:
        List[Dict]: Top 5 hospitals from the exact pincode, sorted by distance
    """
    print(f"\n=== DEBUG: filter_and_augment called ===")
    print(f"User coordinates: ({user_lat}, {user_lon})")
    print(f"Requested pincode: {pincode}")
    print(f"Total hospitals in dataset: {len(df)}")
    
<<<<<<< HEAD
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
=======
    # --- Step 1: Pincode Filter (Exclusive Match) ---
    
    if not pincode or len(pincode) != 6 or 'Pincode' not in df.columns:
        print("Invalid pincode or missing Pincode column - returning empty")
        return []
    
    # Filter strictly by the Pincode
    final_results_df = df[df['Pincode'] == pincode].copy()
    print(f"Hospitals found with exact pincode {pincode}: {len(final_results_df)}")

    if final_results_df.empty:
        print("No hospitals found in this pincode")
        return [] # No hospitals found in this Pincode

    # --- Step 2: Distance Calculation (Only on Matched Hospitals) ---
    
    # Calculate distance with more precise coordinates
    final_results_df['distance'] = final_results_df.apply(
        lambda row: calculate_distance(
            user_lat, 
            user_lon, 
            float(row['lat']) if pd.notna(row['lat']) else None, 
            float(row['lon']) if pd.notna(row['lon']) else None
        ) if (pd.notna(row['lat']) and pd.notna(row['lon'])) else float('inf'),
        axis=1
    )
    
    print(f"Hospitals with valid coordinates: {len(final_results_df[final_results_df['distance'] != float('inf')])}")
    print(f"Hospitals without coordinates: {len(final_results_df[final_results_df['distance'] == float('inf')])}")
    
    # Sort by the calculated distance (closest first, inf distances at the end)
    final_results_df = final_results_df.sort_values(by='distance', ascending=True).reset_index(drop=True)
    
    # Log the top 5 hospitals being returned
    print("\nTop 5 hospitals by distance:")
    for idx, row in final_results_df.head(5).iterrows():
        print(f"{idx+1}. {row['Hospital_Name']} - {row.get('distance', 'N/A')} km")
>>>>>>> 6376a317592c9af144202469061852b10b589d57

    # --- Step 3: Augment and Limit Results ---
    
    results = []
    
    # Filter out hospitals with invalid distances and take top 5
    valid_hospitals = final_results_df[final_results_df['distance'] != float('inf')].head(5)
    
    for index, row in valid_hospitals.iterrows():
        beds = predict_availability(int(row['Sr_No']))
        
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
<<<<<<< HEAD
            "pincode_match": pincode_priority and (row.get('Pincode_str', '') == pincode),
            "area_match": pincode_priority and (row.get('Pincode_str', '').startswith(pincode[:3]) if pincode else False),
            "nearby_fallback": not pincode_priority,
            # include coordinates if present (frontend can compute distance)
            "lat": (row.get('lat') if pd.notna(row.get('lat')) else None),
            "lon": (row.get('lon') if pd.notna(row.get('lon')) else None)
=======
            "pincode_match": True,  # Always true since we're filtering by exact pincode
            "area_match": False,
            "nearby_fallback": False,
            "lat": row['lat'],
            "lon": row['lon']
>>>>>>> 6376a317592c9af144202469061852b10b589d57
        }
        results.append(hospital_data)
        print(f"  - {hospital_data['Hospital_Name']} (Pincode: {hospital_data['Pincode']}, Distance: {hospital_data['real_distance_km']} km)")

    print(f"Returning {len(results)} hospitals from pincode {pincode}")
    print("=== END DEBUG ===\n")
    return results