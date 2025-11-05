import pandas as pd
import os

def update_lohia_coordinates():
    """Update Lohia Hospital coordinates"""
    
    # Load the CSV
    filename = 'hospital_directory_geocoded.csv'
    csv_path = os.path.join(os.path.dirname(__file__), filename)
    df = pd.read_csv(csv_path, encoding='latin1')
    
    print(f"Current dataset size: {len(df)} hospitals")
    
    # Update Lohia Hospital coordinates
    mask = df['Hospital_Name'].str.contains('Lohia Hospital', case=False, na=False)
    if mask.any():
        df.loc[mask, 'lat'] = 26.83928
        df.loc[mask, 'lon'] = 80.92313
        updated_count = mask.sum()
        print(f"[UPDATED] Lohia Hospital: 26.83928, 80.92313 ({updated_count} hospital(s))")
    else:
        print("[NOT FOUND] Lohia Hospital")
    
    # Save the updated CSV
    df.to_csv(csv_path, index=False, encoding='latin1')
    print(f"[UPDATED] Saved to: {filename}")
    
    print(f"\nFinal hospital count: {len(df)}")
    
    # Verify update
    mask = df['Hospital_Name'].str.contains('Lohia Hospital', case=False, na=False)
    if mask.any():
        hospital = df[mask].iloc[0]
        print(f"\n[VERIFICATION] Lohia Hospital: ({hospital['lat']}, {hospital['lon']})")

if __name__ == '__main__':
    update_lohia_coordinates()
