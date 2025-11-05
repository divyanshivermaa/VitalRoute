import os
import math
import pandas as pd
from typing import Tuple, Optional, List, Dict, Any

def get_pincode_coordinates(pincode: str, hospital_id: str = '') -> Tuple[float, float]:
    """
    Get coordinates for pincodes with realistic variations based on hospital_id.
    This ensures different hospitals in the same pincode have realistically different coordinates.
    """
    # Base coordinates for each pincode (centroid) - more precise coordinates
    pincode_coords = {
        '201206': (28.5355, 77.3910),  # Noida Sector 62
        '110001': (28.6562, 77.2410),  # Connaught Place, New Delhi
        '400001': (18.9447, 72.8252),  # Fort, Mumbai
        '560001': (12.9716, 77.5946),  # MG Road, Bangalore
        '600001': (13.0827, 80.2707),  # Parry's Corner, Chennai
        '700001': (22.5726, 88.3639),  # BBD Bag, Kolkata
        '380001': (23.0225, 72.5714),  # Ashram Road, Ahmedabad
        '500001': (17.3850, 78.4867),  # Abids, Hyderabad
        '411001': (18.5204, 73.8567),  # Shivajinagar, Pune
        '302001': (26.9124, 75.7873),  # MI Road, Jaipur
    }
    
    # Get base coordinates for the pincode
    base_lat, base_lon = pincode_coords.get(str(pincode).strip(), (0, 0))
    
    if base_lat == 0 and base_lon == 0:
        return (0, 0)
    
    # Generate consistent but varied coordinates based on hospital_id
    if hospital_id:
        # Create a more sophisticated hash for better distribution
        hash_str = f"{pincode}_{hospital_id}"
        hash_val = sum(ord(c) * (i+1) for i, c in enumerate(hash_str))
        
        # Generate offsets that vary more meaningfully (within ~2km)
        # Using sin/cos to create a more natural distribution
        angle = (hash_val % 360) * (3.14159 / 180)  # Convert to radians
        distance = 0.02 * (1 + (hash_val % 100) / 100.0)  # 0.02 to 0.04 degrees (~2-4km)
        
        # Calculate offsets (converting polar to cartesian)
        lat_offset = math.cos(angle) * distance
        lon_offset = math.sin(angle) * (distance / math.cos(math.radians(base_lat)))
        
        # Apply the offset to the base coordinates
        lat = base_lat + lat_offset
        lon = base_lon + lon_offset
        
        # Ensure coordinates are valid and within India's boundaries
        if (8.4 <= lat <= 37.6 and 68.7 <= lon <= 97.25):
            # Round to 6 decimal places (~11cm precision)
            return (round(lat, 6), round(lon, 6))
    
    # Fallback to base coordinates if no hospital_id or invalid coordinates
    return (round(base_lat, 6), round(base_lon, 6))

def load_data() -> pd.DataFrame:
    """
    Loads hospital data, cleans Pincode, and returns DataFrame without dropping rows based on coordinates.
    Uses the geocoded CSV.
    """
    # Get the absolute path to the data file
    current_dir = os.path.dirname(os.path.abspath(__file__))
    csv_path = os.path.join(current_dir, 'hospital_directory_geocoded.csv')
    print("Using geocoded hospital data")
    
    # Check if file exists
    if not os.path.exists(csv_path):
        raise FileNotFoundError(f"Hospital data file not found at: {csv_path}")
    
    try:
        # Read CSV with explicit encoding and handle mixed dtypes
        # Specify dtypes for problematic columns and use low_memory=False
        df = pd.read_csv(csv_path, encoding='latin1', low_memory=False)
        
        # Explicitly convert problematic columns to string type (except lat/lon and numeric columns)
        exclude_cols = ['lat', 'lon', 'Sr_No', 'State_ID', 'District_ID']
        problematic_cols = [col for col in df.columns if df.dtypes[col] == 'object' and col not in exclude_cols]
        for col in problematic_cols:
            df[col] = df[col].astype(str)
        
        # Convert lat/lon to numeric LAST, treating 'nan', 'NaN', empty strings as NaN
        df['lat'] = pd.to_numeric(df['lat'], errors='coerce')
        df['lon'] = pd.to_numeric(df['lon'], errors='coerce')
        
        # CLEAN PINCODE (CRITICAL for filtering)
        if 'Pincode' in df.columns:
            # Convert Pincode to string and extract all digits (up to 6)
            df['Pincode'] = df['Pincode'].astype(str).str.extract(r'(\d{1,6})', expand=False)
            # If no digits found, set to empty string
            df['Pincode'] = df['Pincode'].fillna('')
            # Ensure pincode is exactly 6 digits, pad with leading zeros if needed
            df['Pincode'] = df['Pincode'].str.zfill(6)
            # Log sample of cleaned pincodes
            print("\nSample of cleaned pincodes:")
            print(df[['Hospital_Name', 'Pincode']].head().to_string())

        # Note: lat/lon are already loaded from the geocoded CSV
        # Only fill missing coordinates later in the logic.py if needed
        
        # Add unique ID if not present
        if 'Sr_No' not in df.columns:
            df['Sr_No'] = range(1, len(df) + 1)
        
        # DO NOT drop rows based on coordinates - keep all hospitals for pincode matching
        print(f"Successfully loaded {len(df)} hospital records")
        return df
        
    except pd.errors.EmptyDataError:
        raise ValueError("The hospital data file is empty")
    except pd.errors.ParserError as e:
        raise ValueError(f"Error parsing CSV file: {str(e)}")
    except Exception as e:
        raise ValueError(f"Error loading hospital data: {str(e)}")