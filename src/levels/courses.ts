import {
  AirBooster,
  BoostStrip,
  CourseDefinition,
  EnemyEntity,
  GlassWall,
  GrindRail,
  Hazard,
  Platform,
  PowerUpItem,
  PowerUpType,
  Shard,
  SpringPad,
} from '../types/game';

export const MAX_LEVEL = 500;

export function createSeededRng(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export const ENDLESS_COURSE: CourseDefinition = {
  id: 'endless-skyline',
  levelNumber: 0,
  title: 'Endless Run',
  subtitle: 'Infinite procedural skyline chase — speed climbs nonstop while worlds shift every 15s.',
  difficulty: 'Endless',
  baseSpeed: 375,
  timeLimitSec: 0,
  goldTimeSec: 1000,
  silverTimeSec: 500,
  isEndless: true,
  fallLimitY: 920,
  startX: 120,
  startY: 420,
  finishX: 9999999,
  finishY: 480,
  theme: {
    name: 'Amber Dusk',
    skyTop: '#1E293B',
    skyBottom: '#FDBA74',
    sunColor: '#FB923C',
    farCity: '#475569',
    midCity: '#334155',
    buildingFill: '#111827',
    buildingStroke: '#030712',
    ledgeHighlight: '#F97316',
    weather: 'wind',
  },
  platforms: [
    { id: 'e-start', x: 0, y: 480, w: 1120, h: 460, kind: 'building', accentEdge: 'top', prop: 'antenna' },
    { id: 'e-start-box', x: 690, y: 416, w: 74, h: 64, kind: 'box', accentEdge: 'top' },
  ],
  rails: [
    { id: 'e-gl0', x1: 890, y1: 352, x2: 1155, y2: 352, kind: 'glider' },
  ],
  springs: [],
  boosts: [],
  airBoosters: [],
  glassWalls: [
    { id: 'e-gw0', x: 390, y: 285, w: 20, h: 195 },
  ],
  hazards: [],
  checkpoints: [],
  shards: [
    { id: 'e-sh0', x: 727, y: 378 },
    { id: 'e-sh1', x: 1020, y: 382 },
  ],
  powerUps: [],
  enemies: [],
};

export const TUTORIAL_COURSE: CourseDefinition = {
  ...ENDLESS_COURSE,
  id: 'tutorial-guide',
  levelNumber: 0,
  title: 'Runner Guide',
  subtitle: 'Quick rooftop warm-up — swipe up to jump, air-vault hazards, and swipe down to slide.',
  baseSpeed: 355,
  isEndless: true,
  finishX: 9999999,
  finishY: 480,
  platforms: [
    { id: 'tut-start', x: 0, y: 480, w: 1850, h: 460, kind: 'building', accentEdge: 'top', prop: 'antenna' },
    { id: 'tut-box', x: 450, y: 416, w: 72, h: 64, kind: 'box', accentEdge: 'top' },
    { id: 'tut-ov', x: 1260, y: 260, w: 165, h: 184, kind: 'overhead', accentEdge: 'none' },
  ],
  rails: [],
  springs: [],
  boosts: [],
  airBoosters: [],
  glassWalls: [],
  hazards: [
    { id: 'tut-hg', x: 800, y: 468, w: 130, h: 12, kind: 'hotground' },
  ],
  checkpoints: [],
  shards: [
    { id: 'tut-sh1', x: 486, y: 378 },
    { id: 'tut-sh2', x: 875, y: 345 },
    { id: 'tut-sh3', x: 1342, y: 460 },
  ],
  powerUps: [],
  enemies: [],
};

export interface EndlessChunkResult {
  nextX: number;
  nextY: number;
  pattern: number;
  platforms: Platform[];
  rails: GrindRail[];
  springs: SpringPad[];
  boosts: BoostStrip[];
  airBoosters: AirBooster[];
  glassWalls: GlassWall[];
  hazards: Hazard[];
  shards: Shard[];
  powerUps: PowerUpItem[];
  enemies: EnemyEntity[];
}

export function generateEndlessChunk(
  startX: number,
  prevY: number,
  chunkIndex: number,
  rng: () => number = Math.random,
  difficultyOverride?: number,
  prevPattern?: number
): EndlessChunkResult {
  const platforms: Platform[] = [];
  const rails: GrindRail[] = [];
  const springs: SpringPad[] = [];
  const boosts: BoostStrip[] = [];
  const airBoosters: AirBooster[] = [];
  const glassWalls: GlassWall[] = [];
  const hazards: Hazard[] = [];
  const shards: Shard[] = [];
  const powerUps: PowerUpItem[] = [];
  const enemies: EnemyEntity[] = [];

  let pattern: number;
  if (difficultyOverride === undefined && chunkIndex === 1) {
    pattern = 7;
  } else if (difficultyOverride === undefined && chunkIndex === 2) {
    pattern = 9;
  } else if (difficultyOverride === undefined && chunkIndex === 3) {
    pattern = 8;
  } else if (difficultyOverride === undefined && chunkIndex === 4) {
    pattern = 10;
  } else {
    pattern = Math.floor(rng() * 12);
    if (prevPattern !== undefined && pattern === prevPattern) {
      pattern = (pattern + 1 + Math.floor(rng() * 10)) % 12;
    }
  }

  const clampY = (y: number) => Math.max(240, Math.min(495, y));
  const props: Platform['prop'][] = ['antenna', 'hvac', 'watertower', undefined];
  const pickProp = () => props[Math.floor(rng() * props.length)];
  const powerTypes: PowerUpType[] = ['surge', 'shield', 'magnet'];
  const pickPower = (_idx: number): PowerUpType => powerTypes[Math.floor(rng() * powerTypes.length)];
  const pickGlassH = (base: number) => base + Math.round((rng() - 0.5) * 28);

  // Smooth progressive difficulty scaling
  const ramp =
    difficultyOverride !== undefined
      ? Math.min(1, difficultyOverride * 0.65 + chunkIndex * 0.015)
      : Math.min(1, chunkIndex / 65);
  let curX = startX;
  let curY = prevY;

  if (pattern === 0) {
    // Pattern 0: Clean Slide-Under Air Duct + White Ground Boost Exit
    const gap = Math.round(125 + ramp * 55);
    const y = clampY(curY + (rng() * 44 - 22));
    const w = Math.round(740 - ramp * 40 + rng() * 90);
    platforms.push({ id: `ec-${chunkIndex}-p1`, x: curX + gap, y, w, h: 520, kind: 'building', accentEdge: 'top', prop: pickProp() });
    platforms.push({ id: `ec-${chunkIndex}-ov`, x: curX + gap + 210, y: y - 224, w: 155, h: 180, kind: 'overhead', accentEdge: 'none' });
    boosts.push({ id: `ec-${chunkIndex}-b`, x: curX + gap + Math.round(w * 0.72), y: y - 6, w: 130, h: 6 });
    shards.push({ id: `ec-${chunkIndex}-s1`, x: curX + gap + 288, y: y - 24 });
    curX = curX + gap + w;
    curY = y;
  } else if (pattern === 1) {
    // Pattern 1: Long Smooth Bar Line Glider or Grind Rail across Open Skyline
    const gap1 = Math.round(120 + ramp * 45);
    const y1 = clampY(curY - 10);
    platforms.push({ id: `ec-${chunkIndex}-p1`, x: curX + gap1, y: y1, w: 380, h: 540, kind: 'building', accentEdge: 'top' });
    const railStartX = curX + gap1 + 335;
    const railEndX = railStartX + 510 + Math.round(ramp * 60);
    const y2 = clampY(y1 + 32);
    const isGlider = chunkIndex % 2 === 1;
    const lineOffset = isGlider ? -118 : -52;
    rails.push({
      id: `ec-${chunkIndex}-r1`,
      x1: railStartX,
      y1: y1 + lineOffset,
      x2: railEndX,
      y2: y2 + lineOffset,
      kind: isGlider ? 'glider' : 'rail',
    });
    shards.push(
      { id: `ec-${chunkIndex}-s1`, x: Math.round(railStartX + (railEndX - railStartX) * 0.38), y: (y1 + y2) * 0.5 + (isGlider ? -76 : -84) },
      { id: `ec-${chunkIndex}-s2`, x: Math.round(railStartX + (railEndX - railStartX) * 0.68), y: (y1 + y2) * 0.5 + (isGlider ? -76 : -84) }
    );
    platforms.push({ id: `ec-${chunkIndex}-p2`, x: railEndX + 55, y: y2, w: 580, h: 540, kind: 'building', accentEdge: 'top', prop: pickProp() });
    if (chunkIndex % 3 === 0) {
      powerUps.push({ id: `ec-${chunkIndex}-pu`, x: railEndX + 310, y: y2 - 48, kind: pickPower(1) });
    }
    curX = railEndX + 55 + 580;
    curY = y2;
  } else if (pattern === 2) {
    // Pattern 2: Spring Ascent to Wide High Skyline Roof + Single Breakable Glass Pane
    const gap1 = Math.round(125 + ramp * 45);
    const y1 = clampY(curY + 30);
    platforms.push({ id: `ec-${chunkIndex}-p1`, x: curX + gap1, y: y1, w: 360, h: 520, kind: 'building', accentEdge: 'top' });
    springs.push({ id: `ec-${chunkIndex}-sp`, x: curX + gap1 + 195, y: y1 - 16, w: 80, h: 16, power: 980 });
    const y2 = clampY(y1 - 140);
    const p2X = curX + gap1 + 385;
    platforms.push({ id: `ec-${chunkIndex}-p2`, x: p2X, y: y2, w: 660, h: 640, kind: 'building', accentEdge: 'top', prop: pickProp() });
    const gwH2 = pickGlassH(205);
    glassWalls.push({ id: `ec-${chunkIndex}-gw1`, x: p2X + 310, y: y2 - gwH2, w: 20, h: gwH2 });
    shards.push({ id: `ec-${chunkIndex}-s1`, x: curX + gap1 + 335, y: y2 - 64 });
    curX = p2X + 660;
    curY = y2;
  } else if (pattern === 3) {
    // Pattern 3: Twin Sky Bridges into Open Rooftop with Spaced Hotground Stretch
    const gap1 = Math.round(130 + ramp * 45);
    const y1 = clampY(curY - 14);
    const bw = Math.round(265 - ramp * 25);
    platforms.push({ id: `ec-${chunkIndex}-b1`, x: curX + gap1, y: y1, w: bw, h: 30, kind: 'bridge', accentEdge: 'top' });
    const y2 = clampY(y1 - 14);
    platforms.push({ id: `ec-${chunkIndex}-b2`, x: curX + gap1 + bw + gap1, y: y2, w: bw, h: 30, kind: 'bridge', accentEdge: 'top' });
    const y3 = clampY(y2 + 24);
    const landX = curX + gap1 + (bw + gap1) * 2;
    platforms.push({ id: `ec-${chunkIndex}-p3`, x: landX, y: y3, w: 620, h: 540, kind: 'building', accentEdge: 'top', prop: pickProp() });
    hazards.push({ id: `ec-${chunkIndex}-h`, x: landX + 260, y: y3 - 12, w: 96, h: 12, kind: 'hotground' });
    shards.push(
      { id: `ec-${chunkIndex}-s1`, x: curX + gap1 + bw + Math.round(gap1 * 0.5), y: y2 - 52 },
      { id: `ec-${chunkIndex}-s2`, x: landX + 308, y: y3 - 68 }
    );
    curX = landX + 620;
    curY = y3;
  } else if (pattern === 4) {
    // Pattern 4: Gliding Sky Bridge into Open Runway with Single Sentry Patrol
    const gap1 = Math.round(125 + ramp * 45);
    const y1 = clampY(curY);
    platforms.push({
      id: `ec-${chunkIndex}-m1`,
      x: curX + gap1 + 25,
      y: y1,
      w: 245,
      h: 28,
      kind: 'bridge',
      accentEdge: 'top',
      moveAxis: 'x',
      moveRange: 58,
      moveSpeed: 1.25 + ramp * 0.4,
      movePhase: chunkIndex,
    });
    const y2 = clampY(y1 - 12);
    const p2X = curX + gap1 + 400;
    platforms.push({ id: `ec-${chunkIndex}-p2`, x: p2X, y: y2, w: 680, h: 540, kind: 'building', accentEdge: 'top', prop: pickProp() });
    enemies.push({
      id: `ec-${chunkIndex}-en1`,
      x: p2X + 365,
      y: y2 - 52,
      w: 28,
      h: 52,
      kind: 'sentry',
      baseX: p2X + 365,
      patrolRange: 26,
      phase: chunkIndex * 0.7,
    });
    shards.push({ id: `ec-${chunkIndex}-s1`, x: curX + gap1 + 145, y: y1 - 52 });
    if (chunkIndex % 2 === 0) {
      powerUps.push({ id: `ec-${chunkIndex}-pu`, x: p2X + 540, y: y2 - 52, kind: pickPower(0) });
    }
    curX = p2X + 680;
    curY = y2;
  } else if (pattern === 5) {
    // Pattern 5: Rhythmic Curved Stepping Boxes across Skyline Gap (clean, unobstructed)
    const gap1 = Math.round(120 + ramp * 35);
    const boxSize = Math.round(96 - ramp * 8);
    const boxGap = Math.round(125 + ramp * 35);
    const y1 = clampY(curY - 10);
    const y2 = clampY(y1 - 16);
    const bx1 = curX + gap1;
    const bx2 = bx1 + boxSize + boxGap;
    const bx3 = bx2 + boxSize + boxGap;
    platforms.push(
      { id: `ec-${chunkIndex}-bx1`, x: bx1, y: y1, w: boxSize, h: boxSize, kind: 'box', accentEdge: 'top' },
      { id: `ec-${chunkIndex}-bx2`, x: bx2, y: y2, w: boxSize, h: boxSize, kind: 'box', accentEdge: 'top' },
      { id: `ec-${chunkIndex}-bx3`, x: bx3, y: y1, w: boxSize, h: boxSize, kind: 'box', accentEdge: 'top' }
    );
    shards.push(
      { id: `ec-${chunkIndex}-bxs1`, x: bx1 + Math.round(boxSize / 2), y: y1 - 36 },
      { id: `ec-${chunkIndex}-bxs2`, x: bx2 + Math.round(boxSize / 2), y: y2 - 36 }
    );
    const landX = bx3 + boxSize + 135;
    platforms.push({ id: `ec-${chunkIndex}-p2`, x: landX, y: y1 + 12, w: 540, h: 540, kind: 'building', accentEdge: 'top', prop: pickProp() });
    if (chunkIndex % 3 === 1) {
      powerUps.push({ id: `ec-${chunkIndex}-pu`, x: landX + 260, y: y1 - 40, kind: pickPower(2) });
    }
    curX = landX + 540;
    curY = y1 + 12;
  } else if (pattern === 6) {
    // Pattern 6: Hot Ground Stretch Spanned Cleanly by an Overhead Bar Line Glider
    const gap1 = Math.round(125 + ramp * 40);
    const y1 = clampY(curY + (rng() * 28 - 14));
    const roofW = 840;
    const roofX = curX + gap1;
    platforms.push({
      id: `ec-${chunkIndex}-hgp`,
      x: roofX,
      y: y1,
      w: roofW,
      h: 540,
      kind: 'building',
      accentEdge: 'top',
      prop: pickProp(),
    });
    hazards.push({
      id: `ec-${chunkIndex}-hg1`,
      x: roofX + 200,
      y: y1 - 12,
      w: 320,
      h: 12,
      kind: 'hotground',
    });
    rails.push({
      id: `ec-${chunkIndex}-hggl`,
      x1: roofX + 145,
      y1: y1 - 132,
      x2: roofX + 555,
      y2: y1 - 132,
      kind: 'glider',
    });
    shards.push(
      { id: `ec-${chunkIndex}-hgs1`, x: roofX + 290, y: y1 - 92 },
      { id: `ec-${chunkIndex}-hgs2`, x: roofX + 430, y: y1 - 92 }
    );
    curX = roofX + roofW;
    curY = y1;
  } else if (pattern === 7) {
    // Pattern 7: Twin Overhead Bar Line Gliders linked smoothly by a Mid-Air Booster
    const gap1 = Math.round(115 + ramp * 35);
    const y1 = clampY(curY - 8);
    const roof1X = curX + gap1;
    platforms.push({ id: `ec-${chunkIndex}-p1`, x: roof1X, y: y1, w: 320, h: 540, kind: 'building', accentEdge: 'top', prop: pickProp() });

    const gl1X1 = roof1X + 205;
    const gl1X2 = gl1X1 + 380;
    const gl1Y = y1 - 118;
    rails.push({ id: `ec-${chunkIndex}-gl1`, x1: gl1X1, y1: gl1Y, x2: gl1X2, y2: gl1Y - 10, kind: 'glider' });

    const boostX = gl1X2 + 56;
    const boostY = gl1Y - 8;
    airBoosters.push({ id: `ec-${chunkIndex}-ab1`, x: boostX, y: boostY, radius: 36, dir: 'up-forward' });

    const gl2X1 = boostX + 88;
    const gl2X2 = gl2X1 + 370;
    const gl2Y = clampY(y1 - 30) - 120;
    rails.push({ id: `ec-${chunkIndex}-gl2`, x1: gl2X1, y1: gl2Y, x2: gl2X2, y2: gl2Y + 12, kind: 'glider' });

    const landY = clampY(y1 - 16);
    const landX = gl2X1 + 65;
    platforms.push({ id: `ec-${chunkIndex}-p2`, x: landX, y: landY, w: 580, h: 540, kind: 'building', accentEdge: 'top', prop: pickProp() });

    shards.push(
      { id: `ec-${chunkIndex}-s1`, x: (gl1X1 + gl1X2) * 0.5, y: gl1Y + 26 },
      { id: `ec-${chunkIndex}-s2`, x: (gl2X1 + gl2X2) * 0.5, y: gl2Y + 26 }
    );
    if (chunkIndex % 2 === 1) {
      powerUps.push({ id: `ec-${chunkIndex}-pu`, x: boostX + 44, y: boostY - 40, kind: pickPower(0) });
    }

    curX = landX + 580;
    curY = landY;
  } else if (pattern === 8) {
    // Pattern 8: Smooth Aerial Jet Highway over Skyline Gap + White Boost Landing
    const gap1 = Math.round(120 + ramp * 35);
    const y1 = clampY(curY);
    const roof1X = curX + gap1;
    platforms.push({ id: `ec-${chunkIndex}-p1`, x: roof1X, y: y1, w: 300, h: 540, kind: 'building', accentEdge: 'top' });
    springs.push({ id: `ec-${chunkIndex}-sp`, x: roof1X + 195, y: y1 - 16, w: 76, h: 16, power: 920 });

    const ab1X = roof1X + 340;
    const ab1Y = y1 - 114;
    const ab2X = ab1X + 275;
    const ab2Y = y1 - 135;

    airBoosters.push(
      { id: `ec-${chunkIndex}-ab1`, x: ab1X, y: ab1Y, radius: 36, dir: 'up-forward' },
      { id: `ec-${chunkIndex}-ab2`, x: ab2X, y: ab2Y, radius: 36, dir: 'up-forward' }
    );

    // Clean safety lower bridge below the aerial path
    platforms.push({ id: `ec-${chunkIndex}-sb1`, x: roof1X + 410, y: clampY(y1 + 18), w: 250, h: 28, kind: 'bridge', accentEdge: 'top' });

    shards.push({ id: `ec-${chunkIndex}-s1`, x: ab1X + 138, y: ab1Y - 38 });

    const landX = ab2X + 150;
    const landY = clampY(y1 - 16);
    platforms.push({ id: `ec-${chunkIndex}-p2`, x: landX, y: landY, w: 560, h: 540, kind: 'building', accentEdge: 'top', prop: pickProp() });
    boosts.push({ id: `ec-${chunkIndex}-bs`, x: landX + 240, y: landY - 6, w: 130, h: 6 });
    curX = landX + 560;
    curY = landY;
  } else if (pattern === 9) {
    // Pattern 9: Sleek Skyscraper Glass Corridor — spaced tall walls of glass panes
    const gap1 = Math.round(120 + ramp * 35);
    const y1 = clampY(curY - 8);
    const hallX = curX + gap1;
    const hallW = 940;
    platforms.push({ id: `ec-${chunkIndex}-p1`, x: hallX, y: y1, w: hallW, h: 560, kind: 'building', accentEdge: 'top', prop: pickProp() });
    platforms.push({ id: `ec-${chunkIndex}-canopy`, x: hallX + 140, y: y1 - 255, w: 660, h: 28, kind: 'bridge', accentEdge: 'none' });

    const gw1X = hallX + 280;
    const gw2X = hallX + 640;
    glassWalls.push(
      { id: `ec-${chunkIndex}-gw1`, x: gw1X, y: y1 - 227, w: 22, h: 227 },
      { id: `ec-${chunkIndex}-gw2`, x: gw2X, y: y1 - 227, w: 22, h: 227 }
    );

    shards.push({ id: `ec-${chunkIndex}-s1`, x: hallX + 460, y: y1 - 42 });
    if (chunkIndex % 2 === 0) {
      powerUps.push({ id: `ec-${chunkIndex}-pu`, x: hallX + 800, y: y1 - 52, kind: pickPower(1) });
    }

    curX = hallX + hallW;
    curY = y1;
  } else if (pattern === 10) {
    // Pattern 10: Very Big Passable Grounded Tank Building with Giant Untouchable Glass View Hole
    const gap1 = Math.round(120 + ramp * 30);
    const y1 = clampY(curY);
    const baseX = curX + gap1;
    const baseW = 1320;
    platforms.push({
      id: `ec-${chunkIndex}-p1`,
      x: baseX,
      y: y1,
      w: baseW,
      h: 560,
      kind: 'building',
      accentEdge: 'top',
      prop: 'antenna',
    });

    // Optional high air booster to vault onto the Tank Building roof while ground path stays clear
    airBoosters.push({ id: `ec-${chunkIndex}-ab1`, x: baseX + 215, y: y1 - 158, radius: 36, dir: 'up-forward', powerVy: -760 });

    const tankX = baseX + 310;
    const tankW = 720;
    const tankH = 242;
    const tankY = y1 - tankH;
    platforms.push({
      id: `ec-${chunkIndex}-tank`,
      x: tankX,
      y: tankY,
      w: tankW,
      h: tankH,
      kind: 'upperBuilding',
      accentEdge: 'top',
      tankViewHole: true,
      prop: 'hvac',
    });

    boosts.push({ id: `ec-${chunkIndex}-bs-in`, x: tankX + 180, y: y1 - 6, w: 140, h: 6 });
    shards.push(
      { id: `ec-${chunkIndex}-pass1`, x: tankX + 460, y: y1 - 36 },
      { id: `ec-${chunkIndex}-ubs2`, x: tankX + 360, y: tankY - 40 }
    );
    if (chunkIndex % 2 === 0) {
      powerUps.push({ id: `ec-${chunkIndex}-pu`, x: tankX + 540, y: tankY - 52, kind: pickPower(0) });
    }

    curX = baseX + baseW;
    curY = y1;
  } else {
    // Pattern 11: Colossal Passable Grounded Tank Citadel with Clean Glider or Ground Flow
    const gap1 = Math.round(120 + ramp * 35);
    const y1 = clampY(curY);
    const baseX = curX + gap1;
    const baseW = 1420;
    platforms.push({
      id: `ec-${chunkIndex}-p1`,
      x: baseX,
      y: y1,
      w: baseW,
      h: 560,
      kind: 'building',
      accentEdge: 'top',
      prop: 'antenna',
    });

    airBoosters.push({ id: `ec-${chunkIndex}-ab1`, x: baseX + 215, y: y1 - 162, radius: 36, dir: 'up-forward', powerVy: -780 });

    const tankX = baseX + 310;
    const tankW = 800;
    const tankH = 264;
    const tankY = y1 - tankH;
    platforms.push({
      id: `ec-${chunkIndex}-tank`,
      x: tankX,
      y: tankY,
      w: tankW,
      h: tankH,
      kind: 'upperBuilding',
      accentEdge: 'top',
      tankViewHole: true,
      prop: 'watertower',
    });

    glassWalls.push({ id: `ec-${chunkIndex}-gw1`, x: tankX + 310, y: tankY - 195, w: 20, h: 195 });
    rails.push({
      id: `ec-${chunkIndex}-gl1`,
      x1: tankX + 470,
      y1: tankY - 115,
      x2: tankX + tankW + 70,
      y2: tankY - 115,
      kind: 'glider',
    });
    boosts.push({ id: `ec-${chunkIndex}-bs`, x: baseX + baseW - 185, y: y1 - 6, w: 130, h: 6 });
    shards.push(
      { id: `ec-${chunkIndex}-pass1`, x: tankX + 430, y: y1 - 36 },
      { id: `ec-${chunkIndex}-s2`, x: tankX + 610, y: tankY - 76 }
    );

    curX = baseX + baseW;
    curY = y1;
  }

  return { nextX: curX, nextY: curY, pattern, platforms, rails, springs, boosts, airBoosters, glassWalls, hazards, shards, powerUps, enemies };
}

export function buildLevelCourse(levelNumber: number): CourseDefinition {
  const level = Math.max(1, Math.min(MAX_LEVEL, Math.round(levelNumber)));
  const rng = createSeededRng((level * 2654435761 + 1013904223) >>> 0);
  const difficultyProgress = (level - 1) / (MAX_LEVEL - 1);
  const baseSpeed = Math.round(355 + Math.min(125, (level - 1) * 0.25));
  const chunkCount = Math.min(38, 18 + Math.floor((level - 1) / 25));
  const tier =
    level <= 50
      ? 'Rookie'
      : level <= 150
      ? 'Runner'
      : level <= 300
      ? 'Pro'
      : level <= 425
      ? 'Elite'
      : 'Apex';

  const platforms: Platform[] = ENDLESS_COURSE.platforms.map((p) => ({ ...p }));
  const rails: GrindRail[] = ENDLESS_COURSE.rails.map((r) => ({ ...r }));
  const springs: SpringPad[] = ENDLESS_COURSE.springs.map((s) => ({ ...s }));
  const boosts: BoostStrip[] = ENDLESS_COURSE.boosts.map((b) => ({ ...b }));
  const airBoosters: AirBooster[] = (ENDLESS_COURSE.airBoosters ?? []).map((ab) => ({ ...ab }));
  const glassWalls: GlassWall[] = (ENDLESS_COURSE.glassWalls ?? []).map((gw) => ({ ...gw }));
  const hazards: Hazard[] = ENDLESS_COURSE.hazards.map((h) => ({ ...h }));
  const shards: Shard[] = ENDLESS_COURSE.shards.map((s) => ({ ...s }));
  const powerUps: PowerUpItem[] = (ENDLESS_COURSE.powerUps ?? []).map((pu) => ({ ...pu }));
  const enemies: EnemyEntity[] = (ENDLESS_COURSE.enemies ?? []).map((en) => ({ ...en }));

  let tailX = 1120;
  let tailY = 480;
  let prevPattern: number | undefined;

  for (let i = 1; i <= chunkCount; i++) {
    const chunk = generateEndlessChunk(
      tailX,
      tailY,
      i,
      rng,
      level === 1 && i <= 4 ? undefined : difficultyProgress,
      prevPattern
    );
    platforms.push(...chunk.platforms);
    rails.push(...chunk.rails);
    springs.push(...chunk.springs);
    boosts.push(...chunk.boosts);
    airBoosters.push(...chunk.airBoosters);
    glassWalls.push(...chunk.glassWalls);
    hazards.push(...chunk.hazards);
    shards.push(...chunk.shards);
    powerUps.push(...chunk.powerUps);
    enemies.push(...chunk.enemies);
    tailX = chunk.nextX;
    tailY = chunk.nextY;
    prevPattern = chunk.pattern;
  }

  // Finish Rooftop & Finish Portal Gate
  const finishPlatX = tailX + 125;
  const finishPlatY = Math.max(240, Math.min(500, tailY));
  const finishPlatW = 600;
  platforms.push({
    id: `lvl-${level}-finish-roof`,
    x: finishPlatX,
    y: finishPlatY,
    w: finishPlatW,
    h: 560,
    kind: 'building',
    accentEdge: 'top',
    prop: 'antenna',
  });

  const finishX = finishPlatX + 240;
  const finishY = finishPlatY;

  return {
    id: `level-${level}`,
    levelNumber: level,
    title: `Level ${level}`,
    subtitle: `Stage ${level} of ${MAX_LEVEL} · Outrun the phantom to the finish gate`,
    difficulty: tier,
    baseSpeed,
    timeLimitSec: 0,
    goldTimeSec: 1000,
    silverTimeSec: 500,
    isEndless: false,
    fallLimitY: 920,
    startX: 120,
    startY: 420,
    finishX,
    finishY,
    theme: ENDLESS_COURSE.theme,
    platforms,
    rails,
    springs,
    boosts,
    airBoosters,
    glassWalls,
    hazards,
    checkpoints: [],
    shards,
    powerUps,
    enemies,
  };
}

