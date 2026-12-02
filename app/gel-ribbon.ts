import * as THREE from 'three';

// The hand occupies the XY plane. The helix crosses that plane twice.
function makeRibbon() {
  const positions: number[] = [];
  const indices: number[] = [];
  const segments = 180;
  const sides = 24;
  const tau = 2 * Math.PI;

  function center(t: number) {
    const angle = (-0.77 + 2.26 * t) * Math.PI;
    const x = .93 * Math.sin(angle);
    return new THREE.Vector3(x, -.77 + 1.23 * t + .21 * x - .10 * Math.cos(angle), .52 * Math.cos(angle));
  }

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const point = center(t);
    const tangent = center(t + .001).sub(center(t - .001)).normalize();
    const wide = new THREE.Vector3(0, 1, 0);
    wide.addScaledVector(tangent, -wide.dot(tangent)).normalize();
    wide.applyAxisAngle(tangent, .75 * Math.sin(t * tau + .6));
    const thin = new THREE.Vector3().crossVectors(tangent, wide).normalize();
    const taper = Math.min(1, .075 + 9 * Math.min(t, 1 - t));
    for (let j = 0; j < sides; j++) {
      const a = tau * j / sides;
      const vertex = point.clone()
        .addScaledVector(wide, .082 * taper * Math.cos(a))
        .addScaledVector(thin, .029 * taper * Math.sin(a));
      positions.push(vertex.x, vertex.y, vertex.z);
      if (i < segments) {
        const p = i * sides + j;
        const q = i * sides + (j + 1) % sides;
        indices.push(p, q, p + sides, q, q + sides, p + sides);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  const material = new THREE.ShaderMaterial({
    transparent: true,
    vertexShader: `
      varying vec3 surfaceNormal;
      varying vec3 surfacePoint;
      void main() {
        surfaceNormal = normalMatrix * normal;
        surfacePoint = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      varying vec3 surfaceNormal;
      varying vec3 surfacePoint;
      void main() {
        vec3 n = normalize(surfaceNormal);
        vec3 reflection = reflect(vec3(0., 0., -1.), n);
        float edge = pow(1. - abs(n.z), 1.6);
        float band = dot(reflection, normalize(vec3(-.35, .88, .3)));
        float softbox = smoothstep(.36, .85, band);
        float glint = exp(-18. * abs(band - .30));
        float warm = .5 + .5 * sin(3. * surfacePoint.x + 2. * n.y);
        vec3 pearl = mix(vec3(.89,.77,.69), vec3(.97,.88,.72), warm);
        vec3 color = mix(pearl, vec3(.63,.43,.29), .52 * edge + .22 * (1. - softbox));
        color = mix(color, vec3(1.,.99,.94), clamp(softbox + glint * .9, 0., 1.));
        gl_FragColor = vec4(color, .43 + .33 * edge + .23 * max(softbox,glint));
      }`,
  });
  return new THREE.Mesh(geometry, material);
}

export async function mountRibbon(host: HTMLDivElement, signal: AbortSignal): Promise<()=>void> {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', {alpha:true, antialias:true, premultipliedAlpha:true});
  if (!context) throw new Error('WebGL indisponível');
  const renderer = new THREE.WebGLRenderer({canvas,context,alpha:true,antialias:true});
  renderer.setClearColor(0,0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1,1,1,-1,.1,10);
  camera.position.z = 3;

  let texture: THREE.Texture;
  try {
    texture = await new THREE.TextureLoader().loadAsync('/scene/mao-f1.webp');
    if (signal.aborted) { texture.dispose(); throw new Error('Cena desativada'); }
  } catch (error) {
    renderer.dispose();
    throw error;
  }
  // Depth-only silhouette hides the far arc, while the actual photograph stays in the DOM.
  const hand = new THREE.Mesh(new THREE.PlaneGeometry(2,2),
    new THREE.MeshBasicMaterial({map:texture,alphaTest:.4,colorWrite:false}));
  const ribbon = makeRibbon();
  scene.add(hand,ribbon);
  host.append(canvas);
  let frame = 0;
  const start = performance.now();


  function draw(now: number) {
    frame = 0;
    const remaining = Math.pow(1 - Math.min(1, (now - start) / 3000), 3);
    const scroll = THREE.MathUtils.clamp(window.scrollY / 300, 0, 1);
    const height = host.clientHeight;
    const handOffset = 5 * scroll;
    host.style.setProperty('--hand-offset', handOffset+'px');
    host.style.setProperty('--stone-offset', 10 * scroll+'px');
    hand.position.y = -2 * handOffset / height;
    ribbon.position.y = -.07 * remaining - 2 * (12 * scroll) / height;
    ribbon.rotation.set(-.38 * remaining, .46 * remaining, -.12 * remaining);
    renderer.render(scene,camera);
    if (remaining > 0) schedule();
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function resize() {
    renderer.setSize(host.clientWidth,host.clientHeight,false);
    schedule();
  }
  const observer = new ResizeObserver(resize);
  function restoreStill() {
    host.removeAttribute('data-live');
    host.style.removeProperty('--hand-offset');
    host.style.removeProperty('--stone-offset');
  }
  function stop() {
    observer.disconnect();
    window.removeEventListener('scroll',schedule);
    cancelAnimationFrame(frame);
    canvas.removeEventListener('webglcontextlost',stop);
    restoreStill();
    canvas.remove();
    ribbon.geometry.dispose(); ribbon.material.dispose();
    hand.geometry.dispose(); hand.material.dispose();
    texture.dispose(); renderer.dispose();
  }

  observer.observe(host);
  window.addEventListener('scroll',schedule,{passive:true});
  canvas.addEventListener('webglcontextlost',stop);
  renderer.setSize(host.clientWidth,host.clientHeight,false);
  draw(performance.now());
  host.dataset.live = 'true';
  return stop;
}

