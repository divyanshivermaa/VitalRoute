import os
import pandas as pd
from typing import Tuple, Optional, List, Dict, Any

def parse_coordinates(coord_str: str) -> Tuple[Optional[float], Optional[float]]:
    """
    Parse latitude and longitude from a string in format 'lat, lon' or similar variations.
    Returns (None, None) if parsing fails.
    """
    if pd.isna(coord_str) or not isinstance(coord_str, str):
        return None, None
    
    try:
        # Handle different coordinate formats
        if ',' in coord_str:
            # Format: "lat, lon" or "lat,lon"
            parts = [p.strip() for p in coord_str.split(',')]
            if len(parts) == 2:
                lat = float(parts[0])
                lon = float(parts[1])
                if -90 <= lat <= 90 and -180 <= lon <= 180:
                    return lat, lon
        elif ' ' in coord_str:
            # Format: "lat lon"
            parts = coord_str.strip().split()
            if len(parts) == 2:
                lat = float(parts[0])
                lon = float(parts[1])
                if -90 <= lat <= 90 and -180 <= lon <= 180:
                    return lat, lon
        
        return None, None
        
    except (ValueError, TypeError) as e:
        print(f"Warning: Failed to parse coordinates '{coord_str}': {str(e)}")
        return None, None

def load_data() -> pd.DataFrame:
    """
    Loads and preprocesses hospital data from CSV file.
    
    Returns:
        pd.DataFrame: Processed DataFrame with hospital data including 'lat' and 'lon' columns.
    
    Raises:
        FileNotFoundError: If the hospital data file is not found.
        ValueError: If required columns are missing or data is malformed.
    """
    # Get the absolute path to the data file
    current_dir = os.path.dirname(os.path.abspath(__file__))
    csv_path = os.path.join(current_dir, 'hospital_directory.csv')
    
    # Check if file exists
    if not os.path.exists(csv_path):
        raise FileNotFoundError(f"Hospital data file not found at: {csv_path}")
    
    try:
        # Read CSV with explicit encoding
        df = pd.read_csv(csv_path, encoding='latin1')
        
        # Check for required columns
        required_columns = ['Hospital_Name', 'Location_Coordinates']
        missing_columns = [col for col in required_columns if col not in df.columns]
        if missing_columns:
            raise ValueError(f"Missing required columns in CSV: {', '.join(missing_columns)}")
        
        # Parse coordinates
        coordinates = df['Location_Coordinates'].apply(parse_coordinates)
        df[['lat', 'lon']] = pd.DataFrame(coordinates.tolist(), index=df.index)
        
        # Do NOT drop rows with invalid coordinates; keep them for pincode-based searches
        # Just report how many are missing lat/lon
        initial_count = len(df)
        invalid_coords_count = df[df['lat'].isna() | df['lon'].isna()].shape[0]
        if invalid_coords_count > 0:
            print(f"Info: {invalid_coords_count} rows have invalid coordinates (kept for pincode searches)")
        
        # Ensure we have data left
        if df.empty:
            raise ValueError("No hospital records found after processing")
        
        # Add unique ID if not present
        if 'Sr_No' not in df.columns:
            df['Sr_No'] = range(1, len(df) + 1)
        
        # Convert numeric columns
        numeric_cols = ['lat', 'lon', 'Sr_No']
        for col in numeric_cols:
            if col in df.columns:
                df[col] = pd.to_numeric(df[col], errors='coerce')
        
        print(f"Successfully loaded {len(df)} hospital records")
        return df
        
    except pd.errors.EmptyDataError:
        raise ValueError("The hospital data file is empty")
    except pd.errors.ParserError as e:
        raise ValueError(f"Error parsing CSV file: {str(e)}")
    except Exception as e:
        raise ValueError(f"Error loading hospital data: {str(e)}")