/* ═══════════════════════════════════════════════
   sociodash.js — Sociological Dashboard UI
   Population, resources, morale, events, timeline
   ═══════════════════════════════════════════════ */

import { shipData, timelineEvents } from './data.js';

// ── State ──
const state = {
  data: shipData,
  events: timelineEvents,
  currentIndex: 0,
  isPlaying: false,
  speed: 1,
  totalYears: shipData[shipData.length - 1]?.year || 400,
  onFrameUpdate: null,
  onEvent: null,
  onComplete: null,
};

// ── DOM refs ──
const els = {};

function initDOM() {
  els.year = document.getElementById('s-year');
  els.gen = document.getElementById('s-gen');
  els.population = document.getElementById('s-population');
  els.resources = document.getElementById('s-resources');
  els.integrity = document.getElementById('s-integrity');
  els.morale = document.getElementById('s-morale');
  els.culture = document.getElementById('s-culture');
  els.knowledge = document.getElementById('s-knowledge');
  els.eventDisplay = document.getElementById('event-display');
  els.eventTitle = document.getElementById('event-title');
  els.eventDesc = document.getElementById('event-desc');
  els.eventType = document.getElementById('event-type');
  els.timelineProgress = document.getElementById('tl-progress');
  els.timelineYear = document.getElementById('tl-year');
  els.timelineEvents = document.getElementById('tl-events');
  els.btnPlay = document.getElementById('btn-play');
  els.btnReset = document.getElementById('btn-reset');
  els.speedBtns = document.querySelectorAll('.speed-btn');
  els.timelineTrack = document.getElementById('tl-track');
  els.metricsGrid = document.getElementById('metrics-grid');

  if (!els.year) console.warn('Dashboard DOM not found');
}

// ── Format helpers ──
function formatYear(y) {
  return `Yr ${y}`;
}

function formatGen(g) {
  return `G${g}`;
}

// ── Build timeline event markers ──
function buildTimeline() {
  els.timelineEvents.innerHTML = '';
  for (const evt of state.events) {
    const pct = (evt.year / state.totalYears) * 100;
    const dot = document.createElement('div');
    dot.className = `tl-dot tl-${evt.type}`;
    dot.style.left = `${pct}%`;
    dot.title = evt.title;
    els.timelineEvents.appendChild(dot);
  }
}

// ── Update metrics ──
function updateMetrics(frame) {
  if (!frame) return;

  els.year.textContent = formatYear(frame.year);
  els.gen.textContent = formatGen(frame.generation);

  animateNum(els.population.querySelector('.num'), frame.population, 0);
  els.population.querySelector('.unit').textContent = 'people';

  animateNum(els.resources.querySelector('.num'), frame.resource_level, 1);
  els.resources.querySelector('.unit').textContent = '%';

  animateNum(els.integrity.querySelector('.num'), frame.structural_integrity, 1);
  els.integrity.querySelector('.unit').textContent = '%';

  animateNum(els.morale.querySelector('.num'), frame.morale, 1);
  els.morale.querySelector('.unit').textContent = '%';

  animateNum(els.culture.querySelector('.num'), frame.cultural_drift, 1);
  els.culture.querySelector('.unit').textContent = '% drifted';

  animateNum(els.knowledge.querySelector('.num'), frame.knowledge_retention, 1);
  els.knowledge.querySelector('.unit').textContent = '% retained';

  // Color-code critical values
  setGaugeState(els.resources, frame.resource_level);
  setGaugeState(els.integrity, frame.structural_integrity);
  setGaugeState(els.morale, frame.morale);
  setGaugeState(els.knowledge, frame.knowledge_retention);

  // Timeline progress
  const pct = (frame.year / state.totalYears) * 100;
  els.timelineProgress.style.width = `${pct}%`;
  els.timelineYear.textContent = `${formatYear(frame.year)} / ${formatYear(state.totalYears)}`;
}

function setGaugeState(el, val) {
  el.classList.remove('critical', 'warning', 'good');
  if (val < 20) el.classList.add('critical');
  else if (val < 40) el.classList.add('warning');
  else el.classList.add('good');
}

// Smooth number animation
function animateNum(el, target, decimals) {
  const current = parseFloat(el.textContent.replace(/,/g, '')) || 0;
  const diff = target - current;
  if (Math.abs(diff) < 0.1) {
    el.textContent = target.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    return;
  }
  const step = diff * 0.15;
  el.textContent = (current + step).toFixed(decimals);
}

// ── Event notification ──
let eventTimeout = null;
function showEvent(evt) {
  els.eventDisplay.classList.remove('hidden', 'event-milestone', 'event-crisis', 'event-cultural', 'event-conflict', 'event-disaster', 'event-catastrophe', 'event-achievement', 'event-recovery', 'event-notice');
  els.eventDisplay.classList.add(`event-${evt.type}`);
  els.eventTitle.textContent = evt.title;
  els.eventDesc.textContent = evt.desc;
  els.eventType.textContent = evt.type.toUpperCase();
  els.eventDisplay.classList.remove('hidden');

  clearTimeout(eventTimeout);
  eventTimeout = setTimeout(() => {
    els.eventDisplay.classList.add('hidden');
  }, 6000);
}

// ── Playback engine ──
let lastTimestamp = 0;
let accumulator = 0;

function playbackLoop(timestamp) {
  if (!state.isPlaying) return;

  if (lastTimestamp === 0) lastTimestamp = timestamp;
  const delta = (timestamp - lastTimestamp) / 1000;
  lastTimestamp = timestamp;

  accumulator += delta * state.speed;

  while (accumulator >= 0.05 && state.isPlaying) {
    const frame = state.data[state.currentIndex];
    if (!frame) {
      pause();
      if (state.onComplete) state.onComplete();
      return;
    }

    // Check for events
    if (frame.event) {
      // Only show if it's the first time we hit this event
      const evt = frame.event;
      // Check we haven't already shown it
      const prevFrame = state.data[state.currentIndex - 1];
      if (!prevFrame || !prevFrame.event || prevFrame.event.year !== evt.year) {
        showEvent(evt);
        if (state.onEvent) state.onEvent(evt);
      }
    }

    updateMetrics(frame);
    if (state.onFrameUpdate) state.onFrameUpdate(frame);
    state.currentIndex++;
    accumulator -= 0.05;
  }

  requestAnimationFrame(playbackLoop);
}

function play() {
  if (state.currentIndex >= state.data.length) {
    state.currentIndex = 0;
  }
  state.isPlaying = true;
  lastTimestamp = 0;
  accumulator = 0;
  els.btnPlay.textContent = '⏸';
  els.btnPlay.classList.add('active');
  requestAnimationFrame(playbackLoop);
}

function pause() {
  state.isPlaying = false;
  els.btnPlay.textContent = '▶';
  els.btnPlay.classList.remove('active');
}

function togglePlay() {
  if (state.isPlaying) pause();
  else play();
}

function reset() {
  pause();
  state.currentIndex = 0;
  lastTimestamp = 0;
  accumulator = 0;
  const first = state.data[0];
  if (first) {
    updateMetrics(first);
    if (state.onFrameUpdate) state.onFrameUpdate(first);
  }
  els.timelineProgress.style.width = '0%';
  els.eventDisplay.classList.add('hidden');
}

function setSpeed(speed) {
  state.speed = speed;
  els.speedBtns.forEach(btn => {
    btn.classList.toggle('active', parseFloat(btn.dataset.speed) === speed);
  });
}

function seekTo(year) {
  pause();
  let idx = 0;
  for (let i = 0; i < state.data.length; i++) {
    if (state.data[i].year >= year) {
      idx = i;
      break;
    }
  }
  state.currentIndex = idx;
  const frame = state.data[idx];
  if (frame) {
    updateMetrics(frame);
    if (state.onFrameUpdate) state.onFrameUpdate(frame);
  }
}

// ── Bind controls ──
function bindControls() {
  els.btnPlay.addEventListener('click', togglePlay);
  els.btnReset.addEventListener('click', reset);

  els.speedBtns.forEach(btn => {
    btn.addEventListener('click', () => setSpeed(parseFloat(btn.dataset.speed)));
  });

  els.timelineTrack.addEventListener('click', (e) => {
    const rect = els.timelineTrack.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    const year = pct * state.totalYears;
    seekTo(year);
  });

  // Click on event dots to jump
  els.timelineEvents.addEventListener('click', (e) => {
    const dot = e.target.closest('.tl-dot');
    if (dot) {
      const pct = parseFloat(dot.style.left);
      const year = (pct / 100) * state.totalYears;
      seekTo(year);
      // Show the event
      const evt = state.events.find(e => e.year === Math.round(year));
      if (evt) showEvent(evt);
    }
  });

  // Keyboard
  document.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'Space') {
      e.preventDefault();
      togglePlay();
    }
    if (e.key === 'r' || e.key === 'R') reset();
    if (e.key === '1') setSpeed(1);
    if (e.key === '2') setSpeed(2);
    if (e.key === '3') setSpeed(5);
    if (e.key === '4') setSpeed(10);
  });
}

// ── Init ──
export function initSociodash(opts = {}) {
  initDOM();

  state.onFrameUpdate = opts.onFrameUpdate || null;
  state.onEvent = opts.onEvent || null;
  state.onComplete = opts.onComplete || null;

  buildTimeline();
  bindControls();

  // Show initial frame
  const first = state.data[0];
  if (first) {
    updateMetrics(first);
    if (state.onFrameUpdate) state.onFrameUpdate(first);
  }
  // Show departure event
  if (state.events[0]) {
    showEvent(state.events[0]);
  }

  // Mission name
  if (opts.missionName) {
    const el = document.getElementById('mission-name');
    if (el) el.textContent = opts.missionName;
  }

  return {
    play,
    pause,
    reset,
    togglePlay,
    setSpeed,
    seekTo,
    getState: () => ({ ...state }),
  };
}
