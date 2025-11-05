from geopy.geocoders import Nominatim
import pandas as pd
import time
import os
import numpy as np
from tqdm import tqdm
import sys
import geopy.exc

# CRITICAL FIX: Explicitly specify a known-good Nominatim host URL
# This often bypasses firewall/DNS issues that block the default OpenStreetMap host.
host_url = 'nominatim.openstreetmap.org' # Standard host

try:
    geolocator = Nominatim(
        user_agent="vitalroute_hackathon_app_v1", 
        timeout=10,
        domain=host_url # Explicitly set the domain (often required for older geopy versions)
    )
    print("Geolocator initialized successfully with explicit domain.")
except Exception as e:
    print(f"Error initializing Nominatim geolocator: {e}")
    geolocator = None

def geocode_missing_coordinates(csv_filename='hospital_directory.csv', output_filename='hospital_directory_geocoded.csv'):
    """Reads the CSV, geocodes missing lat/lon based on Address, and saves the new file."""
    
    csv_path = os.path.join(os.path.dirname(__file__), csv_filename)
    df = pd.read_csv(csv_path, encoding='latin1')
    
    print(f"Starting geocoding process for {len(df)} rows...\n")
    
    # --- NEW CRITICAL STEP 1: Filter by State ---
    
    # 1. Ensure the DataFrame has the 'State' column and filter it
    if 'State' in df.columns:
        # Keep a full copy for the final merge
        df_full = df.copy()
        # Filter for Uttar Pradesh only
        df_target = df[df['State'] == 'Uttar Pradesh'].copy()
        
        if df_target.empty:
            print("ERROR: No hospitals found for 'Uttar Pradesh'. Check State name spelling in CSV.")
            return

        print(f"Filtered to {len(df_target)} hospitals in Uttar Pradesh.")
    else:
        print("ERROR: 'State' column not found for filtering.")
        return
        
    # Set the target DataFrame for all further processing
    df = df_target
    print("="*80)
    print("Progress will be shown below. This may take several hours due to rate limits.")
    print("="*80)
    
    # Initialize progress bar
    progress_bar = tqdm(total=len(df), desc="Geocoding UP Hospitals", unit="hospitals")

    # Initial setup of coordinate columns
    if 'Location_Coordinates' in df.columns:
        coords = df['Location_Coordinates'].astype(str).str.split(',', expand=True)
        df['lat'] = pd.to_numeric(coords[0], errors='coerce')
        df['lon'] = pd.to_numeric(coords[1], errors='coerce')
    else:
        df['lat'] = np.nan
        df['lon'] = np.nan

    # Identify rows missing coordinates but having an address
    missing_coords_mask = df['lat'].isna() | df['lon'].isna()
    
    # --- Geocoding Function ---
    
    def get_coords_from_api(row):
        """Attempts to find coordinates for a single address string."""
        # Use the Address, District, and State for the best accuracy
        address = f"{row.get('Address_Original_First_Line', '')}, {row.get('District', '')}, {row.get('State', '')}, India"
        
        # CRITICAL FIX: Check if geolocator is valid before using it
        if geolocator is None:
            print("FATAL ERROR: Geolocator is not initialized. Cannot proceed.")
            return np.nan, np.nan # Cannot continue
        
        max_retries = 3
        for attempt in range(max_retries):
            try:
                # Mandatory delay for Nominatim TOS (1 second minimum)
                time.sleep(1.2) 
                
                # Use the robust geolocator object
                location = geolocator.geocode(address, timeout=10)
                
                # Update progress bar
                progress_bar.update(1)
                progress_bar.set_postfix({
                    'Status': 'Processing',
                    'Current': f"{row['Hospital_Name'][:20]}..."
                })

                if location:
                    progress_bar.write(f"✅ Success: {row['Hospital_Name']} -> {location.latitude}, {location.longitude}")
                    return location.latitude, location.longitude
                else:
                    progress_bar.write(f"⚠️  No results for: {row['Hospital_Name']}")
                    return np.nan, np.nan
                    
            except geopy.exc.GeocoderTimedOut:
                progress_bar.write(f"⏱️  Connection timed out for {row['Hospital_Name']}. Retrying later.")
                time.sleep(10) # Longer delay on timeout
                if attempt < max_retries - 1:
                    continue
                else:
                    return np.nan, np.nan
                    
            except geopy.exc.GeocoderServiceError as e:
                # This catches "Error 1" (Service Error) explicitly
                progress_bar.write(f"❌ Geocoder Service Error: {e}. This is a network block.")
                # Raise the error to stop the process, as this is a fundamental network block
                raise
                
            except Exception as e:
                error_msg = str(e).lower()
                if 'rate' in error_msg or 'too many requests' in error_msg:
                    progress_bar.write(f"⏱️  Rate limit hit for {row['Hospital_Name']}, waiting 30 seconds...")
                    time.sleep(30)
                    continue
                elif attempt < max_retries - 1:
                    progress_bar.write(f"⚠️  Retry {attempt + 1}/{max_retries} for {row['Hospital_Name']}: {str(e)[:50]}")
                    time.sleep(5)
                    continue
                else:
                    progress_bar.write(f"❌ Failed after {max_retries} attempts for {row['Hospital_Name']}: {str(e)[:50]}")
                    return np.nan, np.nan
        
        return np.nan, np.nan

    # Apply geocoding to the missing rows
    df[['new_lat', 'new_lon']] = df.apply(
        lambda row: get_coords_from_api(row) if pd.isna(row['lat']) or pd.isna(row['lon']) else (row['lat'], row['lon']), 
        axis=1, 
        result_type='expand'
    )

    # --- Final Save Logic (Merge back into full DataFrame) ---
    
    # After geocoding is complete, merge the results back into the original full DataFrame
    df_full.loc[df.index, 'new_lat'] = df['new_lat']
    df_full.loc[df.index, 'new_lon'] = df['new_lon']
    
    # Merge new coordinates back into the original full DataFrame
    df_full['lat'] = df_full['new_lat'].combine_first(df_full['lat'])
    df_full['lon'] = df_full['new_lon'].combine_first(df_full['lon'])
    
    # Drop temporary columns and old one
    df_full.drop(columns=['new_lat', 'new_lon', 'Location_Coordinates'], errors='ignore', inplace=True)
    
    output_path = os.path.join(os.path.dirname(__file__), output_filename)
    df_full.to_csv(output_path, index=False)
    # Close progress bar
    progress_bar.close()
    
    # Final statistics
    success_count = df['lat'].notna().sum()
    success_rate = (success_count / len(df)) * 100
    
    print("\n" + "="*80)
    print("GEOCODING COMPLETED")
    print("="*80)
    print(f"Total hospitals processed: {len(df)}")
    print(f"Successfully geocoded: {success_count} ({success_rate:.1f}%)")
    print(f"Failed to geocode: {len(df) - success_count}")
    print(f"\nResults saved to: {os.path.abspath(output_filename)}")
    print(f"\nNote: Only Uttar Pradesh hospitals were geocoded. Other states remain unchanged.")

# Execute the main function
if __name__ == "__main__":
    try:
        print("Starting hospital geocoding process...")
        print("Note: This process will take several hours due to rate limits.")
        print("Please be patient and let it run to completion.\n")
        
        start_time = time.time()
        geocode_missing_coordinates()
        
        # Calculate and display total time taken
        total_time = time.time() - start_time
        hours, remainder = divmod(total_time, 3600)
        minutes, seconds = divmod(remainder, 60)
        print(f"\nTotal processing time: {int(hours)}h {int(minutes)}m {int(seconds)}s")
        
    except KeyboardInterrupt:
        print("\n\nProcess interrupted by user. Saving progress...")
        # Save current progress before exiting
        output_path = os.path.join(os.path.dirname(__file__), 'hospital_directory_geocoded_partial.csv')
        try:
            df_full.to_csv(output_path, index=False)
            print(f"\nPartial results saved to: {output_path}")
        except NameError:
            print("No data to save yet")
    except geopy.exc.GeocoderServiceError as e:
        print(f"\n❌ CRITICAL: Geocoder Service Error - {e}")
        print("This is a network block from Nominatim (Error 1).")
        print("Possible solutions:")
        print("1. Wait several hours and try again")
        print("2. Use a different internet connection/VPN")
        print("3. Try the simple_geocoder.py script instead")
    except Exception as e:
        error_msg = str(e)
        print(f"\nAn error occurred: {error_msg}")
        if 'rate' in error_msg.lower() or 'too many' in error_msg.lower():
            print("Rate limit exceeded. Please wait a few hours before trying again.")
        else:
            print("Please check your internet connection and try again.")
    finally:
        input("\nPress Enter to exit...")
