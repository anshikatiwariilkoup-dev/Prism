// Skating physics engine
// Simulates realistic friction, momentum, surface grip

export const SURFACES = {
  concrete: { friction: 0.85, name: 'Concrete', color: '#8B9099', grip: 'high' },
  ice:      { friction: 0.08, name: 'Ice',      color: '#A8D8EA', grip: 'very low' },
  grass:    { friction: 0.95, name: 'Grass',    color: '#56AB2F', grip: 'very high' },
  wood:     { friction: 0.60, name: 'Wood',     color: '#C8864E', grip: 'medium' },
  ramp:     { friction: 0.75, name: 'Ramp',     color: '#6B7280', grip: 'medium' },
};

export const PHYSICS = {
  gravity: 9.81,
  skaterMass: 65,         // kg
  maxSpeed: 18,           // m/s (~65 km/h)
  acceleration: 6,        // m/s² per input
  brakingForce: 12,       // m/s² when braking
  turnRate: 2.5,          // rad/s
  airResistance: 0.015,
  bounceRestitution: 0.3,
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

  // --- Steering ---
  if (s.isGrounded && s.speed > 0.5) {
    s.rotation += input.steer * PHYSICS.turnRate * dt * Math.min(s.speed / 5, 1);
    s.tilt = input.steer * -0.3;
  } else {
    s.tilt *= 0.9;
  }

  // --- Forward / backward ---
  const dirX = Math.sin(s.rotation);
  const dirZ = Math.cos(s.rotation);

  if (input.forward && s.isGrounded) {
    s.speed = Math.min(s.speed + PHYSICS.acceleration * dt, PHYSICS.maxSpeed);
  } else if (input.backward && s.isGrounded) {
    // Braking
    s.speed = Math.max(0, s.speed - PHYSICS.brakingForce * dt);
  } else {
    // Rolling friction
    const deccel = frictionCoef * PHYSICS.gravity * dt;
    s.speed = Math.max(0, s.speed - deccel);
  }

  // Air resistance
  s.speed *= (1 - PHYSICS.airResistance * s.speed * dt);

  // Apply velocity
  s.velocity.x = dirX * s.speed;
  s.velocity.z = dirZ * s.speed;

  // --- Jump ---
  if (input.jump && s.isGrounded && !s.isJumping) {
    s.velocity.y = 7;
    s.isGrounded = false;
    s.isJumping = true;
  }

  // --- Gravity ---
  if (!s.isGrounded) {
    s.velocity.y -= PHYSICS.gravity * dt;
  }

  // --- Position update ---
  s.position.x += s.velocity.x * dt;
  s.position.y += s.velocity.y * dt;
  s.position.z += s.velocity.z * dt;

  // --- Ground collision ---
  const groundY = getGroundHeight(s.position.x, s.position.z, surfaceMap);

  if (s.position.y <= groundY + 0.5) {
    s.position.y = groundY + 0.5;
    if (Math.abs(s.velocity.y) > 2) {
      // Hard landing — slight speed loss
      s.speed *= 0.8;
    }
    s.velocity.y = 0;
    s.isGrounded = true;
    s.isJumping = false;
  }

  // --- Detect surface from position ---
  s.surface = detectSurface(s.position.x, s.position.z, surfaceMap);

  // --- Falling detection ---
  if (s.position.y < -10) {
    // Fell off the world — respawn
    return { ...createPhysicsState(), respawn: true };
  }

  // --- On ice — slip effect ---
  if (s.surface === 'ice' && s.speed > 0.5 && Math.abs(input.steer) > 0.3) {
    s.velocity.x += (Math.random() - 0.5) * 0.5 * (1 - frictionCoef) * dt * 10;
    s.velocity.z += (Math.random() - 0.5) * 0.5 * (1 - frictionCoef) * dt * 10;
  }

  // Clamp position in world bounds
  const BOUND = 60;
  if (Math.abs(s.position.x) > BOUND) {
    s.position.x = Math.sign(s.position.x) * BOUND;
    s.velocity.x *= -PHYSICS.bounceRestitution;
    s.speed *= 0.5;
  }
  if (Math.abs(s.position.z) > BOUND) {
    s.position.z = Math.sign(s.position.z) * BOUND;
    s.velocity.z *= -PHYSICS.bounceRestitution;
    s.speed *= 0.5;
  }

  return s;
}

function getGroundHeight(x, z, surfaceMap) {
  if (!surfaceMap) return 0;
  // Check ramp heights
  for (const zone of surfaceMap) {
    if (zone.type === 'ramp' && inZone(x, z, zone)) {
      const t = (z - zone.zMin) / (zone.zMax - zone.zMin);
      return zone.heightStart + t * (zone.heightEnd - zone.heightStart);
    }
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
