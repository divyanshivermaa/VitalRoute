from geopy.geocoders import Nominatim
import pandas as pd
import time
import os
import numpy as np

def geocode_up_hospitals():
    """Simple geocoder for Uttar Pradesh hospitals with conservative rate limiting."""
    
    # Initialize geocoder
    geolocator = Nominatim(user_agent="vitalroute_geocoder")
    
    # Load data
    csv_path = os.path.join(os.path.dirname(__file__), 'hospital_directory.csv')
    df = pd.read_csv(csv_path, encoding='latin1')
    
    print(f"Loaded {len(df)} total hospitals")
    
    # Filter for Uttar Pradesh
    df_up = df[df['State'] == 'Uttar Pradesh'].copy()
    print(f"Found {len(df_up)} hospitals in Uttar Pradesh")
    
    # Initialize lat/lon columns if they don't exist
    if 'lat' not in df_up.columns:
        df_up['lat'] = np.nan
    if 'lon' not in df_up.columns:
        df_up['lon'] = np.nan
    
    # Check which ones need geocoding
    needs_geocoding = df_up[df_up['lat'].isna() | df_up['lon'].isna()]
    print(f"Need to geocode {len(needs_geocoding)} hospitals")
    
    if len(needs_geocoding) == 0:
        print("All UP hospitals already have coordinates!")
        return
    
    # Process one by one with conservative timing
    success_count = 0
    fail_count = 0
    
    for idx, row in needs_geocoding.iterrows():
        try:
            # Build address
            address = f"{row.get('Address_Original_First_Line', '')}, {row.get('District', '')}, Uttar Pradesh, India"
            
            print(f"Processing {success_count + fail_count + 1}/{len(needs_geocoding)}: {row['Hospital_Name'][:30]}...")
            
            # Conservative delay (2 seconds between requests)
            time.sleep(2)
            
            # Geocode
            location = geolocator.geocode(address, timeout=10)
            
            if location:
                df_up.loc[idx, 'lat'] = location.latitude
                df_up.loc[idx, 'lon'] = location.longitude
                print(f"  ✓ Success: {location.latitude}, {location.longitude}")
                success_count += 1
            else:
                print(f"  ✗ No results found")
                fail_count += 1
                
            # Extra delay every 10 requests
            if (success_count + fail_count) % 10 == 0:
                print("Taking a 30-second break to avoid rate limits...")
                time.sleep(30)
                
        except Exception as e:
            print(f"  ✗ Error: {str(e)[:50]}")
            fail_count += 1
            # Wait longer on errors
            time.sleep(10)
    
    # Merge back into full dataframe
    df.loc[df_up.index, 'lat'] = df_up['lat']
    df.loc[df_up.index, 'lon'] = df_up['lon']
    
    # Save results
    output_path = os.path.join(os.path.dirname(__file__), 'hospital_directory_geocoded.csv')
    df.to_csv(output_path, index=False)
    
    print("\n" + "="*50)
    print("GEOCODING COMPLETE")
    print("="*50)
    print(f"Successfully geocoded: {success_count}")
    print(f"Failed: {fail_count}")
    print(f"Results saved to: {output_path}")

if __name__ == "__main__":
    geocode_up_hospitals()
