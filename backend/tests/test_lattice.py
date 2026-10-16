import numpy as np
from fastapi.testclient import TestClient
from app.main import app
from app.engine.lattice import (
    atoms_per_cell,
    coordination_number,
    atomic_packing_factor,
    nearest_neighbor_distance,
    generate_lattice,
    calculate_density
)

client = TestClient(app)

def test_atoms_per_cell():
    assert atoms_per_cell('SC') == 1
    assert atoms_per_cell('BCC') == 2
    assert atoms_per_cell('FCC') == 4

def test_coordination_number():
    assert coordination_number('SC') == 6
    assert coordination_number('BCC') == 8
    assert coordination_number('FCC') == 12

def test_packing_efficiency():
    sc_apf, _ = atomic_packing_factor('SC')
    bcc_apf, _ = atomic_packing_factor('BCC')
    fcc_apf, _ = atomic_packing_factor('FCC')
    
    assert abs(sc_apf - 52.36) < 0.1
    assert abs(bcc_apf - 68.02) < 0.1
    assert abs(fcc_apf - 74.05) < 0.1

def test_nearest_neighbor_distance():
    assert abs(nearest_neighbor_distance('SC', 1.0) - 1.0) < 0.001
    assert abs(nearest_neighbor_distance('BCC', 1.0) - np.sqrt(3)/2) < 0.001
    assert abs(nearest_neighbor_distance('FCC', 1.0) - 1/np.sqrt(2)) < 0.001

def test_generate_lattice():
    sc_atoms = generate_lattice('SC', 1.0)
    bcc_atoms = generate_lattice('BCC', 1.0)
    fcc_atoms = generate_lattice('FCC', 1.0)
    
    assert len(sc_atoms) > 0
    assert len(bcc_atoms) > 0
    assert len(fcc_atoms) > 0

def test_calculate_density():
    density, _ = calculate_density('BCC', 286.6, 55.845)  # Iron (Fe)
    assert density > 0

def test_api_lattice_endpoint():
    response = client.post("/api/simulations/solid-state/", json={"lattice": "FCC", "scale": 2.0})
    assert response.status_code == 200
    data = response.json()
    assert data["atoms_per_cell"] == 4
    assert data["coordination_number"] == 12
    assert "packing_efficiency_percent" in data

def test_api_density_endpoint():
    response = client.post("/api/simulations/solid-state/density", json={
        "lattice": "BCC",
        "edge_length_pm": 286.6,
        "molar_mass_g_per_mol": 55.845
    })
    assert response.status_code == 200
    data = response.json()
    assert data["density_g_per_cm3"] > 0
    assert "formula_latex" in data
