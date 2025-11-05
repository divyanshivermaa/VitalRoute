from pymongo import MongoClient
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# MongoDB connection
MONGODB_URI = os.getenv('MONGODB_URI')
client = MongoClient(MONGODB_URI)
db = client['vitalroute']
collection = db['hospitals']

# Update coordinates
updates = [
    {
        "name": "Vardan Eye Hospital",
        "lat": 46.23333,
        "lon": 22.33333
    },
    {
        "name": "Rastogi Eye Care Center",
        "lat": -7.25,
        "lon": -2.16667
    },
    {
        "name": "Pulmonic Multispeciality Hospital",
        "lat": 52.47306,
        "lon": -8.43056
    }
]

for update in updates:
    result = collection.update_many(
        {"Hospital_Name": update["name"]},
        {"$set": {"lat": update["lat"], "lon": update["lon"]}}
    )
    print(f"Updated {result.matched_count} documents for {update['name']}")
