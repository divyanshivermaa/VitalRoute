import random
import math
import pandas as pd
import numpy as np
from typing import List, Dict, Optional
from data_loader import get_pincode_coordinates

# --- Helper Functions ---

def calculate_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Calculate the great circle distance between two points on earth.
    Returns distance in kilometers.
    """
    # Convert decimal degrees to radians
    lat1, lon1, lat2, lon2 = map(np.radians, [lat1, lon1, lat2, lon2])
    
    # Haversine formula
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    a = np.sin(dlat/2)**2 + np.cos(lat1) * np.cos(lat2) * np.sin(dlon/2)**2
    c = 2 * np.arcsin(np.sqrt(a))
    
    # Radius of earth in kilometers
    r = 6371
    return c * r

def predict_availability(hospital_id: int) -> Dict[str, int]:
    """
    Predict bed availability for a hospital based on its ID.
    This is a mock prediction function - replace with actual ML model.
    """
    # Simple deterministic prediction based on hospital ID
    # In production, this would use a trained ML model
    np.random.seed(hospital_id)
    return {
        'general_beds_free': max(0, np.random.randint(5, 50)),
        'icu_beds_free': max(0, np.random.randint(0, 10))
    }

# --- Main Logic Function ---

def filter_and_augment(df: pd.DataFrame, user_lat: float, user_lon: float, search_radius: float, pincode: Optional[str]) -> List[Dict]:
    """
    Filters hospitals by Pincode and returns the results.
    If no pincode is provided, returns all hospitals.
    """
    print("\n=== START DEBUG ===")
    print(f"Input: lat={user_lat}, lon={user_lon}, radius={search_radius}, pincode={pincode}")
    
<<<<<<< HEAD
    # Create a working copy to avoid modifying the original
    working_df = df.copy()
=======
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
>>>>>>> 9f77d112a6dfc083cbe524dfe053b19840ccb973
    
    # If no pincode provided, return empty list (pincode is required)
    if pincode is None:
        print("No pincode provided - returning empty list")
        return []
    
    # Clean the search pincode
    pincode_clean = str(pincode).strip()
    import re
    pincode_clean = re.sub(r'\D', '', pincode_clean)
    pincode_clean = pincode_clean.zfill(6)
    print(f"Cleaned search pincode: {pincode_clean}")
    
    # Clean all pincodes in the dataframe
    working_df['Pincode'] = working_df['Pincode'].astype(str).str.extract(r'(\d{1,6})', expand=False)
    working_df['Pincode'] = working_df['Pincode'].str.replace(r'\D', '', regex=True)
    working_df['Pincode'] = working_df['Pincode'].str.zfill(6)
    
    # Filter by exact pincode match
    initial_filter_df = working_df[working_df['Pincode'] == pincode_clean].copy()
    print(f"Found {len(initial_filter_df)} hospitals for pincode {pincode_clean}")
    
    if len(initial_filter_df) == 0:
        print("No hospitals found for this pincode")
        return []
    
    # --- Step 2: Calculate Centroid and Impute ---
    # Check if the filtered Pincode has ANY valid coordinates
    # Convert lat/lon to numeric, treating empty strings as NaN
    initial_filter_df['lat'] = pd.to_numeric(initial_filter_df['lat'], errors='coerce')
    initial_filter_df['lon'] = pd.to_numeric(initial_filter_df['lon'], errors='coerce')
    
    valid_coords = initial_filter_df.dropna(subset=['lat', 'lon'])
    
    if not valid_coords.empty:
        # Calculate the highly reliable average location from the valid coordinates
        pincode_centroid_lat = valid_coords['lat'].mean()
        pincode_centroid_lon = valid_coords['lon'].mean()
        print(f"Calculated centroid: lat={pincode_centroid_lat}, lon={pincode_centroid_lon}")
        
        # Impute missing coordinates with the centroid
        initial_filter_df['imputed_lat'] = initial_filter_df['lat'].fillna(pincode_centroid_lat)
        initial_filter_df['imputed_lon'] = initial_filter_df['lon'].fillna(pincode_centroid_lon)
        
        # Count how many were imputed
        imputed_count = initial_filter_df['lat'].isna().sum()
        print(f"Imputed coordinates for {imputed_count} hospitals")
    else:
        # Failsafe: If the entire Pincode has zero coordinates
        print("No valid coordinates found for this pincode")
        return []
    
    # --- Step 3: Calculate Distance, Sort, and Limit ---
    # Calculate distance using the imputed coordinates
    initial_filter_df['distance'] = initial_filter_df.apply(
        lambda row: calculate_distance(user_lat, user_lon, row['imputed_lat'], row['imputed_lon']), 
        axis=1
    )
    
    # Apply a final sanity radius filter and sort
    final_filter_df = initial_filter_df[initial_filter_df['distance'] <= search_radius]
    final_filter_df = final_filter_df.sort_values('distance')
    
    # Remove duplicates based on Hospital_Name only
    final_filter_df = final_filter_df.drop_duplicates(subset=['Hospital_Name'], keep='first')
    
<<<<<<< HEAD
    # Get up to 10 hospitals to ensure we have at least 5
    final_filter_df = final_filter_df.head(10)
=======
    # Log the top 5 hospitals being returned
    print("\nTop 5 hospitals by distance:")
    for idx, row in final_results_df.head(5).iterrows():
        print(f"{idx+1}. {row['Hospital_Name']} - {row.get('distance', 'N/A')} km")
>>>>>>> 6376a317592c9af144202469061852b10b589d57

    # --- Step 3: Augment and Limit Results ---
>>>>>>> 9f77d112a6dfc083cbe524dfe053b19840ccb973
    
    # Convert to list of dictionaries
    results = []
    for idx, row in final_filter_df.iterrows():
        # Determine if coordinates were imputed
        is_imputed = pd.isna(row['lat']) or (row['lat'] == pincode_centroid_lat and row['lon'] == pincode_centroid_lon)
        
<<<<<<< HEAD
        # Get specialty or care_type
        specialty = row.get('Specialties', '0')
        care_type = row.get('Hospital_Care_Type', '0')
        display_specialty = specialty if specialty and specialty != '0' else (care_type if care_type and care_type != '0' else 'General Hospital')
        
        # Get telephone or mobile number
        telephone = row.get('Telephone', '0')
        mobile = row.get('Mobile_Number', '0')
        emergency = row.get('Emergency_Num', '0')
        
        # Priority: Emergency > Telephone > Mobile
        contact = emergency if emergency and emergency != '0' else (telephone if telephone and telephone != '0' else (mobile if mobile and mobile != '0' else 'Not Available'))
        
        # Add combined address field for frontend
        address_parts = []
        if pd.notna(row['Address_Original_First_Line']) and row['Address_Original_First_Line'] != '0':
            address_parts.append(row['Address_Original_First_Line'])
        if pd.notna(row['Location']) and row['Location'] != '0':
            address_parts.append(row['Location'])
        if pd.notna(row['District']) and row['District'] != '0':
            address_parts.append(row['District'])
        if pd.notna(row['State']) and row['State'] != '0':
            address_parts.append(row['State'])
        if pd.notna(row['Pincode']) and row['Pincode'] != '0':
            address_parts.append(row['Pincode'])
        
        address = ', '.join(address_parts)
        
        result = {
            'Hospital_Name': row['Hospital_Name'],
            'Address': address,
            'Pincode': row['Pincode'],
            'Specialty': display_specialty,
            'Contact': contact,
            'lat': float(row['lat'] if not pd.isna(row['lat']) else pincode_centroid_lat),
            'lon': float(row['lon'] if not pd.isna(row['lon']) else pincode_centroid_lon),
            'real_distance_km': round(float(row['distance']), 2),
            'is_imputed': bool(is_imputed),
            'coordinates_estimated': bool(is_imputed)
=======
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
>>>>>>> 9f77d112a6dfc083cbe524dfe053b19840ccb973
        }
        
        # Add bed availability prediction
        hospital_id = row.get('Sr_No', idx)
        result.update(predict_availability(hospital_id))
        
        results.append(result)
    
    # Ensure we return at least 5 hospitals if available
    if len(results) < 5 and len(initial_filter_df) > len(results):
        print(f"Only {len(results)} hospitals in radius, adding more from pincode...")
        # Get more hospitals from the initial filtered list
        remaining_hospitals = initial_filter_df[~initial_filter_df.index.isin([r.get('index', idx) for idx, r in enumerate(results)])]
        remaining_hospitals = remaining_hospitals.sort_values('distance')
        # Remove duplicates from remaining hospitals as well
        remaining_hospitals = remaining_hospitals.drop_duplicates(subset=['Hospital_Name'], keep='first')
        remaining_hospitals = remaining_hospitals.head(5 - len(results))
        
        for idx, row in remaining_hospitals.iterrows():
            is_imputed = pd.isna(row['lat']) or (row['lat'] == pincode_centroid_lat and row['lon'] == pincode_centroid_lon)
            
            # Get specialty or care_type
            specialty = row.get('Specialties', '0')
            care_type = row.get('Hospital_Care_Type', '0')
            display_specialty = specialty if specialty and specialty != '0' else (care_type if care_type and care_type != '0' else 'General Hospital')
            
            # Get telephone or mobile number
            telephone = row.get('Telephone', '0')
            mobile = row.get('Mobile_Number', '0')
            emergency = row.get('Emergency_Num', '0')
            contact = emergency if emergency and emergency != '0' else (telephone if telephone and telephone != '0' else (mobile if mobile and mobile != '0' else 'Not Available'))
            
            # Add combined address field
            address_parts = []
            if pd.notna(row['Address_Original_First_Line']) and row['Address_Original_First_Line'] != '0':
                address_parts.append(row['Address_Original_First_Line'])
            if pd.notna(row['Location']) and row['Location'] != '0':
                address_parts.append(row['Location'])
            if pd.notna(row['District']) and row['District'] != '0':
                address_parts.append(row['District'])
            if pd.notna(row['State']) and row['State'] != '0':
                address_parts.append(row['State'])
            if pd.notna(row['Pincode']) and row['Pincode'] != '0':
                address_parts.append(row['Pincode'])
            
            address = ', '.join(address_parts)
            
            result = {
                'Hospital_Name': row['Hospital_Name'],
                'Address': address,
                'Pincode': row['Pincode'],
                'Specialty': display_specialty,
                'Contact': contact,
                'lat': float(row['lat'] if not pd.isna(row['lat']) else pincode_centroid_lat),
                'lon': float(row['lon'] if not pd.isna(row['lon']) else pincode_centroid_lon),
                'real_distance_km': round(float(row['distance']), 2),
                'is_imputed': bool(is_imputed),
                'coordinates_estimated': bool(is_imputed)
            }
            
            # Add bed availability prediction
            hospital_id = row.get('Sr_No', idx)
            result.update(predict_availability(hospital_id))
            
            results.append(result)
    
    # Final deduplication to ensure no duplicates in results
    unique_results = []
    seen_hospitals = set()
    
    for result in results:
        hospital_name = result['Hospital_Name']
        if hospital_name not in seen_hospitals:
            unique_results.append(result)
            seen_hospitals.add(hospital_name)
    
    print(f"\n=== END DEBUG ===")
    print(f"Returning {len(unique_results)} hospitals (removed {len(results) - len(unique_results)} duplicates)")
    
    return unique_results
