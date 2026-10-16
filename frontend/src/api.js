const BASE = 'http://localhost:8000';

export async function fetchLattice(lattice, scale) {
  const res = await fetch(`${BASE}/api/simulations/solid-state/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lattice, scale }),
  });
  if (!res.ok) throw new Error('Lattice API error');
  return res.json();
}

export async function fetchDensity(lattice, edge_length_pm, molar_mass_g_per_mol) {
  const res = await fetch(`${BASE}/api/simulations/solid-state/density`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lattice, edge_length_pm, molar_mass_g_per_mol }),
  });
  if (!res.ok) throw new Error('Density API error');
  return res.json();
}

export async function fetchFriction(surface, mass_kg, initial_velocity_ms) {
  const res = await fetch(`${BASE}/api/simulations/friction/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ surface, mass_kg, initial_velocity_ms }),
  });
  if (!res.ok) throw new Error('Friction API error');
  return res.json();
}
