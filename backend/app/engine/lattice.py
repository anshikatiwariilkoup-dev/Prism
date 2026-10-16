import numpy as np
from scipy.spatial.distance import pdist
import sympy as sp
from sympy import pi, sqrt, Rational, latex

LATTICE_BASIS = {
    'SC':  [(0,0,0)],
    'BCC': [(0,0,0),(0.5,0.5,0.5)],
    'FCC': [(0,0,0),(0.5,0.5,0),(0.5,0,0.5),(0,0.5,0.5)],
}

LATTICE_Z = {'SC': 1, 'BCC': 2, 'FCC': 4}
LATTICE_COORD = {'SC': 6, 'BCC': 8, 'FCC': 12}
LATTICE_THEORETICAL_NND = {
    'SC':  1.0,
    'BCC': np.sqrt(3)/2,
    'FCC': 1/np.sqrt(2),
}

def generate_lattice(lattice_type: str, scale: float = 1.0) -> list[list[float]]:
    """Generate a 2x2x2 block of unit cells. Returns list of [x,y,z] in scaled coords."""
    basis = LATTICE_BASIS[lattice_type]
    points = set()
    for ix in range(2):
        for iy in range(2):
            for iz in range(2):
                for bx, by, bz in basis:
                    pt = (round((ix+bx)*scale,10), round((iy+by)*scale,10), round((iz+bz)*scale,10))
                    points.add(pt)
    arr = np.array(sorted(points))
    unique = np.unique(arr, axis=0)
    return unique.tolist()

def nearest_neighbor_distance(lattice_type: str, scale: float = 1.0) -> float:
    """Compute NND via pdist on a single unit cell basis scaled."""
    # Use a 2x2x2 block to get enough neighbors, then find min distance
    atoms = np.array(generate_lattice(lattice_type, scale=scale))
    if len(atoms) < 2:
        return 0.0
    dists = pdist(atoms)
    nnd = float(np.min(dists[dists > 1e-10]))
    # Sanity check: assert within 1% of theory
    theoretical = LATTICE_THEORETICAL_NND[lattice_type] * scale
    assert abs(nnd - theoretical) / theoretical < 0.01, (
        f"NND sanity check failed for {lattice_type}: got {nnd}, expected {theoretical}"
    )
    return nnd

def coordination_number(lattice_type: str) -> int:
    return LATTICE_COORD[lattice_type]

def atoms_per_cell(lattice_type: str) -> int:
    return LATTICE_Z[lattice_type]

def atomic_packing_factor(lattice_type: str) -> tuple[float, str]:
    """Returns (packing_efficiency_percent, latex_formula_string) using SymPy."""
    Z = LATTICE_Z[lattice_type]
    # Radius in terms of a: SC r=a/2, BCC r=sqrt(3)*a/4, FCC r=sqrt(2)*a/4
    a = sp.Symbol('a', positive=True)
    r = sp.Symbol('r', positive=True)
    
    if lattice_type == 'SC':
        r_val = a / 2
    elif lattice_type == 'BCC':
        r_val = sp.sqrt(3) * a / 4
    elif lattice_type == 'FCC':
        r_val = sp.sqrt(2) * a / 4
    
    atom_vol = Rational(4,3) * pi * r_val**3
    cell_vol = a**3
    apf_expr = sp.simplify((Z * atom_vol) / cell_vol)
    apf_numeric = float(apf_expr.subs(a, 1).evalf())
    formula_latex = r'\text{APF} = ' + latex(apf_expr)
    return (round(apf_numeric * 100, 2), formula_latex)

N_A = 6.02214076e23  # Avogadro's number

def calculate_density(
    lattice_type: str,
    edge_length_pm: float,
    molar_mass_g_per_mol: float
) -> tuple[float, str]:
    """Calculate density d = (Z * M) / (a^3 * N_A). edge_length_pm in picometres.
    Returns (density_g_per_cm3, latex_formula_string_with_values_substituted).
    """
    Z = LATTICE_Z[lattice_type]
    # Convert pm to cm: 1 pm = 1e-10 cm
    a_cm = edge_length_pm * 1e-10
    a_cm3 = a_cm ** 3
    density = (Z * molar_mass_g_per_mol) / (a_cm3 * N_A)
    
    # Build LaTeX with values substituted
    formula_latex = (
        r'd = \frac{Z \times M}{a^3 \times N_A}'
        r' = \frac{'
        + str(Z)
        + r' \times '
        + f'{molar_mass_g_per_mol}'
        + r'}{('
        + f'{edge_length_pm:.1f}'
        + r' \times 10^{-10}\,\text{cm})^3 \times 6.022 \times 10^{23}}'
        + r' = '
        + f'{density:.4f}'
        + r'\,\text{g/cm}^3'
    )
    return (round(density, 6), formula_latex)
