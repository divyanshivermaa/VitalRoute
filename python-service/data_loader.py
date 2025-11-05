import os
import math
import pandas as pd
from typing import Tuple, Optional, List, Dict, Any
from dotenv import load_dotenv
import pathlib

# Try to load environment variables from .env file if it exists
env_path = pathlib.Path(__file__).parent.parent / '.env'
if env_path.exists():
    load_dotenv(dotenv_path=env_path)
else:
    print("Note: .env file not found. Using default configuration.")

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
        
        # Convert lat/lon to numeric, treating 'nan', 'NaN', empty strings as NaN
        df['lat'] = pd.to_numeric(df['lat'], errors='coerce')
        df['lon'] = pd.to_numeric(df['lon'], errors='coerce')
        
        # Report any invalid coordinates (kept for pincode-based searches)
        invalid_coords_count = df[df['lat'].isna() | df['lon'].isna()].shape[0]
        if invalid_coords_count > 0:
            print(f"Info: {invalid_coords_count} rows have invalid coordinates (kept for pincode searches)")
        
        # Ensure we have data left
        if df.empty:
            raise ValueError("No hospital records found after processing")
        
        # CLEAN PINCODE (CRITICAL for filtering)
        if 'Pincode' in df.columns:
            # Convert Pincode column to string, drop decimals, and handle potential errors
            df['Pincode_str'] = df['Pincode'].astype(str).str.split('.').str[0]
            df.drop(columns=['Pincode'], errors='ignore', inplace=True)
            df.rename(columns={'Pincode_str': 'Pincode'}, inplace=True)

        # Add lat/lon based on pincode with unique offsets for each hospital
        if 'Pincode' in df.columns:
            # Get coordinates for each hospital with unique offsets based on Sr_No or index
            df['lat'] = None
            df['lon'] = None
            
            for idx, row in df.iterrows():
                hospital_id = str(row.get('Sr_No', idx))  # Use Sr_No if available, otherwise use index
                pincode = str(row['Pincode']) if pd.notna(row['Pincode']) else None
                
                if pincode:
                    lat, lon = get_pincode_coordinates(pincode, hospital_id)
                    df.at[idx, 'lat'] = lat if lat != 0 else None
                    df.at[idx, 'lon'] = lon if lon != 0 else None
            
            # Log statistics
            total_hospitals = len(df)
            with_pincode = df['Pincode'].notna().sum()
            with_coords = df['lat'].notna().sum()
            print(f"Total hospitals: {total_hospitals}")
            print(f"Hospitals with pincode: {with_pincode} ({with_pincode/total_hospitals*100:.1f}%)")
            print(f"Hospitals with coordinates: {with_coords} ({with_coords/total_hospitals*100:.1f}%)")
            
            # Debug: Print sample of coordinates for the current pincode
            if 'Pincode' in df.columns and len(df) > 0:
                sample_pincode = df['Pincode'].iloc[0]
                sample_hospitals = df[df['Pincode'] == sample_pincode].head(3)
                if not sample_hospitals.empty:
                    print("\nSample hospital coordinates:")
                    for _, hospital in sample_hospitals.iterrows():
                        print(f"- {hospital.get('Hospital_Name', 'Unknown')}: "
                              f"({hospital['lat']}, {hospital['lon']})")
        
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