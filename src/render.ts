import type { Snapshot } from './experiment.ts';

// Inside each sheet, latitude varies slowly across a family of closed curves.
// Only the observed prefix supplies the phase. No branch or emotion labels enter here.
const vertex = `
  uniform float phase;
  varying vec3 hue;
  varying float bright;
  void main(){
    float u=position.x, v=position.y, layer=position.z;
    float t=phase*.68, ph=layer*1.58+.67*t;
    float a=u+.39*sin(2.*u+ph)+.13*cos(3.*u-.5*t+layer);
    float z=.54*sin(3.*u+t*.62+layer)+.3*cos(2.*u-ph);
    float x=.72*cos(a)+.125*cos(3.*u-t+layer)+.075*z;
    float y=.34*sin(2.*a+ph*.75)+.17*sin(u+layer+.7*t)+.07*z;
    float twist=3.*u+layer+.82*t+.95*sin(2.*u+ph);
    float radius=.12+.145*(.5+.5*sin(3.*u-ph));
    x+=v*radius*cos(twist)+.08*sin(4.*u+ph)*(v*v-.44)+.016*sin(7.*u+ph)*sin(v*5.+.3*t);
    y+=v*radius*sin(twist+.31*cos(ph+2.*u))+.08*cos(3.*u+ph)*(v*v-.44)+.019*cos(6.*u-ph)*sin(v*5.+.3*t);
    z+=v*.15*cos(3.*u+layer);
    hue=mix(vec3(.06,.96,.91),vec3(.25,.37,1.),smoothstep(-.76,-.14,x));
    hue=mix(hue,vec3(.92,.25,.94),smoothstep(-.14,.45,x));
    hue=mix(hue,vec3(1.,.54,.19),smoothstep(.47,.91,x));
    bright=(.114+.077*cos(4.*v+ph))*(1.+.34*z);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(x,y,z,1.);
  }`;

export async function makeRenderer(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!context) return null;
  const T = await import('./three');
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(28, 1, 0.1, 30);
  const positions: number[] = [];
  for (let b = 0; b < 4; b++)
    for (let i = 0; i < 53; i++)
      for (let j = 0; j < 180; j++) {
        const v = i / 26 - 1;
        positions.push((Math.PI * j) / 90, v, b, (Math.PI * (j + 1)) / 90, v, b);
      }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  const material = new T.ShaderMaterial({
    uniforms: { phase: { value: 0 } },
    vertexShader: vertex,
    fragmentShader: `
      varying vec3 hue;
      varying float bright;
      void main(){ gl_FragColor=vec4(hue, bright); }
    `,
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  });
  const sheets = new T.LineSegments(geometry, material);
  sheets.frustumCulled = false;
  scene.add(sheets);
  return {
    size(w: number, h: number, dpr: number) {
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = Math.max(3.85, 5.03 / camera.aspect);
      camera.updateProjectionMatrix();
    },
    draw(phase: number) {
      material.uniforms.phase.value = phase;
      renderer.render(scene, camera);
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}

// The foreground is also a complete 2D fallback on devices without WebGL2.
export function paint(canvas: HTMLCanvasElement, data: Snapshot, phase: number, fallback: boolean) {
  const g = canvas.getContext('2d')!;
  const w = canvas.width,
    h = canvas.height;
  const s = Math.min(w / 2.52, h / 1.86);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, w, h);
  g.translate(w / 2, h / 2);
  g.scale(s, s);
  g.globalCompositeOperation = 'lighter';
  const fill = g.createLinearGradient(-0.86, 0.2, 0.85, -0.15);
  ['#39e7ec', '#598aff', '#ac75ff', '#ff62bd', '#ffb778'].forEach((c, i) =>
    fill.addColorStop(i / 4, c),
  );
  let seed = 99031;
  function rand() {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  g.fillStyle = fill;
  for (let i = 0; i < 1450; i++) {
    const r = 0.001 + 0.005 * rand() ** 3;
    g.globalAlpha = 0.08 + rand() * 0.64;
    g.fillRect(((rand() - 0.5) * w) / s, ((rand() - 0.5) * h) / s, r, r);
  }
  if (fallback) {
    g.lineWidth = 0.002;
    g.globalAlpha = 0.18;
    g.strokeStyle = fill;
    for (let i = 0; i < 125; i++) {
      g.beginPath();
      const v = i / 125;
      for (let j = 0; j <= 180; j++) {
        const u = (j * Math.PI) / 90;
        const x = 0.75 * Math.cos(u) + 0.21 * Math.sin(u * 3 + v * 5 + phase);
        const y = 0.39 * Math.sin(u * 2 + v * 3 + phase) + 0.21 * Math.cos(u * 3 - v * 7);
        g.lineTo(x, y);
      }
      g.stroke();
    }
  }
  const points = data.turns.map((turn, i) => ({
    x: (i % 2 === 0 ? -1 : 1) * (0.27 + 0.37 * turn.seed) + 0.11 * Math.sin(phase + i),
    y: 0.4 * Math.cos(i * 2.4 + turn.seed) + 0.08 * Math.sin(phase + i),
  }));
  const edges = data.threads.map((e) => [e.from, e.to] as const);
  for (const [a, b] of edges) {
    const p = points[a],
      q = points[b];
    g.beginPath();
    g.moveTo(p.x, p.y);
    g.bezierCurveTo(p.x + 0.22, p.y + 0.28, q.x - 0.23, q.y - 0.33, q.x, q.y);
    g.lineWidth = b === data.at ? 0.006 : 0.003;
    g.strokeStyle = fill;
    g.globalAlpha = 0.85;
    g.stroke();
  }
  points.forEach(({ x, y }, i) => {
    const r = i === data.at ? 0.22 : 0.11,
      col = i % 2 ? '#ff77cf' : '#61f6ff';
    const halo = g.createRadialGradient(x, y, 0, x, y, r);
    halo.addColorStop(0, col);
    halo.addColorStop(1, 'transparent');
    g.fillStyle = halo;
    g.globalAlpha = 0.56;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
    for (let j = 0; j < 9; j++) {
      const angle = j * 2.4 + i + phase * 0.13,
        a = r * Math.cos(angle),
        b = r * Math.sin(angle);
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + 0.55 * a - 0.35 * b, y + 0.5 * b + 0.45 * a, x + a, y + b);
      g.lineWidth = 0.002;
      g.strokeStyle = col;
      g.globalAlpha = 0.7;
      g.stroke();
    }
    g.beginPath();
    g.arc(x, y, r * 0.08, 0, 2 * Math.PI);
    g.fillStyle = '#fff';
    g.globalAlpha = 1;
    g.fill();
  });
}
