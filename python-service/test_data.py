import pandas as pd

# Load the geocoded data
df = pd.read_csv('hospital_directory_geocoded.csv', encoding='latin1', low_memory=False)

print(f"Total hospitals: {len(df)}")

# Check original pincodes for UP hospitals that should be 226010
up_hospitals = df[df['State'] == 'Uttar Pradesh']
print("\nOriginal pincodes in UP (first 20):")
print(up_hospitals['Pincode'].head(20).tolist())

# Check for hospitals with pincode containing 226010
contains_226010 = up_hospitals[up_hospitals['Pincode'].astype(str).str.contains('226010', na=False)]
print(f"\nHospitals with pincode containing '226010': {len(contains_226010)}")
if len(contains_226010) > 0:
    print(contains_226010[['Hospital_Name', 'Pincode']].head(3))
