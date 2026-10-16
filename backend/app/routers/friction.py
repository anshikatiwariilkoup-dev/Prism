from fastapi import APIRouter
from ..models import FrictionRequest, FrictionResponse
from ..engine import friction as engine

router = APIRouter(prefix='/api/simulations/friction', tags=['friction'])

@router.post('/', response_model=FrictionResponse)
def simulate_friction(req: FrictionRequest) -> FrictionResponse:
    result = engine.compute_friction(req.surface, req.mass_kg, req.initial_velocity_ms)
    return FrictionResponse(**result)
