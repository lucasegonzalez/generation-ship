/* ═══════════════════════════════════════════════
   app.js — Generation Ship Orchestrator
   Wires 3D scene + sociological dashboard
   ═══════════════════════════════════════════════ */

import { createScene } from './scene.js';
import { initSociodash } from './sociodash.js';

const container = document.getElementById('scene');

if (!container) {
  document.body.innerHTML = '<div style="color:#88ddff;padding:40px;font-family:monospace;background:#03050a;">Error: viewport not found</div>';
} else {
  const scene = createScene(container);

  const dash = initSociodash({
    missionName: 'GENERATION SHIP • ARK-1',
    onFrameUpdate: (frame) => scene.update(frame),
    onEvent: (evt) => {
      console.log(`[${evt.type}] ${evt.title}: ${evt.desc}`);
    },
    onComplete: () => {
      console.log('🏁 Journey complete - arrival at destination system');
    },
  });

  // Auto-play after a moment
  setTimeout(() => dash.play(), 1500);

  // Resize
  function onResize() { scene.resize(); }
  window.addEventListener('resize', onResize);

  console.log('🌌 Generation Ship ARK-1 initialized');
  console.log('   Controls: Space=play/pause, R=reset, 1-4=speed');
  console.log('   Click event dots on timeline to jump to key moments');
}
