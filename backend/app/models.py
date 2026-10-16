from pydantic import BaseModel, Field
from typing import Literal

class LatticeRequest(BaseModel):
    lattice: Literal['SC', 'BCC', 'FCC']
    scale: float = Field(default=1.0, gt=0)

class LatticeResponse(BaseModel):
    atoms: list[list[float]]
    atoms_per_cell: int
    coordination_number: int
    packing_efficiency_percent: float
    nearest_neighbor_distance: float
    packing_factor_formula_latex: str

class DensityRequest(BaseModel):
    lattice: Literal['SC', 'BCC', 'FCC']
    edge_length_pm: float = Field(gt=0)
    molar_mass_g_per_mol: float = Field(gt=0)

class DensityResponse(BaseModel):
    density_g_per_cm3: float
    formula_latex: str

class FrictionRequest(BaseModel):
    surface: Literal['ice', 'wood', 'concrete', 'rubber']
    mass_kg: float = Field(default=60.0, gt=0, le=500)
    initial_velocity_ms: float = Field(default=5.0, gt=0, le=50)

class SurfaceInfo(BaseModel):
    name: str
    color: str
    mu: float
    real_world: str

class FrictionResponse(BaseModel):
    friction_coefficient: float
    normal_force_n: float
    friction_force_n: float
    deceleration_ms2: float
    stopping_time_s: float
    stopping_distance_m: float
    kinetic_energy_j: float
    work_by_friction_j: float
    velocity_series: list[list[float]]
    position_series: list[list[float]]
    formula_latex: str
    surface_info: SurfaceInfo
