// Skating physics engine
// Simulates realistic, smooth friction, momentum, and surface grip

export const SURFACES = {
  concrete: { friction: 0.82, name: 'Concrete', color: '#8B9099', grip: 'high' },
  ice:      { friction: 0.08, name: 'Ice',      color: '#A8D8EA', grip: 'low (slippery)' },
  grass:    { friction: 0.96, name: 'Grass',    color: '#56AB2F', grip: 'very high' },
  wood:     { friction: 0.62, name: 'Wood',     color: '#C8864E', grip: 'medium' },
  ramp:     { friction: 0.75, name: 'Ramp',     color: '#6B7280', grip: 'medium' },
};

export const PHYSICS = {
  gravity: 9.81,
  skaterMass: 65,         // kg
  maxSpeed: 17,           // m/s
  acceleration: 8.5,      // responsive push
  reverseAcceleration: 5.0, // smooth reverse/backward push
  brakingForce: 14.0,     // crisp brake
  baseTurnRate: 2.8,      // responsive steering
  airResistance: 0.012,
  bounceRestitution: 0.25,
};

export function createPhysicsState() {
  return {
    position: { x: 0, y: 0.5, z: 0 },
    velocity: { x: 0, y: 0, z: 0 },
    rotation: 0,         // yaw in radians
    speed: 0,
    surface: 'concrete',
    isGrounded: true,
    isJumping: false,
    isFalling: false,
    fallTimer: 0,
    trickState: null,
    cameraDistance: 8,
    cameraHeight: 4,
    tilt: 0,             // visual lean
  };
}

export function updatePhysics(state, input, dt, surfaceMap) {
  const s = { ...state };
  const surface = SURFACES[s.surface] || SURFACES.concrete;
  const frictionCoef = surface.friction;

  // --- Smooth Steering ---
  // Allow steering even at low speed so the player never gets stuck facing the wrong way
  if (s.isGrounded && Math.abs(input.steer) > 0.01) {
    const steerFactor = Math.max(0.65, Math.min(Math.abs(s.speed) / 3.5, 1.25));
    // On ice, steering response is looser/slidier
    const iceTurnFactor = s.surface === 'ice' ? 0.7 : 1.0;
    s.rotation += input.steer * PHYSICS.baseTurnRate * steerFactor * iceTurnFactor * dt;
    s.tilt = (s.tilt || 0) * 0.85 + (input.steer * -0.25) * 0.15;
  } else {
    s.tilt = (s.tilt || 0) * 0.85;
  }

  // Forward unit vector in world space
  const dirX = Math.sin(s.rotation);
  const dirZ = Math.cos(s.rotation);

  // --- Forward / Braking / Reversing ---
  if (s.isGrounded) {
    if (input.forward) {
      if (s.speed < 0) {
        // Was reversing, now pushing forward -> brake first
        s.speed = Math.min(0, s.speed + PHYSICS.brakingForce * dt);
      } else {
        s.speed = Math.min(s.speed + PHYSICS.acceleration * dt, PHYSICS.maxSpeed);
      }
    } else if (input.backward) {
      if (s.speed > 0.2) {
        // Moving forward -> brake
        s.speed = Math.max(0, s.speed - PHYSICS.brakingForce * dt);
      } else {
        // Stopped -> slow reverse for convenient maneuvering
        s.speed = Math.max(-3.5, s.speed - PHYSICS.reverseAcceleration * dt);
      }
    } else {
      // Natural rolling friction towards 0
      const deccel = frictionCoef * 2.8 * dt;
      if (s.speed > 0) {
        s.speed = Math.max(0, s.speed - deccel);
      } else if (s.speed < 0) {
        s.speed = Math.min(0, s.speed + deccel);
      }
    }
  }

  // Air resistance
  s.speed *= (1 - PHYSICS.airResistance * Math.abs(s.speed) * dt);

  // Apply velocity along orientation
  s.velocity.x = dirX * s.speed;
  s.velocity.z = dirZ * s.speed;

  // --- Jump ---
  if (input.jump && s.isGrounded && !s.isJumping) {
    s.velocity.y = 6.8;
    s.isGrounded = false;
    s.isJumping = true;
  }

  // --- Gravity ---
  if (!s.isGrounded) {
    s.velocity.y -= PHYSICS.gravity * dt;
  }

  // --- Downhill Slope Acceleration ---
  // On slope zone (Z between -60 and -15), gravity naturally pushes down the slope
  if (s.position.x >= -12 && s.position.x <= 12 && s.position.z >= -60 && s.position.z <= -15) {
    // Slope tilts down toward Z = -15 (positive Z direction)
    const slopeGravity = 4.8 * dt;
    s.position.z += slopeGravity * 0.7;
    if (Math.abs(s.rotation) < Math.PI / 2) {
      s.speed = Math.min(s.speed + slopeGravity, PHYSICS.maxSpeed * 1.15);
    }
  }

  // --- Position update ---
  s.position.x += s.velocity.x * dt;
  s.position.y += s.velocity.y * dt;
  s.position.z += s.velocity.z * dt;

  // --- Ground collision & height calculation ---
  const groundY = getGroundHeight(s.position.x, s.position.z, surfaceMap);

  if (s.position.y <= groundY + 0.5) {
    s.position.y = groundY + 0.5;
    if (Math.abs(s.velocity.y) > 2) {
      s.speed *= 0.85;
    }
    s.velocity.y = 0;
    s.isGrounded = true;
    s.isJumping = false;
  }

  // --- Detect surface from position ---
  s.surface = detectSurface(s.position.x, s.position.z, surfaceMap);

  // --- On ice: subtle, realistic drift momentum ---
  if (s.surface === 'ice' && Math.abs(s.speed) > 1.0 && Math.abs(input.steer) > 0.2) {
    const slipFactor = (1 - frictionCoef) * dt * 2.2;
    s.velocity.x += (Math.random() - 0.5) * slipFactor;
    s.velocity.z += (Math.random() - 0.5) * slipFactor;
  }

  // --- Boundary containment ---
  const BOUND = 58;
  if (Math.abs(s.position.x) > BOUND) {
    s.position.x = Math.sign(s.position.x) * BOUND;
    s.speed *= 0.3;
  }
  if (Math.abs(s.position.z) > BOUND) {
    s.position.z = Math.sign(s.position.z) * BOUND;
    s.speed *= 0.3;
  }

  // Fall off respawn check
  if (s.position.y < -10) {
    return { ...createPhysicsState(), respawn: true };
  }

  return s;
}

function getGroundHeight(x, z, surfaceMap) {
  if (!surfaceMap) return 0;
  for (const zone of surfaceMap) {
    if (zone.type === 'slope' && inZone(x, z, zone)) {
      const t = (z - zone.zMin) / (zone.zMax - zone.zMin);
      return zone.heightStart + t * (zone.heightEnd - zone.heightStart);
    }
    if (zone.type === 'platform' && inZone(x, z, zone)) {
      return zone.height;
    }
  }
  return 0;
}

function detectSurface(x, z, surfaceMap) {
  if (!surfaceMap) return 'concrete';
  for (const zone of surfaceMap) {
    if (inZone(x, z, zone)) return zone.surface || zone.type;
  }
  return 'concrete';
}

function inZone(x, z, zone) {
  return x >= zone.xMin && x <= zone.xMax && z >= zone.zMin && z <= zone.zMax;
}

export function checkCollision(pos, obstacles) {
  for (const obs of obstacles) {
    const dx = pos.x - obs.x;
    const dz = pos.z - obs.z;
    const dist = Math.sqrt(dx * dx + dz * dz);
    if (dist < obs.radius + 0.6) {
      return { hit: true, obstacle: obs, normal: { x: dx / dist, z: dz / dist } };
    }
  }
  return { hit: false };
}
