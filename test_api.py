
import requests

url = "http://127.0.0.1:5000/api/foods"

# Sample Milk record
milk = {
    "food_name": "Milk",
    "category": "Dairy",
    "purchase_date": "2026-12-11",
    "expiry_date": "2026-12-21",
    "storage_type": "Refrigerator",
    "temperature": 4,
    "humidity": 60,
    "packaging": "Sealed",
    "remaining_days": 10,
    "freshness_status": "Fresh",
    "recommendation": "Keep dairy products refrigerated."
}

# Save food
response = requests.post(url, json=milk)

print("SAVE RESULT:")
print(response.status_code)
print(response.json())

# Retrieve food records
response = requests.get(url)

print("\nSAVED FOOD RECORDS:")
print(response.status_code)
print(response.json())
