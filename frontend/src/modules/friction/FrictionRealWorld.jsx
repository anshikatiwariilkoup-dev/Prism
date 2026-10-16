import React from 'react';

const REAL_WORLD_DATA = {
  ice: [
    { title: 'Figure Skating', desc: 'Blades melt the ice slightly, creating a tiny water layer for near-frictionless gliding.' },
    { title: 'Speed Skating', desc: 'Long blades distribute pressure, allowing extreme speeds with minimal kinetic friction.' },
    { title: 'Curling', desc: 'Players sweep the ice to slightly melt it, reducing friction and controlling the stone’s path.' },
    { title: 'Ice Hockey', desc: 'Players dig the edges of their skates into the ice to dramatically increase friction for sudden stops.' }
  ],
  wood: [
    { title: 'Basketball Courts', desc: 'Polished wood provides the perfect balance of grip for sudden direction changes and slip to avoid joint injuries.' },
    { title: 'Bowling Alleys', desc: 'Wood lanes are heavily oiled in specific patterns to lower friction early on, letting the ball slide before it grips and hooks.' },
    { title: 'Dance Floors', desc: 'Dancers rely on medium friction surfaces to allow smooth sliding without completely losing balance.' },
    { title: 'Shuffleboard', desc: 'Sand or wax is sprinkled on wood to act like tiny ball bearings, lowering friction artificially.' }
  ],
  concrete: [
    { title: 'Skateboarding', desc: 'Hard polyurethane wheels on smooth concrete provide low rolling friction but good sliding friction for tricks.' },
    { title: 'Car Braking', desc: 'Concrete highways are textured to provide high kinetic and static friction for tires, even in wet conditions.' },
    { title: 'Parkour / Free Running', desc: 'Athletes rely on the high static friction of concrete walls to temporarily run upward against gravity.' },
    { title: 'Tennis Courts', desc: 'Hard courts offer high friction, slowing the ball down after a bounce compared to grass.' }
  ],
  rubber: [
    { title: 'Drag Racing Tires', desc: 'Extremely soft rubber compounds heat up and literally melt onto the track, creating massive static friction for acceleration.' },
    { title: 'Climbing Shoes', desc: 'Soft sticky rubber soles deform into the microscopic pores of rock, maximizing friction.' },
    { title: 'Conveyor Belts', desc: 'Rubber belts provide the high friction necessary to pull heavy items uphill without them sliding backward.' },
    { title: 'Gym Floors', desc: 'Rubber mats prevent heavy weights from sliding and give athletes a high-traction, shock-absorbing surface.' }
  ]
};

export default function FrictionRealWorld({ surface }) {
  const data = REAL_WORLD_DATA[surface] || REAL_WORLD_DATA.ice;

  return (
    <div className="glass-card" style={{ marginTop: '1.5rem' }}>
      <h2 style={{ marginBottom: '1.5rem', color: '#fff' }}>Real World Applications</h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {data.map((item, idx) => (
          <div key={idx} style={{ background: 'rgba(255,255,255,0.03)', padding: '1rem', borderRadius: '8px', borderLeft: `3px solid #8B5CF6` }}>
            <h4 style={{ margin: '0 0 0.5rem 0', color: '#E5E7EB' }}>{item.title}</h4>
            <p style={{ margin: 0, fontSize: '0.9rem', color: '#9CA3AF', lineHeight: '1.4' }}>{item.desc}</p>
          </div>
        ))}
      </div>

      <div style={{ background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.2)', padding: '1.5rem', borderRadius: '8px' }}>
        <h3 style={{ color: '#F59E0B', margin: '0 0 1rem 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>💡</span> Fun Facts
        </h3>
        <ul style={{ margin: 0, paddingLeft: '1.5rem', color: '#D1D5DB', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <li>A human on ice with <span style={{ fontFamily: 'monospace' }}>μ=0.03</span> starting at 10 m/s takes ~34 seconds and 170m to stop.</li>
          <li>F1 race car tires have <span style={{ fontFamily: 'monospace' }}>μ {'>'} 1.5</span> thanks to mechanical grip and aerodynamic downforce pressing them into the track.</li>
          <li>Walking requires static friction — you'd fall instantly on a perfectly frictionless surface because you couldn't push off.</li>
          <li>Friction generates heat: Shaun White's snowboard generates enough friction heat to cause visible steam during a halfpipe run.</li>
        </ul>
      </div>
    </div>
  );
}
