/* ═══════════════════════════════════════════════
   scene.js — Generation Ship 3D Scene
   Rotating torus ship with lit habitat sections
   ═══════════════════════════════════════════════ */

import * as THREE from 'three';

export function createScene(container) {
  // ── Renderer ──
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  container.appendChild(renderer.domElement);

  // ── Scene ──
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x03050a);

  // ── Camera ──
  const camera = new THREE.PerspectiveCamera(40, container.clientWidth / container.clientHeight, 0.1, 200);
  camera.position.set(30, 15, 40);
  camera.lookAt(0, 0, 0);

  // ── Lights ──
  const ambient = new THREE.AmbientLight(0x222244, 0.4);
  scene.add(ambient);

  const sunLight = new THREE.DirectionalLight(0xffeedd, 1.5);
  sunLight.position.set(50, 30, 20);
  scene.add(sunLight);

  const rimLight = new THREE.DirectionalLight(0x4488ff, 0.4);
  rimLight.position.set(-20, -10, -30);
  scene.add(rimLight);

  // ── Stars ──
  const starCount = 4000;
  const sGeo = new THREE.BufferGeometry();
  const sPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const r = 80 + Math.random() * 120;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    sPos[i*3] = r * Math.sin(phi) * Math.cos(theta);
    sPos[i*3+1] = r * Math.cos(phi);
    sPos[i*3+2] = r * Math.sin(phi) * Math.sin(theta);
  }
  sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.3, transparent: true, opacity: 0.8, sizeAttenuation: true });
  const stars = new THREE.Points(sGeo, starMat);
  scene.add(stars);

  // ── Destination star (grows as ship approaches) ──
  const destGeo = new THREE.SphereGeometry(0.3, 16, 16);
  const destMat = new THREE.MeshBasicMaterial({ color: 0xff8844 });
  const destStar = new THREE.Mesh(destGeo, destMat);
  destStar.position.set(60, 10, -30);
  scene.add(destStar);

  // Glow around destination star
  const destGlowMat = new THREE.SpriteMaterial({
    color: 0xff8844,
    transparent: true,
    opacity: 0.3,
    blending: THREE.AdditiveBlending,
  });
  const destGlow = new THREE.Sprite(destGlowMat);
  destGlow.scale.set(2, 2, 1);
  destGlow.position.copy(destStar.position);
  scene.add(destGlow);

  // ── Generation Ship ──
  const shipGroup = new THREE.Group();

  // Main ring structure (torus)
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0x445566,
    roughness: 0.6,
    metalness: 0.4,
    transparent: true,
    opacity: 0.5,
  });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(8, 0.8, 24, 48), ringMat);
  ring.rotation.x = Math.PI / 2;
  shipGroup.add(ring);

  // Inner ring
  const innerRingMat = new THREE.MeshStandardMaterial({
    color: 0x556677,
    roughness: 0.5,
    metalness: 0.3,
    transparent: true,
    opacity: 0.3,
  });
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(6, 0.3, 16, 48), innerRingMat);
  innerRing.rotation.x = Math.PI / 2;
  shipGroup.add(innerRing);

  // Hub (center sphere)
  const hubMat = new THREE.MeshStandardMaterial({
    color: 0x334455,
    roughness: 0.4,
    metalness: 0.6,
    emissive: 0x112233,
    emissiveIntensity: 0.3,
  });
  const hub = new THREE.Mesh(new THREE.SphereGeometry(1.5, 16, 16), hubMat);
  shipGroup.add(hub);

  // Connector spokes
  const spokeMat = new THREE.MeshStandardMaterial({
    color: 0x445566,
    roughness: 0.5,
    metalness: 0.4,
  });
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 6, 6), spokeMat);
    spoke.rotation.z = Math.PI / 2;
    spoke.position.set(Math.cos(angle) * 4.5, Math.sin(angle) * 4.5, 0);
    spoke.lookAt(0, 0, 0);
    // Fix orientation
    spoke.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(-Math.cos(angle), -Math.sin(angle), 0)
    );
    shipGroup.add(spoke);
  }

  // ── Habitat sections (lit boxes on the ring) ──
  const sectionCount = 8;
  const sections = [];
  const sectionColors = [0x22aa66, 0x44aadd, 0xdd8844, 0xaa44dd, 0x44dd88, 0xdd6644, 0x6688dd, 0x88dd44];

  for (let i = 0; i < sectionCount; i++) {
    const angle = (i / sectionCount) * Math.PI * 2;
    const x = Math.cos(angle) * 8;
    const y = Math.sin(angle) * 8;

    const boxMat = new THREE.MeshStandardMaterial({
      color: sectionColors[i],
      roughness: 0.3,
      metalness: 0.2,
      emissive: sectionColors[i],
      emissiveIntensity: 0.4,
      transparent: true,
      opacity: 0.8,
    });
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 1.2), boxMat);
    box.position.set(x, y, 0);
    box.lookAt(0, 0, 0);
    shipGroup.add(box);

    // Light glow from each section
    const glowMat = new THREE.SpriteMaterial({
      color: sectionColors[i],
      transparent: true,
      opacity: 0.2,
      blending: THREE.AdditiveBlending,
    });
    const glow = new THREE.Sprite(glowMat);
    glow.scale.set(2.5, 2.5, 1);
    glow.position.copy(box.position);
    shipGroup.add(glow);

    sections.push({ mesh: box, glow, baseColor: sectionColors[i] });
  }

  // ── Engine section (rear) ──
  const engineMat = new THREE.MeshStandardMaterial({
    color: 0x222233,
    roughness: 0.7,
    metalness: 0.5,
    emissive: 0x4488ff,
    emissiveIntensity: 0.1,
  });
  const engine = new THREE.Mesh(new THREE.CylinderGeometry(2, 3, 2.5, 12), engineMat);
  engine.position.z = -8;
  engine.rotation.x = Math.PI / 2;
  shipGroup.add(engine);

  // Engine glow (pulsing)
  const engineGlowMat = new THREE.SpriteMaterial({
    color: 0x4488ff,
    transparent: true,
    opacity: 0.3,
    blending: THREE.AdditiveBlending,
  });
  const engineGlow = new THREE.Sprite(engineGlowMat);
  engineGlow.scale.set(4, 4, 1);
  engineGlow.position.set(0, 0, -10);
  shipGroup.add(engineGlow);

  // Engine thrust cone (translucent)
  const thrustMat = new THREE.MeshBasicMaterial({
    color: 0x4488ff,
    transparent: true,
    opacity: 0.08,
    side: THREE.DoubleSide,
  });
  const thrust = new THREE.Mesh(new THREE.ConeGeometry(4, 6, 12), thrustMat);
  thrust.position.z = -12;
  thrust.rotation.x = Math.PI / 2;
  shipGroup.add(thrust);

  // ── Agricultural ring (outer, translucent) ──
  const agroMat = new THREE.MeshStandardMaterial({
    color: 0x33aa55,
    roughness: 0.6,
    metalness: 0.1,
    transparent: true,
    opacity: 0.2,
    wireframe: true,
  });
  const agroRing = new THREE.Mesh(new THREE.TorusGeometry(10, 0.3, 12, 48), agroMat);
  agroRing.rotation.x = Math.PI / 2;
  agroRing.rotation.z = 0.3;
  shipGroup.add(agroRing);

  scene.add(shipGroup);

  // ── State ──
  const state = {
    shipGroup, sections, engine, engineGlow, thrust, destStar, destGlow,
    agroRing, stars,
    rotationSpeed: 0.002,
    destScale: 1,
    currentYear: 0,
    maxYear: 400,
    integrity: 100,
    morale: 80,
  };

  // ── Animation ──
  function animate() {
    requestAnimationFrame(animate);

    // Ship rotates (artificial gravity)
    shipGroup.rotation.z += state.rotationSpeed;
    // Slow rotation around Y too
    shipGroup.rotation.y += 0.0003;

    // Stars slowly drift
    stars.rotation.y += 0.00005;

    // Engine pulse
    const pulse = 0.2 + Math.sin(Date.now() * 0.001) * 0.1;
    engineGlow.material.opacity = pulse;
    engineGlow.scale.set(3 + pulse * 2, 3 + pulse * 2, 1);
    thrust.material.opacity = 0.05 + pulse * 0.05;

    // Camera gentle orbit
    const camAngle = Date.now() * 0.00005;
    camera.position.x = 35 * Math.cos(camAngle);
    camera.position.z = 35 * Math.sin(camAngle) + 20;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  }
  animate();

  // ── Update from telemetry ──
  function update(frame) {
    if (!frame) return;
    state.currentYear = frame.year;
    state.integrity = frame.structural_integrity;
    state.morale = frame.morale;

    // Destination star grows as we approach
    const progress = frame.year / state.maxYear;
    state.destScale = 1 + progress * 3;
    destStar.scale.set(state.destScale, state.destScale, state.destScale);
    destGlow.scale.set(2 * state.destScale, 2 * state.destScale, 1);
    destGlow.material.opacity = 0.2 + progress * 0.5;

    // Section lighting based on morale + integrity
    const healthFactor = (frame.morale / 100) * (frame.structural_integrity / 100);
    sections.forEach((s, i) => {
      const intensity = 0.2 + healthFactor * 0.6;
      s.mesh.material.emissiveIntensity = intensity;
      s.mesh.material.opacity = 0.5 + intensity * 0.5;
      s.glow.material.opacity = 0.1 + healthFactor * 0.3;
    });

    // Engine color shift — blue when healthy, red when failing
    const health = frame.structural_integrity / 100;
    const r = 0.2 + (1 - health) * 0.8;
    const g = 0.5 * health;
    const b = 1.0 * health;
    engine.material.emissive.setRGB(r, g, b);
    engineGlow.material.color.setRGB(r, g, b);

    // Agro ring visibility by resource level
    agroRing.material.opacity = 0.1 + (frame.resource_level / 100) * 0.3;
  }

  function resize() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', resize);

  return { update, resize, renderer };
}
