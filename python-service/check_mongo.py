from pymongo import MongoClient
import os
from dotenv import load_dotenv
import pprint

# Load environment variables
load_dotenv()

# MongoDB connection
MONGODB_URI = os.getenv('MONGODB_URI')
client = MongoClient(MONGODB_URI)
db = client['vitalroute']
collection = db['hospitals']

# Search for the hospitals
hospitals = collection.find({
    "Hospital_Name": {
        "$in": [
            "Vardan Eye Hospital",
            "Rastogi Eye Care Center",
            "Pulmonic Multispeciality Hospital"
        ]
    }
}, {"Hospital_Name": 1, "lat": 1, "lon": 1, "_id": 0})

print("Current data in MongoDB:")
for hospital in hospitals:
    pprint.pprint(hospital)
