import random
import math
import pandas as pd
import numpy as np
from typing import List, Dict, Optional, Tuple
from functools import lru_cache
from data_loader import get_pincode_coordinates
from datetime import datetime

# --- Helper Functions ---

def calculate_distance_batch(lats1: np.ndarray, lons1: np.ndarray, 
                          lats2: np.ndarray, lons2: np.ndarray) -> np.ndarray:
    """
    Vectorized calculation of great circle distances between points.
    All inputs should be numpy arrays in radians.
    Returns distances in kilometers.
    """
    dlat = lats2 - lats1
    dlon = lons2 - lons1
    a = np.sin(dlat/2)**2 + np.cos(lats1) * np.cos(lats2) * np.sin(dlon/2)**2
    return 6371 * 2 * np.arcsin(np.sqrt(a))

@lru_cache(maxsize=1000)
def predict_availability(hospital_id: int) -> Dict[str, int]:
    """
    Predict bed availability for a hospital based on its ID with caching.
    This is a mock prediction function - replace with actual ML model.
    """
    # Use current hour to make availability vary by time of day
    hour = datetime.now().hour
    np.random.seed(hospital_id + (hour // 4))  # Change every 4 hours
    
    # More realistic availability based on time of day
    base_beds = 5 + (hospital_id % 20)  # 5-25 beds
    time_factor = 0.8 + 0.4 * np.sin(hour * np.pi / 12)  # Varies between 0.4-1.2
    
    available_beds = int(max(1, base_beds * time_factor))
    
    return {
        'general_beds_free': available_beds,
        'icu_beds_free': max(0, np.random.randint(0, min(10, available_beds // 3)))
    }

# --- Main Logic Function ---

def process_hospital_dataframe(df: pd.DataFrame) -> pd.DataFrame:
    """Pre-process the hospital dataframe for faster lookups."""
    # Create a clean copy to avoid SettingWithCopyWarning
    df = df.copy()
    
    # Convert pincode to string and clean it
    df['Pincode_str'] = df['Pincode'].astype(str).str.extract('(\d+)', expand=False)
    
    # Pre-compute address components
    df['full_address'] = (
        df['Address_Original_First_Line'].fillna('') + ', ' +
        df['Location'].fillna('') + ', ' +
        df['District'].fillna('') + ', ' +
        df['State'].fillna('') + ' ' +
        df['Pincode'].fillna('').astype(str)
    ).str.replace('(, )+', ', ').str.strip(', ')
    
    # Clean up specialty information
    df['Specialty'] = np.where(
        (df['Specialties'] != '0') & (df['Specialties'].notna()),
        df['Specialties'],
        np.where(
            (df['Hospital_Care_Type'] != '0') & (df['Hospital_Care_Type'].notna()),
            df['Hospital_Care_Type'],
            'General Hospital'
        )
    )
    
    # Clean contact information
    df['Contact'] = np.select(
        [
            (df['Emergency_Num'] != '0') & (df['Emergency_Num'].notna()),
            (df['Telephone'] != '0') & (df['Telephone'].notna()),
            (df['Mobile_Number'] != '0') & (df['Mobile_Number'].notna())
        ],
        [df['Emergency_Num'], df['Telephone'], df['Mobile_Number']],
        default='Not Available'
    )
    
    return df

def filter_hospitals_by_pincode(df: pd.DataFrame, pincode: str) -> Tuple[pd.DataFrame, bool]:
    """Filter hospitals by pincode and return filtered dataframe and if it's an exact match."""
    if not pincode or len(pincode) != 6:
        return df, False
        
    pincode = pincode.strip()
    
    # Try exact match first
    exact_match = df[df['Pincode_str'] == pincode]
    if not exact_match.empty:
        return exact_match, True
        
    # Try area code match (first 3 digits)
    area_code = pincode[:3]
    area_match = df[df['Pincode_str'].str.startswith(area_code, na=False)]
    
    return area_match, False

def calculate_hospital_distances(df: pd.DataFrame, user_lat: float, user_lon: float) -> pd.Series:
    """Calculate distances from user to all hospitals in the dataframe."""
    # Filter out rows with missing coordinates
    valid_coords = df[['lat', 'lon']].notna().all(axis=1)
    if not valid_coords.any():
        return pd.Series(np.nan, index=df.index)
    
    # Convert to numpy arrays for vectorized operations
    hospital_lats = np.radians(df.loc[valid_coords, 'lat'].astype(float))
    hospital_lons = np.radians(df.loc[valid_coords, 'lon'].astype(float))
    
    # Calculate distances
    distances = np.full(len(df), np.nan)
    distances[valid_coords] = calculate_distance_batch(
        np.radians(user_lat),
        np.radians(user_lon),
        hospital_lats,
        hospital_lons
    )
    
    return pd.Series(distances, index=df.index)

def filter_and_augment(df: pd.DataFrame, user_lat: float, user_lon: float, 
                     search_radius: float, pincode: Optional[str] = None) -> List[Dict]:
    """
    Efficiently filters and augments hospital data based on location and pincode.
    Returns a list of hospital dictionaries with relevant information.
    """
    try:
        start_time = datetime.now()
        
        # Pre-process the dataframe if not already done
        if 'Pincode_str' not in df.columns:
            df = process_hospital_dataframe(df)
        
        # Make a working copy to avoid modifying the original
        df = df.copy()
        
        # --- Step 1: Filter by Pincode (if provided) ---
        pincode_priority = False
        if pincode and len(pincode) == 6:
            pincode = str(pincode).strip()
            
            # Try exact pincode match first
            pincode_mask = df['Pincode_str'] == pincode
            if pincode_mask.any():
                df_filtered = df[pincode_mask].copy()
                pincode_priority = True
            else:
                # Try area code match (first 3 digits)
                area_code = pincode[:3]
                area_mask = df['Pincode_str'].str.startswith(area_code, na=False)
                if area_mask.any():
                    df_filtered = df[area_mask].copy()
                    pincode_priority = True
                else:
                    # No matches, use all hospitals but mark as no pincode match
                    df_filtered = df.copy()
        else:
            # No pincode provided, use all hospitals
            df_filtered = df.copy()
        
        # --- Step 2: Calculate Distances ---
        df_filtered['distance'] = calculate_hospital_distances(df_filtered, user_lat, user_lon)
        
        # --- Step 3: Filter by Distance (if no pincode priority) ---
        if not pincode_priority:
            df_filtered = df_filtered[
                (df_filtered['distance'].notna()) & 
                (df_filtered['distance'] <= search_radius)
            ].copy()
        
        if df_filtered.empty:
            return []
        
        # --- Step 4: Sort and Limit Results ---
        df_filtered = df_filtered.sort_values('distance', na_position='last')
        
        # Limit to top 20 results for performance
        max_results = 20
        df_filtered = df_filtered.head(max_results)
        
        # --- Step 5: Prepare Results ---
        results = []
        for idx, row in df_filtered.iterrows():
            try:
                hospital_id = int(row.get('Sr_No', hash(row['Hospital_Name']) % 10000))
                beds = predict_availability(hospital_id)
                
                # Prepare address components
                address_parts = []
                if pd.notna(row.get('Address_Original_First_Line')) and row['Address_Original_First_Line'] != '0':
                    address_parts.append(row['Address_Original_First_Line'])
                if pd.notna(row.get('Location')) and row['Location'] != '0':
                    address_parts.append(row['Location'])
                if pd.notna(row.get('District')) and row['District'] != '0':
                    address_parts.append(row['District'])
                if pd.notna(row.get('State')) and row['State'] != '0':
                    address_parts.append(row['State'])
                if pd.notna(row.get('Pincode')) and row['Pincode'] != '0':
                    address_parts.append(str(row['Pincode']))
                
                address = ', '.join(address_parts) if address_parts else 'Address not available'
                
                # Get contact information
                telephone = row.get('Telephone', '0')
                mobile = row.get('Mobile_Number', '0')
                emergency = row.get('Emergency_Num', '0')
                contact = emergency if emergency and emergency != '0' else (
                    telephone if telephone and telephone != '0' else (
                        mobile if mobile and mobile != '0' else 'Not Available'
                    )
                )
                
                # Get specialty information
                specialty = row.get('Specialty', '0')
                care_type = row.get('Hospital_Care_Type', '0')
                display_specialty = specialty if specialty and specialty != '0' else (
                    care_type if care_type and care_type != '0' else 'General Hospital'
                )
                
                result = {
                    'Hospital_Name': row['Hospital_Name'],
                    'Address': address,
                    'Pincode': row.get('Pincode', ''),
                    'Specialty': display_specialty,
                    'Specialties': row.get('Specialties', ''),
                    'Contact': contact,
                    'Telephone': telephone if telephone != '0' else 'Not Available',
                    'Mobile_Number': mobile if mobile != '0' else 'Not Available',
                    'Emergency_Num': emergency if emergency != '0' else 'Not Available',
                    'lat': float(row['lat']) if pd.notna(row.get('lat')) else None,
                    'lon': float(row['lon']) if pd.notna(row.get('lon')) else None,
                    'real_distance_km': round(float(row['distance']), 2) if pd.notna(row.get('distance')) else None,
                    'general_beds_free': beds['general_beds_free'],
                    'icu_beds_free': beds['icu_beds_free'],
                    'Sr_No': hospital_id,
                    'pincode_match': pincode_priority and (row.get('Pincode_str') == pincode),
                    'area_match': pincode_priority and (row.get('Pincode_str', '').startswith(pincode[:3]) if pincode else False),
                    'nearby_fallback': not pincode_priority,
                    'State': row.get('State', ''),
                    'District': row.get('District', ''),
                    'Location': row.get('Location', ''),
                    'Hospital_Care_Type': row.get('Hospital_Care_Type', '')
                }
                results.append(result)
            except Exception as e:
                print(f"Error processing hospital {row.get('Hospital_Name', 'unknown')}: {str(e)}")
                continue
        
        # Log performance
        duration = (datetime.now() - start_time).total_seconds()
        print(f"Processed {len(results)} hospitals in {duration:.3f} seconds")
        
        return results
        
    except Exception as e:
        print(f"Error in filter_and_augment: {str(e)}")
        raise
        display_specialty = specialty if specialty and specialty != '0' else (care_type if care_type and care_type != '0' else 'General Hospital')
        
        # Get telephone or mobile number
        telephone = row.get('Telephone', '0')
        mobile = row.get('Mobile_Number', '0')
        emergency = row.get('Emergency_Num', '0')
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
        
        # Predict bed availability
        beds = predict_availability(int(row.get('Sr_No', idx)))
        
        result = {
            'Hospital_Name': row['Hospital_Name'],
            'Address': address,
            'Pincode': row['Pincode'],
            'Specialty': display_specialty,
            'Contact': contact,
            'lat': float(row['lat']) if pd.notna(row['lat']) else None,
            'lon': float(row['lon']) if pd.notna(row['lon']) else None,
            'real_distance_km': round(float(row['distance']), 2) if pd.notna(row['distance']) else None,
            'general_beds_free': beds['general_beds_free'],
            'icu_beds_free': beds['icu_beds_free'],
            'Sr_No': int(row.get('Sr_No', idx)),
            'pincode_match': pincode_priority and (row.get('Pincode_str', '') == pincode),
            'area_match': pincode_priority and (row.get('Pincode_str', '').startswith(pincode[:3]) if pincode else False),
            'nearby_fallback': not pincode_priority
        }
        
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
