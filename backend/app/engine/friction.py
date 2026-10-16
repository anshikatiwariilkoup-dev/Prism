import numpy as np
import sympy as sp
from sympy import symbols, Rational, latex, simplify

# Friction coefficients (kinetic) for common surfaces
SURFACE_DATA = {
    'ice':      {'mu': 0.03,  'name': 'Ice Rink',       'color': '#A5F3FC', 'real_world': 'Ice skate blades melt a thin water layer, drastically reducing μ'},
    'wood':     {'mu': 0.20,  'name': 'Wooden Floor',   'color': '#FDE68A', 'real_world': 'Indoor roller rinks and basketball courts — moderate grip'},
    'concrete': {'mu': 0.50,  'name': 'Concrete',       'color': '#9CA3AF', 'real_world': 'Skateboarding outdoors — much more friction, shorter slides'},
    'rubber':   {'mu': 0.80,  'name': 'Rubber Mat',     'color': '#6B7280', 'real_world': 'Gym mats — very high grip, nearly no sliding'},
}

G = 9.81  # m/s²

def compute_friction(
    surface: str,
    mass_kg: float,
    initial_velocity_ms: float
) -> dict:
    """Compute full friction simulation results.
    Returns dict with scalars, time-series data, and LaTeX formula.
    """
    surf = SURFACE_DATA[surface]
    mu = surf['mu']

    # Physics
    normal_force = mass_kg * G                    # N = mg
    friction_force = mu * normal_force            # f = μN
    deceleration = mu * G                         # a = μg (mass cancels)
    stopping_time = initial_velocity_ms / deceleration if deceleration > 0 else 0
    stopping_distance = (initial_velocity_ms ** 2) / (2 * deceleration) if deceleration > 0 else 0
    kinetic_energy = 0.5 * mass_kg * initial_velocity_ms ** 2
    work_by_friction = -friction_force * stopping_distance

    # Time series: v(t) = max(0, v0 - a*t), x(t) = v0*t - 0.5*a*t^2
    dt = 0.05
    t_end = stopping_time + 0.5  # a bit past stop
    times = np.arange(0, t_end + dt, dt)
    velocities = np.maximum(0.0, initial_velocity_ms - deceleration * times)
    # once stopped, position stays constant
    positions = np.where(
        times <= stopping_time,
        initial_velocity_ms * times - 0.5 * deceleration * times ** 2,
        stopping_distance
    )

    # SymPy LaTeX formula (full worked calculation)
    mu_s, m_s, g_s, v0_s = symbols('mu m g v_0', positive=True)
    f_expr = mu_s * m_s * g_s
    a_expr = mu_s * g_s
    t_stop_expr = v0_s / (mu_s * g_s)
    d_stop_expr = v0_s**2 / (2 * mu_s * g_s)

    formula_latex = (
        r'f = \mu N = \mu m g = '
        + f'{mu:.2f}'
        + r' \times '
        + f'{mass_kg:.1f}'
        + r' \times 9.81 = '
        + f'{friction_force:.2f}'
        + r'\,\text{N}'
        + r'\qquad a = \mu g = '
        + f'{deceleration:.3f}'
        + r'\,\text{m/s}^2'
        + r'\qquad d = \frac{v_0^2}{2\mu g} = '
        + f'{stopping_distance:.2f}'
        + r'\,\text{m}'
    )

    return {
        'friction_coefficient': round(mu, 4),
        'normal_force_n': round(normal_force, 3),
        'friction_force_n': round(friction_force, 3),
        'deceleration_ms2': round(deceleration, 4),
        'stopping_time_s': round(stopping_time, 4),
        'stopping_distance_m': round(stopping_distance, 4),
        'kinetic_energy_j': round(kinetic_energy, 3),
        'work_by_friction_j': round(work_by_friction, 3),
        'velocity_series': [[round(t, 3), round(v, 4)] for t, v in zip(times.tolist(), velocities.tolist())],
        'position_series': [[round(t, 3), round(x, 4)] for t, x in zip(times.tolist(), positions.tolist())],
        'formula_latex': formula_latex,
        'surface_info': {
            'name': surf['name'],
            'color': surf['color'],
            'mu': mu,
            'real_world': surf['real_world'],
        },
    }
