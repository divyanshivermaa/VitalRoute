# Data Files Cleanup Log

## Duplicate Hospital Directory CSV Files

### Situation
Found two versions of hospital directory CSV in `python-service/`:
1. **hospital_directory.csv** (Raw, quoted format, ~30,275 rows)
2. **hospital_directory_geocoded.csv** (Processed, with extracted lat/lon, ~30,179 rows)

### Analysis
- **hospital_directory.csv** - Original raw export with CSV quoted format
- **hospital_directory_geocoded.csv** - Enhanced version with separate `lat` and `lon` columns extracted from Location_Coordinates field

### Code Usage
✅ `data_loader.py` (line 506) uses: `hospital_directory_geocoded.csv`

### Action Taken
✅ **Removed**: `hospital_directory.csv` (duplicate/raw version no longer needed)
✅ **Kept**: `hospital_directory_geocoded.csv` (active, processed version)

### Benefits
- Cleaner project structure
- Removed unused file (2.5+ MB)
- Single source of truth for hospital data
- Processed format is better for database operations (has separate lat/lon fields)

### Note
If you ever need to re-generate the geocoded file from the raw CSV:
1. The raw data can be recovered from version control (git)
2. Or re-exported from the original data source
3. The extraction logic is likely in the data_loader.py script
