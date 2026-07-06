/* ═══════════════════════════════════════════════
   data.js — Generation Ship Sociological Simulation
   400-year journey, 16 generations, 400 data frames
   ═══════════════════════════════════════════════ */

// ── Event definitions ──
const EVENTS = [
  { year: 0,   gen: 1,  title: "Departure",                desc: "The Generation Ship departs Earth orbit. 2,000 colonists aboard. 400 years to destination.", type: "milestone" },
  { year: 5,   gen: 1,  title: "First Death",              desc: "First natural death aboard. Birth rate exceeds death rate — the population is viable.", type: "notice" },
  { year: 23,  gen: 2,  title: "First Generation Born Here",  desc: "All original crew still alive, but the first child born entirely on the ship turns 18. A new identity begins.", type: "milestone" },
  { year: 45,  gen: 2,  title: "Water Recycler Cascade",   desc: "Primary water recycling unit fails. Backup takes over. Resources dip to 68%. The ship is no longer new.", type: "crisis" },
  { year: 52,  gen: 3,  title: "The Silo Mutiny",          desc: "A faction in Agriculture attempts to seize control of food distribution. Loyalists contain the rebellion. 14 dead.", type: "conflict" },
  { year: 71,  gen: 4,  title: "Cultural Schism",          desc: "Debate over whether to maintain Earth traditions or forge new ones. The first religious split occurs.", type: "cultural" },
  { year: 88,  gen: 4,  title: "Fire in Habitat Ring C",   desc: "Electrical fire in residential section. 23 casualties. Habitat C sealed and depressurized.", type: "disaster" },
  { year: 105, gen: 5,  title: "The Great Plague",         desc: "A mutated fungus in the hydroponics bay spreads through the ventilation. 580 die — 30% of the population. The darkest year.", type: "catastrophe" },
  { year: 112, gen: 5,  title: "Martial Law Lifted",       desc: "After 7 years of strict control, civil authority is restored. The population has stabilized at 1,420.", type: "recovery" },
  { year: 130, gen: 6,  title: "Agrodome Expansion",       desc: "New agricultural wing completed. Food production increases 40%. Resources stabilize.", type: "achievement" },
  { year: 148, gen: 6,  title: "Language Creolization",    desc: "Linguists document that ship-born generations speak a distinct dialect. Original English is no longer anyone's first language.", type: "cultural" },
  { year: 157, gen: 7,  title: "The Question",             desc: "A 16-year-old asks: 'Who built the ship?'. A religious movement forms around 'The Founders' as divine figures.", type: "cultural" },
  { year: 175, gen: 7,  title: "Structural Fatigue Alarm", desc: "Rotating ring bearing shows micro-fractures. Speed reduced by 3% for safety. Maintenance teams work for 2 years.", type: "crisis" },
  { year: 192, gen: 8,  title: "Birth of the Archive",     desc: "A coalition of historians begins digitizing all remaining Earth records. Knowledge retention stabilizes.", type: "achievement" },
  { year: 210, gen: 8,  title: "Memory of Earth Fades",    desc: "No one alive has ever seen a tree, felt rain, or walked on soil that wasn't in a tray. Earth becomes abstract.", type: "cultural" },
  { year: 228, gen: 9,  title: "Second Plague",            desc: "A milder outbreak. Quarantine effective. 120 dead. The medical system has matured.", type: "crisis" },
  { year: 238, gen: 9,  title: "Cellulose Breakthrough",   desc: "First synthetic meat from hydroponic cellulose. Protein crisis averted. Morale jumps.", type: "achievement" },
  { year: 255, gen: 10, title: "The Great Debate",         desc: "Should they slow the ship down? A political movement argues for extending the journey to explore intermediate systems.", type: "conflict" },
  { year: 265, gen: 10, title: "Youth Uprising",           desc: "Generation 10 rejects the old generation's reverence for Earth. 'We are not colonists. We are the people of the ship.'", type: "cultural" },
  { year: 283, gen: 11, title: "Energy Reserve Warning",   desc: "Fusion fuel reserves dip below 40%. Strict rationing enacted. Non-essential systems powered down.", type: "crisis" },
  { year: 292, gen: 11, title: "Star Sighted",             desc: "The destination star is visible through the main telescope as a disc, not a point. The journey feels real for the first time in decades.", type: "milestone" },
  { year: 310, gen: 12, title: "Habitat vs Engine War",    desc: "A civil conflict between the Habitat and Engineering sections. A dispute over resource allocation turns violent. 90 dead.", type: "catastrophe" },
  { year: 320, gen: 12, title: "Ceasefire & Accord",       desc: "The Ship Accord is signed. A new governance structure divides authority between all sections equally.", type: "recovery" },
  { year: 338, gen: 13, title: "First Detailed Scan",      desc: "The destination system is close enough for spectral analysis. Two potentially habitable moons detected.", type: "milestone" },
  { year: 348, gen: 13, title: "Destination Fever",        desc: "A generational excitement — for the first time, arrival seems real. Birth rate spikes. Morale peaks.", type: "cultural" },
  { year: 365, gen: 14, title: "Structural Cascade Risk",  desc: "Multiple fatigue points detected in the main truss. Permanent repairs needed. Speed reduced 10%.", type: "crisis" },
  { year: 375, gen: 14, title: "The Ancestors Rediscovered", desc: "A data archive is found containing original video messages from Earth's builders. The ship weeps together.", type: "achievement" },
  { year: 388, gen: 15, title: "Braking Burn Commands",    desc: "The deceleration program is initiated. The ship begins slowing for arrival. Everyone feels the thrust.", type: "milestone" },
  { year: 395, gen: 15, title: "Landing Preparations",     desc: "Selection begins for the ground team. The ship's population must decide who goes first. Tensions rise.", type: "conflict" },
  { year: 400, gen: 16, title: "Arrival",                  desc: "After 400 years, 16 generations, triumphs and catastrophes — the ship enters orbit. A new world awaits.", type: "milestone" },
];

// ── Simulation ──
function simulate() {
  const frames = [];
  const YEAR_COUNT = 400;
  const START_POP = 2000;

  let pop = START_POP;
  let resources = 100;
  let integrity = 100;
  let morale = 80;
  let culturalDrift = 0;
  let knowledge = 100;

  // Track events that have fired
  let eventIdx = 0;

  for (let year = 0; year <= YEAR_COUNT; year++) {
    const generation = Math.min(16, Math.floor(year / 25) + 1);

    // ── Population dynamics ──
    const baseGrowthRate = 0.015; // 1.5% ideal
    const resourcePenalty = Math.max(0, (30 - resources) / 30);
    const moralePenalty = Math.max(0, (30 - morale) / 30);
    const integrityPenalty = Math.max(0, (15 - integrity) / 15);

    const effectiveGrowth = baseGrowthRate * (1 - resourcePenalty * 0.7 - moralePenalty * 0.3);
    const deathRate = 0.008 + resourcePenalty * 0.04 + moralePenalty * 0.03 + integrityPenalty * 0.01;

    let births = Math.round(pop * Math.max(0, effectiveGrowth));
    let deaths = Math.round(pop * deathRate);

    // Events override
    if (year === 105) { // Great Plague — 30% die
      deaths = Math.round(pop * 0.3);
    }
    if (year === 228) { // Second Plague
      deaths = Math.round(pop * 0.08);
    }
    if (year >= 112 && year <= 115) { // Recovery years — extra births
      births = Math.round(pop * 0.025);
    }
    if (year >= 348 && year <= 352) { // Destination fever — baby boom
      births = Math.round(pop * 0.035);
    }
    if (year === 310) { // Civil war
      deaths += 90;
    }
    if (year === 52) { // Mutiny
      deaths += 14;
    }
    if (year === 88) { // Fire
      deaths += 23;
    }

    pop = Math.max(100, pop + births - deaths);

    // ── Resources ──
    const consumptionPerCapita = 0.00015 + (year > 283 ? 0.00012 : 0); // rationing after year 283
    let resourceUse = pop * consumptionPerCapita;
    
    // Special events
    if (year === 130) resourceUse -= 0.5; // Agrodome expansion
    if (year === 238) resourceUse -= 0.3; // Cellulose breakthrough
    if (year >= 283) resourceUse *= 0.7; // Rationing
    if (year >= 365) resourceUse *= 1.2; // Structural repairs consume resources

    resources = Math.min(100, Math.max(0, resources - resourceUse + 0.1));

    // ── Structural integrity ──
    const wearRate = 0.0004 + (pop / START_POP) * 0.0002;
    integrity = Math.max(0, integrity - wearRate);
    // Events that damage integrity
    if (year === 45) integrity -= 3;
    if (year === 88) integrity -= 3;
    if (year === 175) integrity -= 2;
    if (year === 365) integrity -= 5;
    // Repairs
    if (year >= 176 && year <= 177) integrity += 1;
    if (year >= 366 && year <= 370) integrity += 0.5;

    // ── Morale ──
    let moraleDelta = 0;
    if (resources < 25) moraleDelta -= 2;
    else if (resources > 60) moraleDelta += 0.5;
    if (integrity < 30) moraleDelta -= 1;
    // Events
    if (year === 105) moraleDelta -= 15;  // Plague
    if (year === 130) moraleDelta += 5;   // Agrodome
    if (year === 238) moraleDelta += 8;   // Cellulose breakthrough
    if (year === 292) moraleDelta += 10;  // Star sighted
    if (year === 310) moraleDelta -= 12;  // Civil war
    if (year === 338) moraleDelta += 8;   // Detailed scan
    if (year === 348) moraleDelta += 6;   // Destination fever
    if (year === 375) moraleDelta += 10;  // Ancestors rediscovered
    if (year === 112) moraleDelta += 5;   // Martial law lifted
    if (year === 320) moraleDelta += 6;   // Ceasefire

    // Generational reset effect
    if (year % 25 === 0 && year > 0) moraleDelta -= 2;

    morale = Math.min(100, Math.max(5, morale + moraleDelta * 0.3));

    // ── Cultural drift ──
    const genFactor = generation / 20;
    const driftRate = 0.3 + genFactor * 0.5 + (morale < 30 ? 0.5 : 0);
    culturalDrift = Math.min(100, culturalDrift + driftRate);
    // Big drift events
    if (year === 71) culturalDrift += 5;
    if (year === 148) culturalDrift += 4;
    if (year === 157) culturalDrift += 3;
    if (year === 210) culturalDrift += 5;
    if (year === 265) culturalDrift += 6;
    if (year === 348) culturalDrift += 3;

    // ── Knowledge retention ──
    const knowledgeDecay = 0.02 + (1 - morale/100) * 0.05;
    knowledge = Math.max(10, knowledge - knowledgeDecay);
    if (year === 192) knowledge = Math.min(100, knowledge + 15); // Archive created
    if (year === 375) knowledge = Math.min(100, knowledge + 10); // Ancestors rediscovered
    if (year === 105) knowledge -= 10; // Plague
    if (year === 310) knowledge -= 8;  // Civil war

    // ── Event this year? ──
    let currentEvent = null;
    if (eventIdx < EVENTS.length && EVENTS[eventIdx].year === year) {
      currentEvent = EVENTS[eventIdx];
      eventIdx++;
    }

    frames.push({
      year,
      generation,
      population: Math.round(pop),
      births,
      deaths,
      resource_level: Math.round(resources * 10) / 10,
      structural_integrity: Math.round(integrity * 10) / 10,
      morale: Math.round(morale * 10) / 10,
      cultural_drift: Math.round(culturalDrift * 10) / 10,
      knowledge_retention: Math.round(knowledge * 10) / 10,
      event: currentEvent,
    });
  }

  return { frames, events: EVENTS };
}

const { frames, events } = simulate();

export { frames as shipData, events as timelineEvents };
