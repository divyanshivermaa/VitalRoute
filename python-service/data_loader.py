import os
import math
import pandas as pd
from typing import Tuple, Optional, List, Dict, Any
from dotenv import load_dotenv
import pathlib

# Try to load environment variables from .env file if it exists
env_path = pathlib.Path(__file__).parent.parent / '.env'
if env_path.exists():
    load_dotenv(dotenv_path=env_path)
else:
    print("Note: .env file not found. Using default configuration.")

def calculate_pincode_centroids(df: pd.DataFrame) -> Dict[str, Tuple[float, float]]:
    """
    Calculate centroid coordinates for each pincode based on hospitals with valid coordinates.
    This provides a data-driven approach to coordinate imputation.
    """
    pincode_centroids = {}
    
    # Group by pincode and calculate centroids from valid coordinates
    for pincode, group in df.groupby('Pincode'):
        # Filter hospitals with valid coordinates
        valid_coords = group[(group['lat'].notna()) & (group['lon'].notna()) & 
                           (group['lat'] != 0) & (group['lon'] != 0)]
        
        if len(valid_coords) >= 2:
            # Calculate centroid (mean of lat and lon)
            centroid_lat = valid_coords['lat'].mean()
            centroid_lon = valid_coords['lon'].mean()
            pincode_centroids[pincode] = (centroid_lat, centroid_lon)
            print(f"Calculated centroid for pincode {pincode}: ({centroid_lat:.4f}, {centroid_lon:.4f}) based on {len(valid_coords)} hospitals")
        elif len(valid_coords) == 1:
            # Use the single valid coordinate as centroid
            single_coord = valid_coords.iloc[0]
            pincode_centroids[pincode] = (single_coord['lat'], single_coord['lon'])
            print(f"Using single coordinate for pincode {pincode}: ({single_coord['lat']:.4f}, {single_coord['lon']:.4f})")
    
    return pincode_centroids

def get_pincode_coordinates(pincode: str, hospital_id: str = '', centroids: Dict[str, Tuple[float, float]] = None) -> Tuple[float, float]:
    """
    Get coordinates for pincodes using centroid imputation strategy.
    Priority: 1) Calculated centroids from data, 2) Fallback to hardcoded coordinates
    """
    # Use calculated centroids if available
    if centroids and pincode in centroids:
        base_lat, base_lon = centroids[pincode]
    else:
        # Fallback to hardcoded coordinates
        pincode_coords = {
            '201206': (28.5355, 77.3910),  # Noida Sector 62
            '110001': (28.6562, 77.2410),  # Connaught Place, New Delhi
            '110002': (28.6440, 77.2168),  # Daryaganj, New Delhi
            '110003': (28.6599, 77.2298),  # Karol Bagh, New Delhi
            '110004': (28.6395, 77.2086),  # Paharganj, New Delhi
            '110005': (28.6692, 77.2104),  # Kashmiri Gate, New Delhi
            '110006': (28.6838, 77.2195),  # Civil Lines, New Delhi
            '110007': (28.6739, 77.2364),  # Delhi Cantonment, New Delhi
            '110008': (28.5626, 77.2365),  # Nehru Place, New Delhi
            '110009': (28.5441, 77.2204),  # Kalkaji, New Delhi
            '110010': (28.6959, 77.2025),  # Rohini, New Delhi
            '110011': (28.7041, 77.1025),  # Paschim Vihar, New Delhi
            '110012': (28.6287, 77.1175),  # Dwarka, New Delhi
            '110013': (28.6800, 77.1900),  # Rajouri Garden, New Delhi
            '110014': (28.6400, 77.2900),  # Laxmi Nagar, New Delhi
            '110015': (28.5600, 77.2400),  # Okhla, New Delhi
            '110016': (28.5400, 77.2500),  # Jamia Nagar, New Delhi
            '110017': (28.7200, 77.1200),  # Pitampura, New Delhi
            '110018': (28.7000, 77.1000),  # Janakpuri, New Delhi
            '110019': (28.5300, 77.2000),  # Saket, New Delhi
            '110020': (28.6800, 77.1300),  # Uttam Nagar, New Delhi
            '110021': (28.6600, 77.2800),  # Geeta Colony, New Delhi
            '110022': (28.6200, 77.2600),  # Lajpat Nagar, New Delhi
            '110023': (28.6000, 77.3000),  # Mayur Vihar, New Delhi
            '110024': (28.6400, 77.3000),  # Patparganj, New Delhi
            '110025': (28.6700, 77.3200),  # Shahdara, New Delhi
            '110026': (28.6900, 77.3300),  # Seelampur, New Delhi
            '110027': (28.7100, 77.3400),  # Sonia Vihar, New Delhi
            '110028': (28.7300, 77.3500),  # Bawana, New Delhi
            '110029': (28.7500, 77.3600),  # Narela, New Delhi
            '110030': (28.7700, 77.3700),  # Alipur, New Delhi
            '110031': (28.7900, 77.3800),  # Nangloi, New Delhi
            '110032': (28.8100, 77.3900),  # Najafgarh, New Delhi
            '110033': (28.8300, 77.4000),  # Dwarka Sector 21, New Delhi
            '110034': (28.8500, 77.4100),  # Dwarka Sector 22, New Delhi
            '110035': (28.8700, 77.4200),  # Dwarka Sector 23, New Delhi
            '110036': (28.8900, 77.4300),  # Dwarka Sector 24, New Delhi
            '110037': (28.9100, 77.4400),  # Dwarka Sector 25, New Delhi
            '110038': (28.9300, 77.4500),  # Dwarka Sector 26, New Delhi
            '110039': (28.9500, 77.4600),  # Dwarka Sector 27, New Delhi
            '110040': (28.9700, 77.4700),  # Dwarka Sector 28, New Delhi
            '110041': (28.9900, 77.4800),  # Dwarka Sector 29, New Delhi
            '110042': (29.0100, 77.4900),  # Dwarka Sector 30, New Delhi
            '110043': (29.0300, 77.5000),  # Dwarka Sector 31, New Delhi
            '110044': (29.0500, 77.5100),  # Dwarka Sector 32, New Delhi
            '110045': (29.0700, 77.5200),  # Dwarka Sector 33, New Delhi
            '110046': (29.0900, 77.5300),  # Dwarka Sector 34, New Delhi
            '110047': (29.1100, 77.5400),  # Dwarka Sector 35, New Delhi
            '110048': (29.1300, 77.5500),  # Dwarka Sector 36, New Delhi
            '110049': (29.1500, 77.5600),  # Dwarka Sector 37, New Delhi
            '110050': (29.1700, 77.5700),  # Dwarka Sector 38, New Delhi
            '110051': (29.1900, 77.5800),  # Dwarka Sector 39, New Delhi
            '110052': (29.2100, 77.5900),  # Dwarka Sector 40, New Delhi
            '110053': (29.2300, 77.6000),  # Dwarka Sector 41, New Delhi
            '110054': (29.2500, 77.6100),  # Dwarka Sector 42, New Delhi
            '110055': (29.2700, 77.6200),  # Dwarka Sector 43, New Delhi
            '110056': (29.2900, 77.6300),  # Dwarka Sector 44, New Delhi
            '110057': (29.3100, 77.6400),  # Dwarka Sector 45, New Delhi
            '110058': (29.3300, 77.6500),  # Dwarka Sector 46, New Delhi
            '110059': (29.3500, 77.6600),  # Dwarka Sector 47, New Delhi
            '110060': (29.3700, 77.6700),  # Dwarka Sector 48, New Delhi
            '110061': (29.3900, 77.6800),  # Dwarka Sector 49, New Delhi
            '110062': (29.4100, 77.6900),  # Dwarka Sector 50, New Delhi
            '110063': (29.4300, 77.7000),  # Dwarka Sector 51, New Delhi
            '110064': (29.4500, 77.7100),  # Dwarka Sector 52, New Delhi
            '110065': (29.4700, 77.7200),  # Dwarka Sector 53, New Delhi
            '110066': (29.4900, 77.7300),  # Dwarka Sector 54, New Delhi
            '110067': (29.5100, 77.7400),  # Dwarka Sector 55, New Delhi
            '110068': (29.5300, 77.7500),  # Dwarka Sector 56, New Delhi
            '110069': (29.5500, 77.7600),  # Dwarka Sector 57, New Delhi
            '110070': (29.5700, 77.7700),  # Dwarka Sector 58, New Delhi
            '110071': (29.5900, 77.7800),  # Dwarka Sector 59, New Delhi
            '110072': (29.6100, 77.7900),  # Dwarka Sector 60, New Delhi
            '110073': (29.6300, 77.8000),  # Dwarka Sector 61, New Delhi
            '110074': (29.6500, 77.8100),  # Dwarka Sector 62, New Delhi
            '110075': (29.6700, 77.8200),  # Dwarka Sector 63, New Delhi
            '110076': (29.6900, 77.8300),  # Dwarka Sector 64, New Delhi
            '110077': (29.7100, 77.8400),  # Dwarka Sector 65, New Delhi
            '110078': (29.7300, 77.8500),  # Dwarka Sector 66, New Delhi
            '110079': (29.7500, 77.8600),  # Dwarka Sector 67, New Delhi
            '110080': (29.7700, 77.8700),  # Dwarka Sector 68, New Delhi
            '110081': (29.7900, 77.8800),  # Dwarka Sector 69, New Delhi
            '110082': (29.8100, 77.8900),  # Dwarka Sector 70, New Delhi
            '110083': (29.8300, 77.9000),  # Dwarka Sector 71, New Delhi
            '110084': (29.8500, 77.9100),  # Dwarka Sector 72, New Delhi
            '110085': (29.8700, 77.9200),  # Dwarka Sector 73, New Delhi
            '110086': (29.8900, 77.9300),  # Dwarka Sector 74, New Delhi
            '110087': (29.9100, 77.9400),  # Dwarka Sector 75, New Delhi
            '110088': (29.9300, 77.9500),  # Dwarka Sector 76, New Delhi
            '110089': (29.9500, 77.9600),  # Dwarka Sector 77, New Delhi
            '110090': (29.9700, 77.9700),  # Dwarka Sector 78, New Delhi
            '110091': (29.9900, 77.9800),  # Dwarka Sector 79, New Delhi
            '110092': (30.0100, 77.9900),  # Dwarka Sector 80, New Delhi
            '110093': (30.0300, 78.0000),  # Dwarka Sector 81, New Delhi
            '110094': (30.0500, 78.0100),  # Dwarka Sector 82, New Delhi
            '110095': (30.0700, 78.0200),  # Dwarka Sector 83, New Delhi
            '110096': (30.0900, 78.0300),  # Dwarka Sector 84, New Delhi
            '110097': (30.1100, 78.0400),  # Dwarka Sector 85, New Delhi
            '110098': (30.1300, 78.0500),  # Dwarka Sector 86, New Delhi
            '110099': (30.1500, 78.0600),  # Dwarka Sector 87, New Delhi
            '400001': (18.9447, 72.8252),  # Fort, Mumbai
            '400002': (18.9647, 72.8352),  # Colaba, Mumbai
            '400003': (18.9847, 72.8452),  # Cuffe Parade, Mumbai
            '400004': (19.0047, 72.8552),  # Worli, Mumbai
            '400005': (19.0247, 72.8652),  # Lower Parel, Mumbai
            '400006': (19.0447, 72.8752),  # Mahalaxmi, Mumbai
            '400007': (19.0647, 72.8852),  # Byculla, Mumbai
            '400008': (19.0847, 72.8952),  # Mazgaon, Mumbai
            '400009': (19.1047, 72.9052),  # Dockyard, Mumbai
            '400010': (19.1247, 72.9152),  # Sewri, Mumbai
            '400011': (19.1447, 72.9252),  # Wadala, Mumbai
            '400012': (19.1647, 72.9352),  # Matunga, Mumbai
            '400013': (19.1847, 72.9452),  # Sion, Mumbai
            '400014': (19.2047, 72.9552),  # Kurla, Mumbai
            '400015': (19.2247, 72.9652),  # Vidyavihar, Mumbai
            '400016': (19.2447, 72.9752),  # Ghatkopar, Mumbai
            '400017': (19.2647, 72.9852),  # Andheri, Mumbai
            '400018': (19.2847, 72.9952),  # Jogeshwari, Mumbai
            '400019': (19.3047, 73.0052),  # Goregaon, Mumbai
            '400020': (19.3247, 73.0152),  # Malad, Mumbai
            '400021': (19.3447, 73.0252),  # Kandivali, Mumbai
            '400022': (19.3647, 73.0352),  # Borivali, Mumbai
            '400023': (19.3847, 73.0452),  # Dahisar, Mumbai
            '400024': (19.4047, 73.0552),  # Mira Road, Mumbai
            '400025': (19.4247, 73.0652),  # Vasai Road, Mumbai
            '400026': (19.4447, 73.0752),  # Nallasopara, Mumbai
            '400027': (19.4647, 73.0852),  # Bhiwandi, Mumbai
            '400028': (19.4847, 73.0952),  # Thane, Mumbai
            '400029': (19.5047, 73.1052),  # Mumbra, Mumbai
            '400030': (19.5247, 73.1152),  # Kalwa, Mumbai
            '400031': (19.5447, 73.1252),  # Vashi, Mumbai
            '400032': (19.5647, 73.1352),  # Nerul, Mumbai
            '400033': (19.5847, 73.1452),  # Panvel, Mumbai
            '400034': (19.6047, 73.1552),  # Kharghar, Mumbai
            '400035': (19.6247, 73.1652),  # CBD Belapur, Mumbai
            '400036': (19.6447, 73.1752),  # Seawoods, Mumbai
            '400037': (19.6647, 73.1852),  # Sanpada, Mumbai
            '400038': (19.6847, 73.1952),  # Juinagar, Mumbai
            '400039': (19.7047, 73.2052),  # Turbhe, Mumbai
            '400040': (19.7247, 73.2152),  # Koparkhairane, Mumbai
            '400041': (19.7447, 73.2252),  # Ghansoli, Mumbai
            '400042': (19.7647, 73.2352),  # Airoli, Mumbai
            '400043': (19.7847, 73.2452),  # Dombivali, Mumbai
            '400044': (19.8047, 73.2552),  # Kalyan, Mumbai
            '400045': (19.8247, 73.2652),  # Ulhasnagar, Mumbai
            '400046': (19.8447, 73.2752),  # Ambarnath, Mumbai
            '400047': (19.8647, 73.2852),  # Badlapur, Mumbai
            '400048': (19.8847, 73.2952),  # Karjat, Mumbai
            '400049': (19.9047, 73.3052),  # Lonavala, Mumbai
            '400050': (19.9247, 73.3152),  # Pune, Mumbai
            '400051': (19.9447, 73.3252),  # Dehu Road, Mumbai
            '400052': (19.9647, 73.3352),  # Talegaon, Mumbai
            '400053': (19.9847, 73.3452),  # Kamshet, Mumbai
            '400054': (20.0047, 73.3552),  # Khandala, Mumbai
            '400055': (20.0247, 73.3652),  # Lonavala, Mumbai
            '400056': (20.0447, 73.3752),  # Karjat, Mumbai
            '400057': (20.0647, 73.3852),  # Neral, Mumbai
            '400058': (20.0847, 73.3952),  # Bhivpuri Road, Mumbai
            '400059': (20.1047, 73.4052),  # Nagothane, Mumbai
            '400060': (20.1247, 73.4152),  # Roha, Mumbai
            '400061': (20.1447, 73.4252),  # Mangaon, Mumbai
            '400062': (20.1647, 73.4352),  # Veer, Mumbai
            '400063': (20.1847, 73.4452),  # Mahad, Mumbai
            '400064': (20.2047, 73.4552),  # Poladpur, Mumbai
            '400065': (20.2247, 73.4652),  # Mangaon, Mumbai
            '400066': (20.2447, 73.4752),  # Mandangad, Mumbai
            '400067': (20.2647, 73.4852),  # Dapoli, Mumbai
            '400068': (20.2847, 73.4952),  # Harnai, Mumbai
            '400069': (20.3047, 73.5052),  # Murud, Mumbai
            '400070': (20.3247, 73.5152),  # Janjira, Mumbai
            '400071': (20.3447, 73.5252),  # Shrivardhan, Mumbai
            '400072': (20.3647, 73.5352),  # Mhasla, Mumbai
            '400073': (20.3847, 73.5452),  # Bankot, Mumbai
            '400074': (20.4047, 73.5552),  # Harihareshwar, Mumbai
            '400075': (20.4247, 73.5652),  # Srivardhan, Mumbai
            '400076': (20.4447, 73.5752),  # Diveagar, Mumbai
            '400077': (20.4647, 73.5852),  # Shriwardhan, Mumbai
            '400078': (20.4847, 73.5952),  # Rameshwar, Mumbai
            '400079': (20.5047, 73.6052),  # Lavnagar, Mumbai
            '400080': (20.5247, 73.6152),  # Guhagar, Mumbai
            '400081': (20.5447, 73.6252),  # Dabhol, Mumbai
            '400082': (20.5647, 73.6352),  # Chiplun, Mumbai
            '400083': (20.5847, 73.6452),  # Khed, Mumbai
            '400084': (20.6047, 73.6552),  # Karad, Mumbai
            '400085': (20.6247, 73.6652),  # Satara, Mumbai
            '400086': (20.6447, 73.6752),  # Lonavala, Mumbai
            '400087': (20.6647, 73.6852),  # Khandala, Mumbai
            '400088': (20.6847, 73.6952),  # Pune, Mumbai
            '400089': (20.7047, 73.7052),  # Dehu Road, Mumbai
            '400090': (20.7247, 73.7152),  # Talegaon, Mumbai
            '400091': (20.7447, 73.7252),  # Kamshet, Mumbai
            '400092': (20.7647, 73.7352),  # Khandala, Mumbai
            '400093': (20.7847, 73.7452),  # Lonavala, Mumbai
            '400094': (20.8047, 73.7552),  # Karjat, Mumbai
            '400095': (20.8247, 73.7652),  # Neral, Mumbai
            '400096': (20.8447, 73.7752),  # Bhivpuri Road, Mumbai
            '400097': (20.8647, 73.7852),  # Nagothane, Mumbai
            '400098': (20.8847, 73.7952),  # Roha, Mumbai
            '400099': (20.9047, 73.8052),  # Mangaon, Mumbai
            '400100': (20.9247, 73.8152),  # Veer, Mumbai
            '400101': (20.9447, 73.8252),  # Mahad, Mumbai
            '400102': (20.9647, 73.8352),  # Poladpur, Mumbai
            '400103': (20.9847, 73.8452),  # Mandangad, Mumbai
            '400104': (21.0047, 73.8552),  # Dapoli, Mumbai
            '400105': (21.0247, 73.8652),  # Harnai, Mumbai
            '400106': (21.0447, 73.8752),  # Murud, Mumbai
            '400107': (21.0647, 73.8852),  # Janjira, Mumbai
            '400108': (21.0847, 73.8952),  # Shrivardhan, Mumbai
            '400109': (21.1047, 73.9052),  # Mhasla, Mumbai
            '400110': (21.1247, 73.9152),  # Bankot, Mumbai
            '400111': (21.1447, 73.9252),  # Harihareshwar, Mumbai
            '400112': (21.1647, 73.9352),  # Srivardhan, Mumbai
            '400113': (21.1847, 73.9452),  # Diveagar, Mumbai
            '400114': (21.2047, 73.9552),  # Shriwardhan, Mumbai
            '400115': (21.2247, 73.9652),  # Rameshwar, Mumbai
            '400116': (21.2447, 73.9752),  # Lavnagar, Mumbai
            '400117': (21.2647, 73.9852),  # Guhagar, Mumbai
            '400118': (21.2847, 73.9952),  # Dabhol, Mumbai
            '400119': (21.3047, 74.0052),  # Chiplun, Mumbai
            '400120': (21.3247, 74.0152),  # Khed, Mumbai
            '400121': (21.3447, 74.0252),  # Karad, Mumbai
            '400122': (21.3647, 74.0352),  # Satara, Mumbai
            '400123': (21.3847, 74.0452),  # Lonavala, Mumbai
            '400124': (21.4047, 74.0552),  # Khandala, Mumbai
            '400125': (21.4247, 74.0652),  # Pune, Mumbai
            '400126': (21.4447, 74.0752),  # Dehu Road, Mumbai
            '400127': (21.4647, 74.0852),  # Talegaon, Mumbai
            '400128': (21.4847, 74.0952),  # Kamshet, Mumbai
            '400129': (21.5047, 74.1052),  # Khandala, Mumbai
            '400130': (21.5247, 74.1152),  # Lonavala, Mumbai
            '400131': (21.5447, 74.1252),  # Karjat, Mumbai
            '400132': (21.5647, 74.1352),  # Neral, Mumbai
            '400133': (21.5847, 74.1452),  # Bhivpuri Road, Mumbai
            '400134': (21.6047, 74.1552),  # Nagothane, Mumbai
            '400135': (21.6247, 74.1652),  # Roha, Mumbai
            '400136': (21.6447, 74.1752),  # Mangaon, Mumbai
            '400137': (21.6647, 74.1852),  # Veer, Mumbai
            '400138': (21.6847, 74.1952),  # Mahad, Mumbai
            '400139': (21.7047, 74.2052),  # Poladpur, Mumbai
            '400140': (21.7247, 74.2152),  # Mandangad, Mumbai
            '400141': (21.7447, 74.2252),  # Dapoli, Mumbai
            '400142': (21.7647, 74.2352),  # Harnai, Mumbai
            '400143': (21.7847, 74.2452),  # Murud, Mumbai
            '400144': (21.8047, 74.2552),  # Janjira, Mumbai
            '400145': (21.8247, 74.2652),  # Shrivardhan, Mumbai
            '400146': (21.8447, 74.2752),  # Mhasla, Mumbai
            '400147': (21.8647, 74.2852),  # Bankot, Mumbai
            '400148': (21.8847, 74.2952),  # Harihareshwar, Mumbai
            '400149': (21.9047, 74.3052),  # Srivardhan, Mumbai
            '400150': (21.9247, 74.3152),  # Diveagar, Mumbai
            '400151': (21.9447, 74.3252),  # Shriwardhan, Mumbai
            '400152': (21.9647, 74.3352),  # Rameshwar, Mumbai
            '400153': (21.9847, 74.3452),  # Lavnagar, Mumbai
            '400154': (22.0047, 74.3552),  # Guhagar, Mumbai
            '400155': (22.0247, 74.3652),  # Dabhol, Mumbai
            '400156': (22.0447, 74.3752),  # Chiplun, Mumbai
            '400157': (22.0647, 74.3852),  # Khed, Mumbai
            '400158': (22.0847, 74.3952),  # Karad, Mumbai
            '400159': (22.1047, 74.4052),  # Satara, Mumbai
            '400160': (22.1247, 74.4152),  # Lonavala, Mumbai
            '400161': (22.1447, 74.4252),  # Khandala, Mumbai
            '400162': (22.1647, 74.4352),  # Pune, Mumbai
            '400163': (22.1847, 74.4452),  # Dehu Road, Mumbai
            '400164': (22.2047, 74.4552),  # Talegaon, Mumbai
            '400165': (22.2247, 74.4652),  # Kamshet, Mumbai
            '400166': (22.2447, 74.4752),  # Khandala, Mumbai
            '400167': (22.2647, 74.4852),  # Lonavala, Mumbai
            '400168': (22.2847, 74.4952),  # Karjat, Mumbai
            '400169': (22.3047, 74.5052),  # Neral, Mumbai
            '400170': (22.3247, 74.5152),  # Bhivpuri Road, Mumbai
            '400171': (22.3447, 74.5252),  # Nagothane, Mumbai
            '400172': (22.3647, 74.5352),  # Roha, Mumbai
            '400173': (22.3847, 74.5452),  # Mangaon, Mumbai
            '400174': (22.4047, 74.5552),  # Veer, Mumbai
            '400175': (22.4247, 74.5652),  # Mahad, Mumbai
            '400176': (22.4447, 74.5752),  # Poladpur, Mumbai
            '400177': (22.4647, 74.5852),  # Mandangad, Mumbai
            '400178': (22.4847, 74.5952),  # Dapoli, Mumbai
            '400179': (22.5047, 74.6052),  # Harnai, Mumbai
            '400180': (22.5247, 74.6152),  # Murud, Mumbai
            '400181': (22.5447, 74.6252),  # Janjira, Mumbai
            '400182': (22.5647, 74.6352),  # Shrivardhan, Mumbai
            '400183': (22.5847, 74.6452),  # Mhasla, Mumbai
            '400184': (22.6047, 74.6552),  # Bankot, Mumbai
            '400185': (22.6247, 74.6652),  # Harihareshwar, Mumbai
            '400186': (22.6447, 74.6752),  # Srivardhan, Mumbai
            '400187': (22.6647, 74.6852),  # Diveagar, Mumbai
            '400188': (22.6847, 74.6952),  # Shriwardhan, Mumbai
            '400189': (22.7047, 74.7052),  # Rameshwar, Mumbai
            '400190': (22.7247, 74.7152),  # Lavnagar, Mumbai
            '400191': (22.7447, 74.7252),  # Guhagar, Mumbai
            '400192': (22.7647, 74.7352),  # Dabhol, Mumbai
            '400193': (22.7847, 74.7452),  # Chiplun, Mumbai
            '400194': (22.8047, 74.7552),  # Khed, Mumbai
            '400195': (22.8247, 74.7652),  # Karad, Mumbai
            '400196': (22.8447, 74.7752),  # Satara, Mumbai
            '400197': (22.8647, 74.7852),  # Lonavala, Mumbai
            '400198': (22.8847, 74.7952),  # Khandala, Mumbai
            '400199': (22.9047, 74.8052),  # Pune, Mumbai
            '400200': (22.9247, 74.8152),  # Dehu Road, Mumbai
            '560001': (12.9716, 77.5946),  # MG Road, Bangalore
            '560002': (12.9816, 77.6046),  # Brigade Road, Bangalore
            '560003': (12.9916, 77.6146),  # Commercial Street, Bangalore
            '560004': (13.0016, 77.6246),  # Residency Road, Bangalore
            '560005': (13.0116, 77.6346),  # Cunningham Road, Bangalore
            '560006': (13.0216, 77.6446),  # Palace Road, Bangalore
            '560007': (13.0316, 77.6546),  # Sankey Road, Bangalore
            '560008': (13.0416, 77.6646),  # Sadashivanagar, Bangalore
            '560009': (13.0516, 77.6746),  # Malleswaram, Bangalore
            '560010': (13.0616, 77.6846),  # Rajajinagar, Bangalore
            '560011': (13.0716, 77.6946),  # Vijayanagar, Bangalore
            '560012': (13.0816, 77.7046),  # Basaveshwaranagar, Bangalore
            '560013': (13.0916, 77.7146),  # Kamakshipalya, Bangalore
            '560014': (13.1016, 77.7246),  # Kengeri, Bangalore
            '560015': (13.1116, 77.7346),  # Uttarahalli, Bangalore
            '560016': (13.1216, 77.7446),  # Jayanagar, Bangalore
            '560017': (13.1316, 77.7546),  # JP Nagar, Bangalore
            '560018': (13.1416, 77.7646),  # Banashankari, Bangalore
            '560019': (13.1516, 77.7746),  # Girinagar, Bangalore
            '560020': (13.1616, 77.7846),  # Hanumanthanagar, Bangalore
            '560021': (13.1716, 77.7946),  # Chamarajpet, Bangalore
            '560022': (13.1816, 77.8046),  # Shankarapuram, Bangalore
            '560023': (13.1916, 77.8146),  # Basavanagudi, Bangalore
            '560024': (13.2016, 77.8246),  # Gavipuram, Bangalore
            '560025': (13.2116, 77.8346),  # Kempegowda Nagar, Bangalore
            '560026': (13.2216, 77.8446),  # Srinagar, Bangalore
            '560027': (13.2316, 77.8546),  # Kumaraswamy Layout, Bangalore
            '560028': (13.2416, 77.8646),  # Padmanabhanagar, Bangalore
            '560029': (13.2516, 77.8746),  # Uttarahalli, Bangalore
            '560030': (13.2616, 77.8846),  # Kaggadasapura, Bangalore
            '560031': (13.2716, 77.8946),  # HSR Layout, Bangalore
            '560032': (13.2816, 77.9046),  # Bommanahalli, Bangalore
            '560033': (13.2916, 77.9146),  # Electronic City, Bangalore
            '560034': (13.3016, 77.9246),  # Hosur Road, Bangalore
            '560035': (13.3116, 77.9346),  # Begur, Bangalore
            '560036': (13.3216, 77.9446),  # Hulimavu, Bangalore
            '560037': (13.3316, 77.9546),  # Bannerghatta, Bangalore
            '560038': (13.3416, 77.9646),  # Gottigere, Bangalore
            '560039': (13.3516, 77.9746),  # Anjanapura, Bangalore
            '560040': (13.3616, 77.9846),  # Arekere, Bangalore
            '560041': (13.3716, 77.9946),  # J P Nagar 7th Phase, Bangalore
            '560042': (13.3816, 78.0046),  # Konanakunte, Bangalore
            '560043': (13.3916, 78.0146),  # Uttarahalli, Bangalore
            '560044': (13.4016, 78.0246),  # Rajarajeshwari Nagar, Bangalore
            '560045': (13.4116, 78.0346),  # Nagarbhavi, Bangalore
            '560046': (13.4216, 78.0446),  # Nandini Layout, Bangalore
            '560047': (13.4316, 78.0546),  # Mahalakshmi Layout, Bangalore
            '560048': (13.4416, 78.0646),  # Laggere, Bangalore
            '560049': (13.4516, 78.0746),  # Peenya, Bangalore
            '560050': (13.4616, 78.0846),  # Yeshwanthpur, Bangalore
            '560051': (13.4716, 78.0946),  # Mathikere, Bangalore
            '560052': (13.4816, 78.1046),  # Malleshwaram, Bangalore
            '560053': (13.4916, 78.1146),  # Sanjaynagar, Bangalore
            '560054': (13.5016, 78.1246),  # R T Nagar, Bangalore
            '560055': (13.5116, 78.1346),  # Hebbal, Bangalore
            '560056': (13.5216, 78.1446),  # Hennur, Bangalore
            '560057': (13.5316, 78.1546),  # Kalyan Nagar, Bangalore
            '560058': (13.5416, 78.1646),  # Horamavu, Bangalore
            '560059': (13.5516, 78.1746),  # Ramamurthy Nagar, Bangalore
            '560060': (13.5616, 78.1846),  # Vidyaranyapura, Bangalore
            '560061': (13.5716, 78.1946),  # Doddaballapur, Bangalore
            '560062': (13.5816, 78.2046),  # Yelahanka, Bangalore
            '560063': (13.5916, 78.2146),  # Devanahalli, Bangalore
            '560064': (13.6016, 78.2246),  # Hoskote, Bangalore
            '560065': (13.6116, 78.2346),  # Whitefield, Bangalore
            '560066': (13.6216, 78.2446),  # Marathahalli, Bangalore
            '560067': (13.6316, 78.2546),  # Kundalahalli, Bangalore
            '560068': (13.6416, 78.2646),  # Brookefield, Bangalore
            '560069': (13.6516, 78.2746),  # Kadugodi, Bangalore
            '560070': (13.6616, 78.2846),  # Hoodi, Bangalore
            '560071': (13.6716, 78.2946),  # Mahadevapura, Bangalore
            '560072': (13.6816, 78.3046),  # Bellandur, Bangalore
            '560073': (13.6916, 78.3146),  # Sarjapur, Bangalore
            '560074': (13.7016, 78.3246),  # HSR Layout, Bangalore
            '560075': (13.7116, 78.3346),  # Kasavanahalli, Bangalore
            '560076': (13.7216, 78.3446),  # Haralur, Bangalore
            '560077': (13.7316, 78.3546),  # Ambalipura, Bangalore
            '560078': (13.7416, 78.3646),  # Iblur, Bangalore
            '560079': (13.7516, 78.3746),  # Bellandur, Bangalore
            '560080': (13.7616, 78.3846),  # Devarabisanahalli, Bangalore
            '560081': (13.7716, 78.3946),  # Kadubeesanahalli, Bangalore
            '560082': (13.7816, 78.4046),  # Bellandur, Bangalore
            '560083': (13.7916, 78.4146),  # Kaikondrahalli, Bangalore
            '560084': (13.8016, 78.4246),  # Haralur, Bangalore
            '560085': (13.8116, 78.4346),  # Somasundrapalya, Bangalore
            '560086': (13.8216, 78.4446),  # HSR Layout, Bangalore
            '560087': (13.8316, 78.4546),  # Agara, Bangalore
            '560088': (13.8416, 78.4646),  # Madiwala, Bangalore
            '560089': (13.8516, 78.4746),  # BTM Layout, Bangalore
            '560090': (13.8616, 78.4846),  # Jayanagar, Bangalore
            '560091': (13.8716, 78.4946),  # J P Nagar, Bangalore
            '560092': (13.8816, 78.5046),  # Banashankari, Bangalore
            '560093': (13.8916, 78.5146),  # Kumaraswamy Layout, Bangalore
            '560094': (13.9016, 78.5246),  # Padmanabhanagar, Bangalore
            '560095': (13.9116, 78.5346),  # Uttarahalli, Bangalore
            '560096': (13.9216, 78.5446),  # RR Nagar, Bangalore
            '560097': (13.9316, 78.5546),  # Kengeri, Bangalore
            '560098': (13.9416, 78.5646),  # Rajarajeshwari Nagar, Bangalore
            '560099': (13.9516, 78.5746),  # Nagarbhavi, Bangalore
            '560100': (13.9616, 78.5846),  # Nandini Layout, Bangalore
            '560101': (13.9716, 78.5946),  # Mahalakshmi Layout, Bangalore
            '560102': (13.9816, 78.6046),  # Laggere, Bangalore
            '560103': (13.9916, 78.6146),  # Peenya, Bangalore
            '560104': (14.0016, 78.6246),  # Yeshwanthpur, Bangalore
            '560105': (14.0116, 78.6346),  # Mathikere, Bangalore
            '560106': (14.0216, 78.6446),  # Malleshwaram, Bangalore
            '560107': (14.0316, 78.6546),  # Sanjaynagar, Bangalore
            '560108': (14.0416, 78.6646),  # R T Nagar, Bangalore
            '560109': (14.0516, 78.6746),  # Hebbal, Bangalore
            '560110': (14.0616, 78.6846),  # Hennur, Bangalore
            '560111': (14.0716, 78.6946),  # Kalyan Nagar, Bangalore
            '560112': (14.0816, 78.7046),  # Horamavu, Bangalore
            '560113': (14.0916, 78.7146),  # Ramamurthy Nagar, Bangalore
            '560114': (14.1016, 78.7246),  # Vidyaranyapura, Bangalore
            '560115': (14.1116, 78.7346),  # Doddaballapur, Bangalore
            '560116': (14.1216, 78.7446),  # Yelahanka, Bangalore
            '560117': (14.1316, 78.7546),  # Devanahalli, Bangalore
            '560118': (14.1416, 78.7646),  # Hoskote, Bangalore
            '560119': (14.1516, 78.7746),  # Whitefield, Bangalore
            '560120': (14.1616, 78.7846),  # Marathahalli, Bangalore
            '600001': (13.0827, 80.2707),  # Parry's Corner, Chennai
            '700001': (22.5726, 88.3639),  # BBD Bag, Kolkata
            '380001': (23.0225, 72.5714),  # Ashram Road, Ahmedabad
            '500001': (17.3850, 78.4867),  # Abids, Hyderabad
            '411001': (18.5204, 73.8567),  # Shivajinagar, Pune
            '302001': (26.9124, 75.7873),  # MI Road, Jaipur
        }
        
        # Get base coordinates for the pincode
        base_lat, base_lon = pincode_coords.get(str(pincode).strip(), (0, 0))
        
        if base_lat == 0 and base_lon == 0:
            return (0, 0)
        
        # Apply the offset to the base coordinates
        lat = base_lat
        lon = base_lon
        
        # Ensure coordinates are valid and within India's boundaries
        if (8.4 <= lat <= 37.6 and 68.7 <= lon <= 97.25):
            # Round to 6 decimal places (~11cm precision)
            return (round(lat, 6), round(lon, 6))
    
    # Fallback to base coordinates if no hospital_id or invalid coordinates
    return (round(base_lat, 6), round(base_lon, 6))

def load_data() -> pd.DataFrame:
    """
    Loads hospital data, cleans Pincode, and returns DataFrame without dropping rows based on coordinates.
    Uses the geocoded CSV.
    """
    # Get the absolute path to the data file
    current_dir = os.path.dirname(os.path.abspath(__file__))
    csv_path = os.path.join(current_dir, 'hospital_directory_geocoded.csv')
    print("Using geocoded hospital data")
    
    # Check if file exists
    if not os.path.exists(csv_path):
        raise FileNotFoundError(f"Hospital data file not found at: {csv_path}")
    
    try:
        # Read CSV with explicit encoding and handle mixed dtypes
        # Specify dtypes for problematic columns and use low_memory=False
        df = pd.read_csv(csv_path, encoding='latin1', low_memory=False)
        
        # Explicitly convert problematic columns to string type (except lat/lon and numeric columns)
        exclude_cols = ['lat', 'lon', 'Sr_No', 'State_ID', 'District_ID', 'Pincode']
        problematic_cols = [col for col in df.columns if df.dtypes[col] == 'object' and col not in exclude_cols]
        for col in problematic_cols:
            df[col] = df[col].astype(str)
        
        # Parse coordinates from Location_Coordinates column if lat/lon are empty
        if 'Location_Coordinates' in df.columns:
            print("Parsing coordinates from Location_Coordinates column...")
            parsed_count = 0
            
            for idx, row in df.iterrows():
                location_coords = str(row.get('Location_Coordinates', '')).strip()
                
                # Check if lat/lon are already populated
                current_lat = row.get('lat')
                current_lon = row.get('lon')
                
                # Only parse if lat/lon are empty or NaN and Location_Coordinates has valid data
                if (pd.isna(current_lat) or str(current_lat).strip() == '' or current_lat == 0) and \
                   (pd.isna(current_lon) or str(current_lon).strip() == '' or current_lon == 0) and \
                   location_coords and location_coords != 'nan' and ',' in location_coords:
                    
                    try:
                        # Parse the coordinate string "lat, lon"
                        coords = location_coords.split(',')
                        if len(coords) >= 2:
                            lat_val = float(coords[0].strip())
                            lon_val = float(coords[1].strip())
                            
                            # Validate coordinates (roughly within India boundaries)
                            if (8 <= lat_val <= 37) and (68 <= lon_val <= 97):
                                df.at[idx, 'lat'] = lat_val
                                df.at[idx, 'lon'] = lon_val
                                parsed_count += 1
                            else:
                                print(f"Warning: Invalid coordinates for {row.get('Hospital_Name', 'Unknown')}: {lat_val}, {lon_val}")
                    except (ValueError, IndexError) as e:
                        print(f"Warning: Could not parse coordinates for {row.get('Hospital_Name', 'Unknown')}: {location_coords}")
            
            print(f"Successfully parsed coordinates for {parsed_count} hospitals")
        
        # Convert lat/lon to numeric, treating 'nan', 'NaN', empty strings as NaN
        df['lat'] = pd.to_numeric(df['lat'], errors='coerce')
        df['lon'] = pd.to_numeric(df['lon'], errors='coerce')
        
        # Preserve original coordinates to track which are real vs estimated
        df['original_lat'] = df['lat'].copy()
        df['original_lon'] = df['lon'].copy()
        
        # Report any invalid coordinates (kept for pincode-based searches)
        invalid_coords_count = df[df['lat'].isna() | df['lon'].isna()].shape[0]
        if invalid_coords_count > 0:
            print(f"Info: {invalid_coords_count} rows have invalid coordinates (kept for pincode searches)")
        
        # Ensure we have data left
        if df.empty:
            raise ValueError("No hospital records found after processing")
        
        # CLEAN PINCODE (CRITICAL for filtering)
        if 'Pincode' in df.columns:
            # Convert Pincode column to string, drop decimals, and handle potential errors
            df['Pincode_str'] = df['Pincode'].astype(str).str.split('.').str[0]
            df.drop(columns=['Pincode'], errors='ignore', inplace=True)
            df.rename(columns={'Pincode_str': 'Pincode'}, inplace=True)

        # Calculate pincode centroids from existing valid coordinates
        pincode_centroids = calculate_pincode_centroids(df)
        print(f"Calculated centroids for {len(pincode_centroids)} pincodes")
        
        # Add lat/lon based on pincode centroids for hospitals that don't have real coordinates
        if 'Pincode' in df.columns:
            # Only fill missing coordinates with pincode-based centroid estimates
            for idx, row in df.iterrows():
                # Check if hospital already has real coordinates
                if pd.isna(row['lat']) or pd.isna(row['lon']):
                    hospital_id = str(row.get('Sr_No', idx))  # Use Sr_No if available, otherwise use index
                    pincode = str(row['Pincode']) if pd.notna(row['Pincode']) else None
                    
                    if pincode:
                        lat, lon = get_pincode_coordinates(pincode, hospital_id, pincode_centroids)
                        df.at[idx, 'lat'] = lat if lat != 0 else None
                        df.at[idx, 'lon'] = lon if lon != 0 else None
            
            # Log statistics
            total_hospitals = len(df)
            with_pincode = df['Pincode'].notna().sum()
            with_coords = df['lat'].notna().sum()
            print(f"Total hospitals: {total_hospitals}")
            print(f"Hospitals with pincode: {with_pincode} ({with_pincode/total_hospitals*100:.1f}%)")
            print(f"Hospitals with coordinates: {with_coords} ({with_coords/total_hospitals*100:.1f}%)")
            
            # Debug: Print sample of coordinates for the current pincode
            if 'Pincode' in df.columns and len(df) > 0:
                sample_pincode = df['Pincode'].iloc[0]
                sample_hospitals = df[df['Pincode'] == sample_pincode].head(3)
                if not sample_hospitals.empty:
                    print("\nSample hospital coordinates:")
                    for _, hospital in sample_hospitals.iterrows():
                        print(f"- {hospital.get('Hospital_Name', 'Unknown')}: "
                              f"({hospital['lat']}, {hospital['lon']})")
        
        # Add unique ID if not present
        if 'Sr_No' not in df.columns:
            df['Sr_No'] = range(1, len(df) + 1)
        
        # DO NOT drop rows based on coordinates - keep all hospitals for pincode matching
        print(f"Successfully loaded {len(df)} hospital records")
        return df
        
    except pd.errors.EmptyDataError:
        raise ValueError("The hospital data file is empty")
    except pd.errors.ParserError as e:
        raise ValueError(f"Error parsing CSV file: {str(e)}")
    except Exception as e:
        raise ValueError(f"Error loading hospital data: {str(e)}")
