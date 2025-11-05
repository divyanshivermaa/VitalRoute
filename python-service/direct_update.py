import pandas as pd
import numpy as np

# Read the CSV file
print("Reading CSV file...")
df = pd.read_csv('hospital_directory_geocoded.csv', encoding='latin1', low_memory=False)

# Display current values
print("\nCurrent values:")
print(df[df['Hospital_Name'].str.contains('Vardan|Rastogi|Pulmonic', case=False, na=False)][['Hospital_Name', 'lat', 'lon']].to_string())

# Update coordinates
df.loc[df['Hospital_Name'] == 'Vardan Eye Hospital', 'lat'] = 46.23333
df.loc[df['Hospital_Name'] == 'Vardan Eye Hospital', 'lon'] = 22.33333

df.loc[df['Hospital_Name'] == 'Rastogi Eye Care Center', 'lat'] = -7.25
df.loc[df['Hospital_Name'] == 'Rastogi Eye Care Center', 'lon'] = -2.16667

df.loc[df['Hospital_Name'] == 'Pulmonic Multispeciality Hospital', 'lat'] = 52.47306
df.loc[df['Hospital_Name'] == 'Pulmonic Multispeciality Hospital', 'lon'] = -8.43056

# Save the updated file
df.to_csv('hospital_directory_geocoded_updated.csv', index=False)

# Verify updates
print("\nUpdated values:")
print(df[df['Hospital_Name'].str.contains('Vardan|Rastogi|Pulmonic', case=False, na=False)][['Hospital_Name', 'lat', 'lon']].to_string())
print("\nUpdate complete. Saved to hospital_directory_geocoded_updated.csv")
