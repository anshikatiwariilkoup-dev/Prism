from fastapi import APIRouter
from ..models import LatticeRequest, LatticeResponse, DensityRequest, DensityResponse
from ..engine import lattice as engine

router = APIRouter(prefix='/api/simulations/solid-state', tags=['solid-state'])

@router.post('/', response_model=LatticeResponse)
def simulate_lattice(req: LatticeRequest) -> LatticeResponse:
    atoms = engine.generate_lattice(req.lattice, req.scale)
    z = engine.atoms_per_cell(req.lattice)
    coord = engine.coordination_number(req.lattice)
    packing_pct, formula_latex = engine.atomic_packing_factor(req.lattice)
    nnd = engine.nearest_neighbor_distance(req.lattice, req.scale)
    return LatticeResponse(
        atoms=atoms,
        atoms_per_cell=z,
        coordination_number=coord,
        packing_efficiency_percent=packing_pct,
        nearest_neighbor_distance=round(nnd, 6),
        packing_factor_formula_latex=formula_latex,
    )

@router.post('/density', response_model=DensityResponse)
def calculate_density(req: DensityRequest) -> DensityResponse:
    density, formula_latex = engine.calculate_density(
        req.lattice, req.edge_length_pm, req.molar_mass_g_per_mol
    )
    return DensityResponse(density_g_per_cm3=density, formula_latex=formula_latex)
