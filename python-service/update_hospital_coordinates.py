import pandas as pd
import os

def update_hospital_coordinates():
    """Update hospital coordinates in the CSV file and remove specified hospitals"""
    
    # Load the CSV
    filename = 'hospital_directory_geocoded.csv'
    csv_path = os.path.join(os.path.dirname(__file__), filename)
    df = pd.read_csv(csv_path, encoding='latin1')
    
    print(f"Original dataset size: {len(df)} hospitals")
    
    # Define coordinates to update
    coordinates_update = {
        # Ghaziabad hospitals
        'Atithi Hospital Pvt Ltd': {'lat': 65.31735, 'lon': 25.3731},
        'I T S Hospital': {'lat': 28.7809, 'lon': 77.49865},
        'Shreya Multispeciality Hospital Pvt.Ltd': {'lat': 28.66249, 'lon': 77.43777},
        'Yashoda Super Speciality Hospital': {'lat': 28.6450931, 'lon': 77.3287535},
        'Santosh Hospital': {'lat': 28.66249, 'lon': 77.43777},
        'Shanti Gopal Hospital': {'lat': 28.6418773, 'lon': 77.3790623},
        
        # Lucknow hospitals
        'Aligani Hospital and Heart Centre': {'lat': 26.8300, 'lon': 80.9378},  # Updated to Aliganj, Lucknow coordinates
        'Chandra Mother And Eye Care Pvt Ltd': {'lat': 31.28267, 'lon': -86.25551},
        'Chiranjeev Hospital and Heart Centre': {'lat': 26.8577682, 'lon': 80.9943619},
        'Divine Heart Hospital and Research Centre': {'lat': -44.83141, 'lon': 9.41722},
        'Apollomedics Super Speciality Hospital': {'lat': 26.83928, 'lon': 80.92313},
        'Lohia Hospital': {'lat': 26.83928, 'lon': 80.92313}
    }
    
    # Hospitals to remove
    hospitals_to_remove = [
        'Eye Q Vision Pvt. Ltd.',
        'Anand Hospital and Heart Center',
        'Sai Hospital',
        'Indira Nursing Home'
    ]
    
    # Update coordinates
    updated_count = 0
    for hospital_name, coords in coordinates_update.items():
        mask = df['Hospital_Name'].str.contains(hospital_name, case=False, na=False)
        if mask.any():
            df.loc[mask, 'lat'] = coords['lat']
            df.loc[mask, 'lon'] = coords['lon']
            updated_count += mask.sum()
            print(f"[UPDATED] {hospital_name}: {coords['lat']}, {coords['lon']}")
        else:
            print(f"[NOT FOUND] {hospital_name}")
    
    # Remove specified hospitals
    removed_count = 0
    for hospital_name in hospitals_to_remove:
        mask = df['Hospital_Name'].str.contains(hospital_name, case=False, na=False)
        if mask.any():
            removed = mask.sum()
            df = df[~mask]
            removed_count += removed
            print(f"[REMOVED] {hospital_name}: {removed} hospital(s)")
        else:
            print(f"[NOT FOUND FOR REMOVAL] {hospital_name}")
    
    # Save the updated CSV
    backup_filename = 'hospital_directory_geocoded_backup.csv'
    backup_path = os.path.join(os.path.dirname(__file__), backup_filename)
    df.to_csv(backup_path, index=False, encoding='latin1')
    print(f"\n[BACKUP] Saved to: {backup_filename}")
    
    df.to_csv(csv_path, index=False, encoding='latin1')
    print(f"[UPDATED] Saved to: {filename}")
    
    print(f"\nSummary:")
    print(f"- Original hospitals: {len(df) + removed_count}")
    print(f"- Updated coordinates: {updated_count}")
    print(f"- Removed hospitals: {removed_count}")
    print(f"- Final hospital count: {len(df)}")
    
    # Verify updates for key hospitals
    print("\n[VERIFICATION] Updated coordinates:")
    for hospital_name in ['Atithi Hospital Pvt Ltd', 'Aligani Hospital and Heart Centre']:
        mask = df['Hospital_Name'].str.contains(hospital_name, case=False, na=False)
        if mask.any():
            hospital = df[mask].iloc[0]
            print(f"- {hospital['Hospital_Name']}: ({hospital['lat']}, {hospital['lon']})")

if __name__ == '__main__':
    update_hospital_coordinates()
