#!/usr/bin/env python3
"""
Mock data generator for GreenTrack Backend
Adds realistic carbon footprint data for testing
"""

import requests
import json
import sys

# Set UTF-8 encoding for Windows console
if sys.platform == "win32":
    import codecs
    sys.stdout = codecs.getwriter("utf-8")(sys.stdout.detach())

# Backend URL
BASE_URL = "http://127.0.0.1:8000"

# Mock data scenarios
mock_data = [
    {
        "name": "Urban Commuter",
        "data": {
            "car_km": 120.0,
            "bus_km": 30.0,
            "train_km": 20.0,
            "flight_hrs": 0.0,
            "electricity_kwh": 180.0,
            "meat_kg": 3.5,
            "region": "US",
            "unit_period": "weekly"
        }
    },
    {
        "name": "Frequent Traveler",
        "data": {
            "car_km": 80.0,
            "bus_km": 10.0,
            "train_km": 50.0,
            "flight_hrs": 4.0,
            "electricity_kwh": 220.0,
            "meat_kg": 5.0,
            "region": "EU",
            "unit_period": "weekly"
        }
    },
    {
        "name": "Eco-Conscious User",
        "data": {
            "car_km": 20.0,
            "bus_km": 40.0,
            "train_km": 60.0,
            "flight_hrs": 0.5,
            "electricity_kwh": 120.0,
            "meat_kg": 1.0,
            "region": "IN",
            "unit_period": "weekly"
        }
    },
    {
        "name": "High Carbon Lifestyle",
        "data": {
            "car_km": 250.0,
            "bus_km": 5.0,
            "train_km": 0.0,
            "flight_hrs": 6.0,
            "electricity_kwh": 350.0,
            "meat_kg": 8.0,
            "region": "US",
            "unit_period": "weekly"
        }
    },
    {
        "name": "Student Lifestyle",
        "data": {
            "car_km": 10.0,
            "bus_km": 50.0,
            "train_km": 25.0,
            "flight_hrs": 0.0,
            "electricity_kwh": 100.0,
            "meat_kg": 2.0,
            "region": "EU",
            "unit_period": "weekly"
        }
    }
]

def add_mock_data():
    """Add mock data to the backend"""
    print("Adding mock data to GreenTrack Backend...")
    
    for scenario in mock_data:
        try:
            # Test connection first
            test_response = requests.get(f"{BASE_URL}/")
            print(f"Backend connection: {test_response.status_code}")
            
            # Send POST request to calculate_footprint with save=true
            url = f"{BASE_URL}/calculate_footprint/"
            params = {"save": "true"}
            
            response = requests.post(
                url,
                params=params,
                json=scenario["data"],
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                result = response.json()
                total_co2 = result["breakdown"]["total"]
                print(f"SUCCESS {scenario['name']}: {total_co2:.2f} kg CO2/week")
            else:
                print(f"FAILED to add {scenario['name']}: {response.status_code}")
                print(f"   Error: {response.text}")
                
        except Exception as e:
            print(f"ERROR adding {scenario['name']}: {str(e)}")
    
    # Check history
    try:
        history_response = requests.get(f"{BASE_URL}/history/")
        if history_response.status_code == 200:
            history = history_response.json()["history"]
            print(f"\nTotal entries in database: {len(history)}")
        else:
            print(f"\nFAILED to fetch history: {history_response.status_code}")
    except Exception as e:
        print(f"\nERROR fetching history: {str(e)}")

if __name__ == "__main__":
    add_mock_data()
