import pandas as pd
import os

def update_coordinates():
    # File paths
    input_file = 'hospital_directory_geocoded.csv'
    output_file = 'hospital_directory_geocoded_updated.csv'
    
    # Read the CSV file
    df = pd.read_csv(input_file, encoding='latin1')
    
    # Print column names for verification
    print("Columns in the CSV:")
    print(df.columns.tolist())
    
    # Define the hospital updates with exact name matching
    updates = [
        # Format: {'name': 'Exact Hospital Name', 'lat': latitude, 'lon': longitude}
        {'name': 'Vardan Eye Hospital', 'lat': 46.23333, 'lon': 22.33333},
        {'name': 'Rastogi Eye Care Center', 'lat': -7.25, 'lon': -2.16667},
        {'name': 'Pulmonic Multispeciality Hospital', 'lat': 52.47306, 'lon': -8.43056}
    ]
    
    # Update the coordinates
    updated_count = 0
    for update in updates:
        mask = df['Hospital_Name'] == update['name']
        if mask.any():
            df.loc[mask, 'lat'] = update['lat']
            df.loc[mask, 'lon'] = update['lon']
            updated_count += mask.sum()
            print(f"Updated {update['name']}: {update['lat']}, {update['lon']}")
        else:
            print(f"Hospital not found: {update['name']}")
    
    # Save the updated file
    df.to_csv(output_file, index=False)
    print(f"\nUpdated {updated_count} hospital records")
    print(f"Saved to: {os.path.abspath(output_file)}")

if __name__ == "__main__":
    update_coordinates()
