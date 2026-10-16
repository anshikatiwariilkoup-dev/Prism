import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.engine.friction import compute_friction

client = TestClient(app)

def test_friction_ice():
    res = compute_friction('ice', 60.0, 10.0)
    assert abs(res['deceleration_ms2'] - 0.2943) < 0.01
    assert abs(res['stopping_time_s'] - 33.97) < 0.1
    assert abs(res['stopping_distance_m'] - 169.8) < 0.5

def test_friction_concrete():
    res = compute_friction('concrete', 70.0, 5.0)
    assert abs(res['deceleration_ms2'] - 4.905) < 0.01
    assert abs(res['stopping_time_s'] - 1.019) < 0.01

def test_velocity_series_starts_at_v0():
    res = compute_friction('wood', 50.0, 8.0)
    assert res['velocity_series'][0][1] == 8.0

def test_velocity_series_ends_at_zero():
    res = compute_friction('rubber', 60.0, 5.0)
    assert res['velocity_series'][-1][1] <= 0.01

def test_api_friction_endpoint():
    payload = {
        "surface": "ice",
        "mass_kg": 60.0,
        "initial_velocity_ms": 10.0
    }
    response = client.post("/api/simulations/friction/", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["friction_coefficient"] == 0.03
    assert "velocity_series" in data

def test_energy_conservation():
    res = compute_friction('concrete', 70.0, 5.0)
    kin = res['kinetic_energy_j']
    work = res['work_by_friction_j']
    assert abs(kin + work) < (0.001 * kin)

