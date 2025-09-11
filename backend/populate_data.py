import requests
import json
import time

# Backend URL
BASE_URL = "http://127.0.0.1:8000"

# Mock data scenarios
mock_scenarios = [
    {
        "car_km": 120.0,
        "bus_km": 30.0,
        "train_km": 20.0,
        "flight_hrs": 0.0,
        "electricity_kwh": 180.0,
        "meat_kg": 3.5,
        "region": "US",
        "unit_period": "weekly"
    },
    {
        "car_km": 80.0,
        "bus_km": 10.0,
        "train_km": 50.0,
        "flight_hrs": 4.0,
        "electricity_kwh": 220.0,
        "meat_kg": 5.0,
        "region": "EU",
        "unit_period": "weekly"
    },
    {
        "car_km": 20.0,
        "bus_km": 40.0,
        "train_km": 60.0,
        "flight_hrs": 0.5,
        "electricity_kwh": 120.0,
        "meat_kg": 1.0,
        "region": "IN",
        "unit_period": "weekly"
    },
    {
        "car_km": 250.0,
        "bus_km": 5.0,
        "train_km": 0.0,
        "flight_hrs": 6.0,
        "electricity_kwh": 350.0,
        "meat_kg": 8.0,
        "region": "US",
        "unit_period": "weekly"
    },
    {
        "car_km": 10.0,
        "bus_km": 50.0,
        "train_km": 25.0,
        "flight_hrs": 0.0,
        "electricity_kwh": 100.0,
        "meat_kg": 2.0,
        "region": "EU",
        "unit_period": "weekly"
    }
]

def add_data():
    print("Adding mock data to GreenTrack...")
    
    for i, data in enumerate(mock_scenarios):
        try:
            # Use query parameter format that matches the API
            response = requests.post(
                f"{BASE_URL}/calculate_footprint/?save=true",
                json=data,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                result = response.json()
                total = result["breakdown"]["total"]
                print(f"Entry {i+1}: {total:.2f} kg CO2 - SUCCESS")
            else:
                print(f"Entry {i+1}: FAILED - {response.status_code}")
                print(f"Response: {response.text}")
            
            time.sleep(0.5)  # Small delay between requests
            
        except Exception as e:
            print(f"Entry {i+1}: ERROR - {str(e)}")
    
    # Check history
    try:
        response = requests.get(f"{BASE_URL}/history/")
        if response.status_code == 200:
            history = response.json()["history"]
            print(f"\nTotal entries in database: {len(history)}")
        else:
            print(f"Failed to get history: {response.status_code}")
    except Exception as e:
        print(f"Error getting history: {str(e)}")

if __name__ == "__main__":
    add_data()
