#!/usr/bin/env python3
"""
Direct database population for GreenTrack
Bypasses API and adds data directly to the database
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from db import save_entry
from utils import compute_carbon
from schemas import ConsumptionData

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

def populate_database():
    print("Populating GreenTrack database directly...")
    
    for i, data in enumerate(mock_scenarios):
        try:
            # Create ConsumptionData object
            payload = ConsumptionData(**data)
            
            # Calculate carbon footprint
            breakdown = compute_carbon(payload)
            
            # Prepare entry for database
            entry = data.copy()
            entry["total"] = breakdown.total
            entry["region"] = data.get("region", "GLOBAL")
            entry["factor_version"] = "v1"
            
            # Save to database
            save_entry(entry)
            
            print(f"Entry {i+1}: {breakdown.total:.2f} kg CO2 - SUCCESS")
            
        except Exception as e:
            print(f"Entry {i+1}: ERROR - {str(e)}")
    
    # Verify data was saved
    try:
        from db import get_history
        history = get_history(10)
        print(f"\nTotal entries in database: {len(history)}")
        
        if history:
            print("\nRecent entries:")
            for entry in history[:3]:
                print(f"  - Total: {entry.get('total', 0):.2f} kg CO2")
        
    except Exception as e:
        print(f"Error checking history: {str(e)}")

if __name__ == "__main__":
    populate_database()
