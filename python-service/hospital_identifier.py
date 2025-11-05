import pandas as pd
import os

def identify_top_hospitals(filename='hospital_directory_geocoded.csv', pincodes=['201206', '226010']):
    """Loads data and prints the names of the top 7 hospitals for the specified pincodes."""
    
    csv_path = os.path.join(os.path.dirname(__file__), filename)
    df = pd.read_csv(csv_path, encoding='latin1')
    
    # Ensure Pincode column is clean for matching
    df['Pincode_str'] = df['Pincode'].astype(str).str.split('.').str[0]

    for pincode in pincodes:
        # Filter by Pincode
        df_pincode = df[df['Pincode_str'] == pincode].copy()
        
        if df_pincode.empty:
            print(f"\n--- Pincode {pincode}: NO HOSPITALS FOUND ---")
            continue

        # Sort by those that have coordinates first, then by name
        df_pincode['has_coords'] = df_pincode['lat'].notna()
        df_pincode.sort_values(by=['has_coords', 'Hospital_Name'], ascending=[False, True], inplace=True)

        print(f"\n=============================================")
        print(f"--- Pincode: {pincode} (Top 7 Candidates) ---")
        print(f"=============================================")
        
        for index, row in df_pincode.head(7).iterrows():
            print(f"Hospital: {row['Hospital_Name']}")
            print(f"Address:  {row['Address_Original_First_Line']}, {row['District']}")
            print(f"Current Coords: {row['lat']}, {row['lon']}")
            print("--------------------------------------------")

# EXECUTE THE SCRIPT
if __name__ == '__main__':
    identify_top_hospitals()
