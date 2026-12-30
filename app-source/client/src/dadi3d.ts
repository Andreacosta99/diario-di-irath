/* Dadi 3D con fisica reale sopra la scheda (2026-12-29).
   - Overlay trasparente ancorato ai bordi visibili della pagina/scheda
     (elemento <main>): i dadi rimbalzano sulle pareti interne e non
     possono uscire dalla scheda, su telefono, tablet e PC.
   - Dadi neri più grandi e definiti, numeri bianchi incisi nelle facce,
     pattern draconico a scaglie con linee morbide.
   - Il risultato NON è deciso prima: è la faccia che resta sopra quando
     il dado si ferma (per il d4 il numero all'apice, come quello vero;
     il d100 si tira come decine + unità).
   - Nessuna libreria esterna: WebGL e fisica propri, così funziona anche
     offline nella web app. Se WebGL non è disponibile o l'utente preferisce
     meno movimento, restituisce null e chi chiama usa il tiro immediato
     con gli stessi alert di sempre. */

export type DiceSpec = { sides: number; count: number };

type Vec3 = [number, number, number];
type Quat = [number, number, number, number];

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
/* Casualità vera a ogni lancio: entropia da crypto.getRandomValues
   (nessun seme fisso, nessuna sequenza ripetuta); ripiego Math.random. */
const entropyPool = new Uint32Array(64);
let entropyAt = entropyPool.length;
function rand01(): number {
  try {
    if (typeof crypto !== "undefined" && crypto.getRandomValues) {
      if (entropyAt >= entropyPool.length) {
        crypto.getRandomValues(entropyPool);
        entropyAt = 0;
      }
      return (entropyPool[entropyAt++] ?? 0) / 4294967296;
    }
  } catch { /* ripiego sotto */ }
  return Math.random();
}
const rand = (lo: number, hi: number) => lo + rand01() * (hi - lo);

/* ---------------- vettori e quaternioni ---------------- */
const vAdd = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const vSub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const vScale = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];
const vDot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vCross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const vLen = (a: Vec3) => Math.hypot(a[0], a[1], a[2]) || 1;
const vNorm = (a: Vec3): Vec3 => vScale(a, 1 / vLen(a));

const qMul = (a: Quat, b: Quat): Quat => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
const qNorm = (q: Quat): Quat => {
  const l = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
  return [q[0] / l, q[1] / l, q[2] / l, q[3] / l];
};
function qRotate(q: Quat, v: Vec3): Vec3 {
  const [x, y, z, w] = q;
  const uv = vCross([x, y, z], v);
  const uuv = vCross([x, y, z], uv);
  return vAdd(v, vAdd(vScale(uv, 2 * w), vScale(uuv, 2)));
}
function qFromAxisAngle(axis: Vec3, angle: number): Quat {
  const s = Math.sin(angle / 2);
  const a = vNorm(axis);
  return [a[0] * s, a[1] * s, a[2] * s, Math.cos(angle / 2)];
}
function qFromTo(from: Vec3, to: Vec3): Quat {
  const f = vNorm(from);
  const t = vNorm(to);
  const d = clamp(vDot(f, t), -1, 1);
  if (d > 0.99999) return [0, 0, 0, 1];
  if (d < -0.99999) {
    const axis = Math.abs(f[0]) < 0.9 ? vCross(f, [1, 0, 0]) : vCross(f, [0, 0, 1]);
    return qFromAxisAngle(axis, Math.PI);
  }
  const axis = vCross(f, t);
  return qNorm([axis[0], axis[1], axis[2], 1 + d]);
}
function qSlerp(a: Quat, b: Quat, t: number): Quat {
  let [bx, by, bz, bw] = b;
  let dot = a[0] * bx + a[1] * by + a[2] * bz + a[3] * bw;
  if (dot < 0) {
    bx = -bx; by = -by; bz = -bz; bw = -bw; dot = -dot;
  }
  if (dot > 0.9995) {
    return qNorm([
      a[0] + (bx - a[0]) * t,
      a[1] + (by - a[1]) * t,
      a[2] + (bz - a[2]) * t,
      a[3] + (bw - a[3]) * t,
    ]);
  }
  const theta = Math.acos(clamp(dot, -1, 1));
  const sin = Math.sin(theta) || 1;
  const wa = Math.sin((1 - t) * theta) / sin;
  const wb = Math.sin(t * theta) / sin;
  return [
    a[0] * wa + bx * wb,
    a[1] * wa + by * wb,
    a[2] * wa + bz * wb,
    a[3] * wa + bw * wb,
  ];
}
function randomQuat(): Quat {
  const u1 = rand01();
  const u2 = rand01() * Math.PI * 2;
  const u3 = rand01() * Math.PI * 2;
  const a = Math.sqrt(1 - u1);
  const b = Math.sqrt(u1);
  return [a * Math.sin(u2), a * Math.cos(u2), b * Math.sin(u3), b * Math.cos(u3)];
}

/* ---------------- geometrie dei dadi ---------------- */
type Face = {
  normal: Vec3;
  verts: number[];
  uAxis: Vec3;
  vAxis: Vec3;
  value: number;
  label: string;
};
type DieGeometry = {
  sides: number;
  vertices: Vec3[];
  faces: Face[];
  /** Solo d4: valore scritto a ogni vertice (si legge quello all'apice). */
  vertexValues: number[];
};

const PHI = (1 + Math.sqrt(5)) / 2;

function baseVertices(sides: number): Vec3[] {
  const raw: Vec3[] = [];
  if (sides === 4) {
    raw.push([1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]);
  } else if (sides === 6) {
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) raw.push([x, y, z]);
  } else if (sides === 8) {
    raw.push([1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]);
  } else if (sides === 12) {
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) raw.push([x, y, z]);
    for (const s1 of [-1, 1]) for (const s2 of [-1, 1]) {
      raw.push([0, s1 * PHI, s2 / PHI]);
      raw.push([s1 / PHI, 0, s2 * PHI]);
      raw.push([s2 * PHI, s1 / PHI, 0]);
    }
  } else if (sides === 20) {
    for (const s1 of [-1, 1]) for (const s2 of [-1, 1]) {
      raw.push([0, s1, s2 * PHI]);
      raw.push([s1, s2 * PHI, 0]);
      raw.push([s2 * PHI, 0, s1]);
    }
  } else if (sides === 10) {
    // Trapezoedro pentagonale vero: due apici e anello di 10 vertici
    // alternati, con le proporzioni del dado reale (altezza ~1,18x la
    // larghezza) e facce ad aquilone perfettamente piane: con apice
    // A=1,18 e anello r=1, y=+-0,1246 le 4 punte di ogni faccia sono
    // complanari. La normalizzazione uniforme qui sotto conserva la forma.
    raw.push([0, 1.18, 0], [0, -1.18, 0]);
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5;
      raw.push([Math.cos(a), i % 2 === 0 ? 0.1246 : -0.1246, Math.sin(a)]);
    }
  }
  // Scala uniforme (raggio circoscritto = 1): mai normalizzare vertice per
  // vertice, schiaccerebbe le forme non sferiche come il d10.
  const maxR = Math.max(...raw.map((v) => vLen(v)), 0.0001);
  return raw.map((v) => vScale(v, 1 / maxR));
}

function faceDirections(sides: number): Vec3[] {
  if (sides === 4) return baseVertices(4).map((v) => vScale(v, -1));
  if (sides === 6) return baseVertices(8);
  if (sides === 8) return baseVertices(6);
  if (sides === 12) return baseVertices(20);
  if (sides === 20) return baseVertices(12);
  return [];
}

function makeFace(
  vertices: Vec3[],
  verts: number[],
  normal: Vec3,
  upHint?: Vec3,
): Face {
  const n = vNorm(normal);
  // Ordina i vertici attorno alla normale (senso antiorario da fuori).
  const ref: Vec3 = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [0, 0, -1];
  let uAxis = vNorm(vCross(ref, n));
  let vAxis = vCross(n, uAxis);
  const centroid = verts
    .map((i) => vertices[i] as Vec3)
    .reduce<Vec3>((acc, p) => vAdd(acc, p), [0, 0, 0]);
  const c = vScale(centroid, 1 / verts.length);
  const sorted = [...verts].sort((ia, ib) => {
    const pa = vSub(vertices[ia] as Vec3, c);
    const pb = vSub(vertices[ib] as Vec3, c);
    return (
      Math.atan2(vDot(pa, vAxis), vDot(pa, uAxis)) -
      Math.atan2(vDot(pb, vAxis), vDot(pb, uAxis))
    );
  });
  // Verifica il verso con la normale di Newell: deve puntare fuori.
  let newell: Vec3 = [0, 0, 0];
  for (let i = 0; i < sorted.length; i++) {
    const p = vertices[sorted[i] as number] as Vec3;
    const q = vertices[sorted[(i + 1) % sorted.length] as number] as Vec3;
    newell = vAdd(newell, [
      (p[1] - q[1]) * (p[2] + q[2]),
      (p[2] - q[2]) * (p[0] + q[0]),
      (p[0] - q[0]) * (p[1] + q[1]),
    ]);
  }
  if (vDot(newell, n) < 0) sorted.reverse();
  // Normale vera della faccia piana (Newell), non la direzione del centroide.
  const trueNormal = vLen(newell) > 0.0001 ? vNorm(newell) : n;
  const nn = vDot(trueNormal, n) < 0 ? vScale(trueNormal, -1) : trueNormal;
  // Il numero guarda verso upHint (per il d10: l'apice della faccia ad
  // aquilone, come sul dado vero); senza hint, verso l'alto locale.
  const hint = upHint ?? ref;
  const projected = vSub(hint, vScale(nn, vDot(hint, nn)));
  if (vLen(projected) > 0.05) {
    vAxis = vNorm(projected);
    uAxis = vCross(vAxis, nn);
  } else {
    uAxis = vNorm(vCross(ref, nn));
    vAxis = vCross(nn, uAxis);
  }
  return { normal: nn, verts: sorted, uAxis, vAxis, value: 0, label: "" };
}

function buildGeometry(sides: number, tens: boolean): DieGeometry {
  const vertices = baseVertices(sides);
  let faces: Face[] = [];
  if (sides === 10) {
    const ring = (i: number) => 2 + ((i % 10) + 10) % 10;
    for (let k = 0; k < 5; k++) {
      const upper = [0, ring(2 * k), ring(2 * k + 1), ring(2 * k + 2)];
      const lower = [1, ring(2 * k + 1), ring(2 * k + 2), ring(2 * k + 3)];
      for (const verts of [upper, lower]) {
        const c = verts
          .map((i) => vertices[i] as Vec3)
          .reduce<Vec3>((acc, p) => vAdd(acc, p), [0, 0, 0]);
        const apex = vertices[verts[0] as number] as Vec3;
        faces.push(makeFace(vertices, verts, c, apex));
      }
    }
  } else {
    faces = faceDirections(sides).map((dir) => {
      const dots = vertices.map((v) => vDot(v, dir));
      const max = Math.max(...dots);
      const verts = vertices
        .map((_, i) => i)
        .filter((i) => (dots[i] as number) > max - 0.001);
      return makeFace(vertices, verts, dir);
    });
  }
  // Valori: le facce opposte sommano sides+1, come nei dadi veri.
  const assigned = new Array<boolean>(faces.length).fill(false);
  let low = 1;
  for (let i = 0; i < faces.length; i++) {
    if (assigned[i]) continue;
    const fi = faces[i] as Face;
    let opp = -1;
    let best = 1;
    for (let j = 0; j < faces.length; j++) {
      if (j === i || assigned[j]) continue;
      const d = vDot(fi.normal, (faces[j] as Face).normal);
      if (d < best) {
        best = d;
        opp = j;
      }
    }
    fi.value = low;
    assigned[i] = true;
    if (opp >= 0) {
      (faces[opp] as Face).value = sides + 1 - low;
      assigned[opp] = true;
    }
    low += 1;
  }
  for (const face of faces) {
    if (tens) {
      const t = (face.value - 1) * 10;
      face.value = t;
      face.label = String(t).padStart(2, "0");
    } else if (sides === 10) {
      face.label = String(face.value % 10);
    } else {
      face.label = String(face.value);
    }
  }
  return { sides, vertices, faces, vertexValues: [1, 2, 3, 4] };
}

/* ---------------- texture: nero draconico, numeri bianchi ---------------- */
function drawScalePattern(ctx: CanvasRenderingContext2D, size: number) {
  const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size * 0.72);
  grad.addColorStop(0, "#2b2d33");
  grad.addColorStop(0.55, "#141519");
  grad.addColorStop(1, "#060607");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  // Scaglie in rilievo con linee morbide: archi sfumati sovrapposti.
  const r = size * 0.16;
  const stepX = r * 1.28;
  const stepY = r * 0.82;
  ctx.save();
  ctx.lineCap = "round";
  for (let row = -1; row * stepY < size + r; row++) {
    const offset = row % 2 === 0 ? 0 : stepX / 2;
    for (let col = -1; col * stepX < size + r; col++) {
      const cx = col * stepX + offset;
      const cy = row * stepY;
      ctx.beginPath();
      ctx.arc(cx, cy, r, Math.PI * 0.08, Math.PI * 0.92);
      ctx.strokeStyle = "rgba(155,160,178,0.035)";
      ctx.lineWidth = size * 0.035;
      ctx.shadowColor = "rgba(0,0,0,0.40)";
      ctx.shadowBlur = size * 0.03;
      ctx.shadowOffsetY = size * 0.012;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.94, Math.PI * 0.14, Math.PI * 0.86);
      ctx.strokeStyle = "rgba(255,255,255,0.05)";
      ctx.lineWidth = size * 0.012;
      ctx.shadowBlur = size * 0.018;
      ctx.shadowOffsetY = 0;
      ctx.stroke();
    }
  }
  ctx.restore();
  // Venature sottili e morbide, appena visibili.
  ctx.save();
  ctx.strokeStyle = "rgba(176,116,72,0.0)";
  ctx.lineWidth = size * 0.008;
  ctx.shadowColor = "rgba(176,116,72,0.25)";
  ctx.shadowBlur = size * 0.02;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    const y = size * (0.22 + i * 0.27);
    ctx.moveTo(-size * 0.05, y);
    ctx.bezierCurveTo(size * 0.3, y - size * 0.09, size * 0.62, y + size * 0.09, size * 1.05, y - size * 0.04);
    ctx.stroke();
  }
  ctx.restore();
}

/** Drago bianco/argento in rilievo, silhouette piena e riconoscibile come
 *  il set Wyrmgold della foto di Andrea ma invertito: metallo nero, drago
 *  bianco. Testa cornuta in alto a destra, grande ala membranosa in alto a
 *  sinistra, corpo serpentino spesso che si avvolge lungo il bordo destro e
 *  inferiore, zampe con artigli, coda arricciata. Tutto dentro il cerchio
 *  utile della faccia (raggio ~0,40 della cella): fuori da lì le facce
 *  triangolari tagliano la texture e resterebbero solo linee. Il numero
 *  centrale resta libero e leggibile sopra il drago. */
function drawDragonRelief(
  ctx: CanvasRenderingContext2D,
  cell: number,
  seed: number,
  edgePts: [number, number][] = [],
) {
  const P = (x: number, y: number): [number, number] => [x * cell, y * cell];
  const shapes = (fill: string, detail: string) => {
    ctx.fillStyle = fill;
    ctx.strokeStyle = fill;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    // --- Ala membranosa grande, in alto a sinistra ---
    ctx.beginPath();
    ctx.moveTo(...P(0.46, 0.40));
    ctx.quadraticCurveTo(...P(0.34, 0.18), ...P(0.16, 0.10));
    ctx.quadraticCurveTo(...P(0.24, 0.24), ...P(0.20, 0.34));
    ctx.quadraticCurveTo(...P(0.30, 0.30), ...P(0.31, 0.42));
    ctx.quadraticCurveTo(...P(0.39, 0.34), ...P(0.46, 0.40));
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = detail;
    ctx.lineWidth = cell * 0.018;
    ctx.stroke();
    // Dita dell'ala.
    ctx.strokeStyle = detail;
    ctx.lineWidth = cell * 0.016;
    for (const [tx, ty] of [[0.17, 0.12], [0.21, 0.32], [0.31, 0.40]] as [number, number][]) {
      ctx.beginPath();
      ctx.moveTo(...P(0.45, 0.39));
      ctx.quadraticCurveTo(...P((0.45 + tx) / 2, (0.39 + ty) / 2 - 0.03), ...P(tx, ty));
      ctx.stroke();
    }
    ctx.strokeStyle = fill;
    // --- Corpo serpentino spesso: collo, schiena, coda arricciata ---
    const spine: [number, number][] = [];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const ang = Math.PI * (-0.32 + t * 1.62);
      const rad = 0.345 - 0.035 * Math.sin(t * Math.PI);
      spine.push([0.5 + Math.cos(ang) * rad, 0.5 + Math.sin(ang) * rad]);
    }
    // Coda che si arriccia verso il centro in basso a sinistra.
    for (let i = 1; i <= 16; i++) {
      const t = i / 16;
      const ang = Math.PI * (1.30 + t * 1.15);
      const rad = 0.31 * (1 - t * 0.55);
      spine.push([0.5 + Math.cos(ang) * rad, 0.52 + Math.sin(ang) * rad]);
    }
    const traceSpine = (from: number, to: number) => {
      ctx.beginPath();
      for (let i = from; i <= to; i++) {
        const [x, y] = spine[i] as [number, number];
        if (i === from) ctx.moveTo(x * cell, y * cell);
        else ctx.lineTo(x * cell, y * cell);
      }
      ctx.stroke();
    };
    // Contorno scuro sotto, corpo argento sopra: silhouette unica leggibile.
    ctx.strokeStyle = detail;
    ctx.lineWidth = cell * 0.118;
    traceSpine(0, 44);
    ctx.lineWidth = cell * 0.082;
    traceSpine(40, spine.length - 1);
    ctx.strokeStyle = fill;
    ctx.lineWidth = cell * 0.092;
    traceSpine(0, 44);
    ctx.lineWidth = cell * 0.056;
    traceSpine(40, spine.length - 1);
    // Punta della coda a freccia.
    const tail = spine[spine.length - 1] as [number, number];
    ctx.beginPath();
    ctx.moveTo(...P(tail[0] - 0.055, tail[1] + 0.01));
    ctx.lineTo(...P(tail[0] + 0.015, tail[1] - 0.045));
    ctx.lineTo(...P(tail[0] + 0.03, tail[1] + 0.055));
    ctx.closePath();
    ctx.fill();
    // Pinne dorsali grandi lungo la schiena esterna.
    for (let i = 5; i < 38; i += 6) {
      const [x, y] = spine[i] as [number, number];
      const dx = x - 0.5;
      const dy = y - 0.5;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      ctx.beginPath();
      ctx.moveTo(...P(x - uy * 0.045, y + ux * 0.045));
      ctx.lineTo(...P(x + ux * 0.075, y + uy * 0.075));
      ctx.lineTo(...P(x + uy * 0.045, y - ux * 0.045));
      ctx.closePath();
      ctx.fill();
    }
    // --- Zampe con artigli ---
    const leg = (hx: number, hy: number, kx: number, ky: number, fx: number, fy: number) => {
      ctx.lineWidth = cell * 0.058;
      ctx.beginPath();
      ctx.moveTo(...P(hx, hy));
      ctx.quadraticCurveTo(...P(kx, ky), ...P(fx, fy));
      ctx.stroke();
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(...P(fx, fy));
        ctx.lineTo(...P(fx + 0.075, fy + i * 0.045 + 0.02));
        ctx.lineTo(...P(fx + 0.01, fy + i * 0.04 + 0.035));
        ctx.closePath();
        ctx.fill();
      }
    };
    leg(0.80, 0.52, 0.90, 0.62, 0.86, 0.74);
    leg(0.52, 0.84, 0.60, 0.93, 0.72, 0.92);
    // --- Testa cornuta in alto a destra, muso verso sinistra ---
    ctx.beginPath();
    ctx.moveTo(...P(0.60, 0.30)); // punta del muso
    ctx.lineTo(...P(0.68, 0.20)); // fronte
    ctx.lineTo(...P(0.76, 0.10)); // corno anteriore
    ctx.lineTo(...P(0.79, 0.20));
    ctx.lineTo(...P(0.90, 0.12)); // corno posteriore lungo
    ctx.lineTo(...P(0.86, 0.26));
    ctx.lineTo(...P(0.94, 0.30)); // pinna guancia
    ctx.lineTo(...P(0.85, 0.36));
    ctx.lineTo(...P(0.88, 0.44)); // mascella posteriore
    ctx.lineTo(...P(0.74, 0.40));
    ctx.lineTo(...P(0.66, 0.44)); // mento
    ctx.lineTo(...P(0.64, 0.36)); // bocca aperta
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = detail;
    ctx.lineWidth = cell * 0.018;
    ctx.stroke();
    // Denti e occhio scuri.
    ctx.fillStyle = detail;
    for (const [tx, ty] of [[0.63, 0.345], [0.68, 0.36], [0.73, 0.375]] as [number, number][]) {
      ctx.beginPath();
      ctx.moveTo(...P(tx, ty));
      ctx.lineTo(...P(tx + 0.018, ty + 0.045));
      ctx.lineTo(...P(tx + 0.036, ty));
      ctx.closePath();
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(...P(0.755, 0.265), cell * 0.020, 0, Math.PI * 2);
    ctx.fill();
  };
  ctx.save();
  ctx.translate(cell / 2, cell / 2);
  ctx.rotate((seed % 2) * Math.PI);
  // Scala 0,72: l'intera silhouette (testa, corna, zampe, ala, coda) resta
  // dentro il cerchio utile di ogni faccia, anche triangolare d4/d8/d20:
  // nessuna parte tagliata dagli spigoli.
  ctx.scale(0.72, 0.72);
  ctx.translate(-cell / 2, -cell / 2);
  // Rilievo: ombra portata, corpo argento pieno, riflesso superiore.
  ctx.save();
  ctx.translate(cell * 0.014, cell * 0.018);
  shapes("rgba(0,0,0,0.9)", "rgba(0,0,0,0.9)");
  ctx.restore();
  const silver = ctx.createLinearGradient(0, 0, cell, cell);
  silver.addColorStop(0, "#ffffff");
  silver.addColorStop(0.45, "#e6ebf2");
  silver.addColorStop(0.78, "#aeb9c9");
  silver.addColorStop(1, "#f4f6fa");
  shapes(silver as unknown as string, "rgba(38,44,56,0.85)");
  ctx.save();
  ctx.translate(-cell * 0.007, -cell * 0.009);
  ctx.globalAlpha = 0.28;
  shapes("rgba(255,255,255,0.95)", "rgba(255,255,255,0.0)");
  ctx.restore();
  ctx.restore();
  // Continuità sugli spigoli: un artiglio pieno (non una linea) attraversa
  // il punto medio di spigoli alterni e prosegue sulla faccia adiacente,
  // come il drago Wyrmgold che si avvolge intorno al dado.
  const silverEdge = ctx.createLinearGradient(0, 0, cell, cell);
  silverEdge.addColorStop(0, "#ffffff");
  silverEdge.addColorStop(0.6, "#d7dee9");
  silverEdge.addColorStop(1, "#9aa6b8");
  for (let k = 0; k < edgePts.length; k += 2) {
    const a = edgePts[k] as [number, number];
    const b = edgePts[(k + 1) % edgePts.length] as [number, number];
    const mx = ((a[0] + b[0]) / 2) * cell;
    const my = ((a[1] + b[1]) / 2) * cell;
    const dx = cell / 2 - mx;
    const dy = cell / 2 - my;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const side = k % 4 === 0 ? 1 : -1;
    for (const [off, style] of [
      [cell * 0.012, "rgba(0,0,0,0.9)"],
      [0, silverEdge as unknown as string],
    ] as [number, string][]) {
      ctx.fillStyle = style;
      ctx.beginPath();
      ctx.moveTo(mx - uy * cell * 0.055 - ux * cell * 0.05, my + ux * cell * 0.055 - uy * cell * 0.05 + off);
      ctx.quadraticCurveTo(
        mx + ux * cell * 0.10 - uy * side * cell * 0.06,
        my + uy * cell * 0.10 + ux * side * cell * 0.06 + off,
        mx + ux * cell * 0.23 - uy * side * cell * 0.13,
        my + uy * cell * 0.23 + ux * side * cell * 0.13 + off,
      );
      ctx.quadraticCurveTo(
        mx + ux * cell * 0.09 + uy * side * cell * 0.02,
        my + uy * cell * 0.09 - ux * side * cell * 0.02 + off,
        mx + uy * cell * 0.055 - ux * cell * 0.05,
        my - ux * cell * 0.055 - uy * cell * 0.05 + off,
      );
      ctx.closePath();
      ctx.fill();
    }
  }
}

function drawNumber(
  ctx: CanvasRenderingContext2D,
  label: string,
  x: number,
  y: number,
  fontPx: number,
  angle = 0,
  mode: "mask" | "shadow" = "mask",
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.font = `400 ${fontPx}px "Pirata One", "Cinzel", Georgia, serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (mode === "shadow") {
    // Solo l'ombra dell'incisione nella texture del materiale; il bianco
    // del numero e una maschera alpha separata, mescolata nello shader
    // dopo la luce (metodo della repo scheda-dnd-interattiva): il numero
    // resta crema e leggibile su ogni faccia, come inchiostro vero.
    ctx.fillStyle = "rgba(0,0,0,0.85)";
    ctx.fillText(label, 0, fontPx * 0.05);
  } else {
    ctx.fillStyle = "#ffffff";
    ctx.fillText(label, 0, 0);
    if (label === "6" || label === "9" || label === "60" || label === "90") {
      const w = ctx.measureText(label).width;
      ctx.fillRect(-w / 2, fontPx * 0.46, w, Math.max(3, fontPx * 0.055));
    }
  }
  ctx.restore();
}

type Atlas = { canvas: HTMLCanvasElement; mask: HTMLCanvasElement; cols: number; rows: number };

function buildAtlas(geo: DieGeometry): Atlas {
  const cell = 256;
  // Griglia a potenza di due: WebGL1 richiede texture POT per i mipmap.
  const colsRaw = Math.ceil(Math.sqrt(geo.faces.length));
  const rowsRaw = Math.ceil(geo.faces.length / colsRaw);
  const cols = 1 << Math.ceil(Math.log2(colsRaw));
  const rows = 1 << Math.ceil(Math.log2(rowsRaw));
  const canvas = document.createElement("canvas");
  canvas.width = cols * cell;
  canvas.height = rows * cell;
  const mask = document.createElement("canvas");
  mask.width = canvas.width;
  mask.height = canvas.height;
  const ctx = canvas.getContext("2d");
  const mctx = mask.getContext("2d");
  if (!ctx || !mctx) return { canvas, mask, cols, rows };
  geo.faces.forEach((face, fi) => {
    const ox = (fi % cols) * cell;
    const oy = Math.floor(fi / cols) * cell;
    ctx.save();
    ctx.translate(ox, oy);
    ctx.beginPath();
    ctx.rect(0, 0, cell, cell);
    ctx.clip();
    drawScalePattern(ctx, cell);
    drawDragonRelief(
      ctx,
      cell,
      fi + geo.sides * 7,
      face.verts.map((vi) => faceUv(geo, face, vi)),
    );
    // Velo scuro centrale: il numero resta leggibile sopra il drago.
    const veil = ctx.createRadialGradient(cell / 2, cell / 2, cell * 0.04, cell / 2, cell / 2, cell * 0.42);
    veil.addColorStop(0, "rgba(0,0,0,0.52)");
    veil.addColorStop(0.62, "rgba(0,0,0,0.18)");
    veil.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = veil;
    ctx.fillRect(0, 0, cell, cell);
    mctx.save();
    mctx.translate(ox, oy);
    mctx.beginPath();
    mctx.rect(0, 0, cell, cell);
    mctx.clip();
    if (geo.sides === 4) {
      // Numeri ai vertici, orientati verso il vertice: si legge l'apice.
      const pts = face.verts.map((vi) => faceUv(geo, face, vi));
      face.verts.forEach((vi, k) => {
        const p = pts[k] as [number, number];
        const x = cell * (0.5 + (p[0] - 0.5) * 0.62);
        const y = cell * (0.5 + (p[1] - 0.5) * 0.62);
        const angle = Math.atan2(y - cell / 2, x - cell / 2) + Math.PI / 2;
        const label = String(geo.vertexValues[vi] ?? 1);
        drawNumber(ctx, label, x, y, cell * 0.36, angle, "shadow");
        drawNumber(mctx, label, x, y, cell * 0.36, angle, "mask");
      });
    } else {
      // Numero dimensionato sull'inraggio della faccia (repo Luca): sulle
      // facce triangolari il font fisso veniva tagliato dagli spigoli,
      // effetto digitale; cosi la cifra sta dentro la faccia come incisa.
      const centroid = vScale(
        face.verts
          .map((i) => geo.vertices[i] as Vec3)
          .reduce<Vec3>((acc, v) => vAdd(acc, v), [0, 0, 0]),
        1 / face.verts.length,
      );
      let fr = 0.0001;
      for (const i of face.verts) {
        fr = Math.max(fr, vLen(vSub(geo.vertices[i] as Vec3, centroid)));
      }
      let inr = fr;
      for (let k = 0; k < face.verts.length; k++) {
        const a = geo.vertices[face.verts[k] as number] as Vec3;
        const b = geo.vertices[face.verts[(k + 1) % face.verts.length] as number] as Vec3;
        const e = vSub(b, a);
        inr = Math.min(inr, vLen(vCross(vSub(centroid, a), e)) / (vLen(e) || 1));
      }
      const avail = cell * 0.488 * (inr / fr);
      const cap = face.label.length > 1 ? cell * 0.47 : cell * 0.60;
      const fontPx = Math.min(cap, (avail * 1.55) / (face.label.length > 1 ? 1.25 : 1));
      drawNumber(ctx, face.label, cell / 2, cell / 2, fontPx, 0, "shadow");
      drawNumber(mctx, face.label, cell / 2, cell / 2, fontPx, 0, "mask");
    }
    mctx.restore();
    ctx.restore();
  });
  return { canvas, mask, cols, rows };
}

/** UV di un vertice dentro la cella della sua faccia (0..1). */
function faceUv(geo: DieGeometry, face: Face, vertexIndex: number): [number, number] {
  const p = geo.vertices[vertexIndex] as Vec3;
  const centroid = face.verts
    .map((i) => geo.vertices[i] as Vec3)
    .reduce<Vec3>((acc, v) => vAdd(acc, v), [0, 0, 0]);
  const c = vScale(centroid, 1 / face.verts.length);
  let maxR = 0.0001;
  for (const i of face.verts) {
    const d = vSub(geo.vertices[i] as Vec3, c);
    maxR = Math.max(maxR, Math.hypot(vDot(d, face.uAxis), vDot(d, face.vAxis)));
  }
  const d = vSub(p, c);
  const scale = 0.44 / maxR;
  return [0.5 + vDot(d, face.uAxis) * scale, 0.5 - vDot(d, face.vAxis) * scale];
}

/* ---------------- WebGL ---------------- */
/* Camera prospettica vera (fov ~34 gradi, inclinata sul foglio) e luce
   direzionale diffusa + speculare + rim, come nella repo condivisa con
   Luca (scheda-dnd-interattiva): e questo che toglie l'aspetto digitale
   della vecchia proiezione obliqua piatta. */
const VERT = `
attribute vec3 aPos;
attribute vec3 aNormal;
attribute vec2 aUv;
uniform vec2 uRect;
uniform vec3 uOffset;
uniform vec4 uQuat;
uniform float uScale;
varying vec3 vNormal;
varying float vWorldY;
varying vec2 vUv;
vec3 qrot(vec4 q, vec3 v) {
  return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v);
}
void main() {
  vec3 world = uOffset + qrot(uQuat, aPos) * uScale;
  vec3 n = qrot(uQuat, aNormal);
  float dist = max(uRect.y, 420.0) * 1.65;
  float tilt = 0.42;
  vec3 center = vec3(uRect.x * 0.5, 0.0, uRect.y * 0.5);
  vec3 eye = center + vec3(0.0, dist * cos(tilt), dist * sin(tilt));
  vec3 f = normalize(center - eye);
  vec3 r = normalize(cross(f, vec3(0.0, 1.0, 0.0)));
  vec3 u = cross(r, f);
  vec3 d = world - eye;
  float xv = dot(d, r);
  float yv = dot(d, u);
  float zv = dot(d, f);
  float focal = (uRect.y * 0.5) / tan(0.2967);
  float sx = uRect.x * 0.5 + focal * xv / zv;
  float sy = uRect.y * 0.5 - focal * yv / zv;
  vNormal = vec3(dot(n, r), dot(n, u), -dot(n, f));
  vWorldY = n.y;
  vUv = aUv;
  float depth = clamp((zv - dist) / dist, -0.9, 0.9);
  gl_Position = vec4(sx / uRect.x * 2.0 - 1.0, 1.0 - sy / uRect.y * 2.0, depth, 1.0);
}`;
const FRAG = `
precision mediump float;
uniform sampler2D uTex;
uniform sampler2D uMask;
uniform float uAlpha;
uniform float uFlat;
uniform vec3 uFlatColor;
uniform float uSettled;
varying vec3 vNormal;
varying float vWorldY;
varying vec2 vUv;
void main() {
  if (uFlat > 0.5) {
    gl_FragColor = vec4(uFlatColor, uAlpha);
    return;
  }
  vec3 n = normalize(vNormal);
  vec3 ld = normalize(vec3(-0.42, 0.72, 0.62));
  float dif = max(dot(n, ld), 0.0);
  float spec = pow(max(dot(reflect(-ld, n), vec3(0.0, 0.0, 1.0)), 0.0), 42.0) * 0.22;
  float rim = pow(1.0 - max(n.z, 0.0), 3.0) * 0.16;
  vec4 tex = texture2D(uTex, vUv);
  vec3 color = tex.rgb * (0.48 + 0.78 * dif) + spec + rim * vec3(1.0, 0.92, 0.80);
  // Numero crema dalla maschera alpha, mescolato dopo la luce.
  float mask = texture2D(uMask, vUv).a;
  color = mix(color, vec3(1.0, 0.99, 0.96) * (0.92 + 0.08 * dif), smoothstep(0.25, 0.75, mask));
  // A riposo la faccia sopra resta piena e luminosa, le altre si attenuano.
  if (uSettled > 0.5 && vWorldY < 0.85) color *= 0.70;
  gl_FragColor = vec4(color, tex.a * uAlpha);
}`;

type GlDie = {
  geo: DieGeometry;
  texture: WebGLTexture;
  maskTexture: WebGLTexture;
  posBuf: WebGLBuffer;
  normBuf: WebGLBuffer;
  uvBuf: WebGLBuffer;
  edgeBuf: WebGLBuffer;
  coreBuf: WebGLBuffer;
  vertCount: number;
  edgeCount: number;
  coreCount: number;
};

function compileShader(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

class Renderer {
  gl: WebGLRenderingContext;
  program: WebGLProgram;
  loc: Record<string, number>;
  uni: Record<string, WebGLUniformLocation | null>;
  diceCache = new Map<string, GlDie>();

  constructor(canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      depth: true,
      premultipliedAlpha: false,
    }) as WebGLRenderingContext | null;
    if (!gl) throw new Error("webgl");
    this.gl = gl;
    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG);
    const program = gl.createProgram();
    if (!vs || !fs || !program) throw new Error("shader");
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("link");
    this.program = program;
    this.loc = {
      aPos: gl.getAttribLocation(program, "aPos"),
      aNormal: gl.getAttribLocation(program, "aNormal"),
      aUv: gl.getAttribLocation(program, "aUv"),
    };
    this.uni = {};
    for (const name of ["uRect", "uOffset", "uQuat", "uScale", "uTex", "uMask", "uAlpha", "uFlat", "uFlatColor", "uSettled"]) {
      this.uni[name] = gl.getUniformLocation(program, name);
    }
  }

  makeBuffer(data: Float32Array): WebGLBuffer {
    const gl = this.gl;
    const buf = gl.createBuffer() as WebGLBuffer;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return buf;
  }

  makeTexture(canvas: HTMLCanvasElement, mipmap: boolean): WebGLTexture {
    const gl = this.gl;
    const tex = gl.createTexture() as WebGLTexture;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (mipmap) {
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      const ext = gl.getExtension("EXT_texture_filter_anisotropic");
      if (ext) {
        gl.texParameterf(
          gl.TEXTURE_2D,
          ext.TEXTURE_MAX_ANISOTROPY_EXT,
          Math.min(8, gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT) as number),
        );
      }
    } else {
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    }
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return tex;
  }

  dieFor(sides: number, tens: boolean): GlDie {
    const key = `${sides}${tens ? "t" : ""}`;
    const cached = this.diceCache.get(key);
    if (cached) return cached;
    const geo = buildGeometry(sides, tens);
    const atlas = buildAtlas(geo);
    const positions: number[] = [];
    const normals: number[] = [];
    const uvs: number[] = [];
    const edges: number[] = [];
    // Spigoli smussati come nei dadi veri: ogni faccia piana e rientrata
    // verso il suo centroide e le fessure tra facce adiacenti sono chiuse
    // da smussi con normale media (prendono la luce come un bordo lucido).
    // La fisica usa la geometria vera; lo smusso e solo visivo.
    const inset = 1;
    type Corner = { pos: Vec3; uv: [number, number]; face: Face };
    const corners = new Map<string, Corner>();
    const centroidOf = (face: Face): Vec3 =>
      vScale(
        face.verts
          .map((i) => geo.vertices[i] as Vec3)
          .reduce<Vec3>((acc, v) => vAdd(acc, v), [0, 0, 0]),
        1 / face.verts.length,
      );
    const cornerOf = (fi: number, vi: number): Corner => {
      const key = `${fi}:${vi}`;
      const hit = corners.get(key);
      if (hit) return hit;
      const face = geo.faces[fi] as Face;
      const c = centroidOf(face);
      const p = geo.vertices[vi] as Vec3;
      const pos = vAdd(c, vScale(vSub(p, c), inset));
      const cellU = (fi % atlas.cols) / atlas.cols;
      const cellV = Math.floor(fi / atlas.cols) / atlas.rows;
      const [u, v] = faceUv(geo, face, vi);
      const corner: Corner = {
        pos,
        uv: [cellU + u / atlas.cols, cellV + v / atlas.rows],
        face,
      };
      corners.set(key, corner);
      return corner;
    };
    const pushTri = (a: Corner, b: Corner, c: Corner, normal: Vec3) => {
      // Verso coerente con la normale voluta (culling delle facce posteriori).
      const cross = vCross(vSub(b.pos, a.pos), vSub(c.pos, a.pos));
      const tri = vDot(cross, normal) < 0 ? [a, c, b] : [a, b, c];
      for (const corner of tri) {
        positions.push(corner.pos[0], corner.pos[1], corner.pos[2]);
        normals.push(normal[0], normal[1], normal[2]);
        uvs.push(corner.uv[0], corner.uv[1]);
      }
    };
    // Facce piane rientrate, con pattern e numero.
    geo.faces.forEach((face, fi) => {
      for (let k = 1; k + 1 < face.verts.length; k++) {
        pushTri(
          cornerOf(fi, face.verts[0] as number),
          cornerOf(fi, face.verts[k] as number),
          cornerOf(fi, face.verts[k + 1] as number),
          face.normal,
        );
      }
      for (let k = 0; k < face.verts.length; k++) {
        const a = geo.vertices[face.verts[k] as number] as Vec3;
        const b = geo.vertices[face.verts[(k + 1) % face.verts.length] as number] as Vec3;
        edges.push(a[0], a[1], a[2], b[0], b[1], b[2]);
      }
    });
    // Smussi lungo ogni spigolo condiviso da due facce.
    const edgeFaces = new Map<string, { fi: number; a: number; b: number }[]>();
    geo.faces.forEach((face, fi) => {
      for (let k = 0; k < face.verts.length; k++) {
        const a = face.verts[k] as number;
        const b = face.verts[(k + 1) % face.verts.length] as number;
        const key = a < b ? `${a}-${b}` : `${b}-${a}`;
        const list = edgeFaces.get(key) ?? [];
        list.push({ fi, a, b });
        edgeFaces.set(key, list);
      }
    });
    for (const list of edgeFaces.values()) {
      if (list.length !== 2) continue;
      const [e1, e2] = list as [{ fi: number; a: number; b: number }, { fi: number; a: number; b: number }];
      const a1 = cornerOf(e1.fi, e1.a);
      const b1 = cornerOf(e1.fi, e1.b);
      const a2 = cornerOf(e2.fi, e2.a);
      const b2 = cornerOf(e2.fi, e2.b);
      const n = vNorm(vAdd(a1.face.normal, a2.face.normal));
      pushTri(a1, b1, b2, n);
      pushTri(a1, b2, a2, n);
    }
    // Chiusura agli angoli: ventaglio delle copie attorno a ogni vertice.
    geo.vertices.forEach((vertex, vi) => {
      const around: Corner[] = [];
      geo.faces.forEach((face, fi) => {
        if (face.verts.includes(vi)) around.push(cornerOf(fi, vi));
      });
      if (around.length < 3) return;
      const axis = vNorm(vertex);
      const ref: Vec3 = Math.abs(axis[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
      const u = vNorm(vCross(ref, axis));
      const v = vCross(axis, u);
      around.sort(
        (p, q) =>
          Math.atan2(vDot(vSub(p.pos, vertex), v), vDot(vSub(p.pos, vertex), u)) -
          Math.atan2(vDot(vSub(q.pos, vertex), v), vDot(vSub(q.pos, vertex), u)),
      );
      for (let k = 1; k + 1 < around.length; k++) {
        pushTri(around[0] as Corner, around[k] as Corner, around[k + 1] as Corner, axis);
      }
    });
    // Nucleo solido: poliedro intero opaco appena sotto le facce rientrate,
    // così tra smussi e angoli non si vedono mai fessure o trasparenze.
    const core: number[] = [];
    geo.faces.forEach((face) => {
      for (let k = 1; k + 1 < face.verts.length; k++) {
        for (const vi of [face.verts[0], face.verts[k], face.verts[k + 1]]) {
          const v = geo.vertices[vi as number] as Vec3;
          core.push(v[0], v[1], v[2]);
        }
      }
    });
    const die: GlDie = {
      geo,
      texture: this.makeTexture(atlas.canvas, true),
      maskTexture: this.makeTexture(atlas.mask, true),
      posBuf: this.makeBuffer(new Float32Array(positions)),
      normBuf: this.makeBuffer(new Float32Array(normals)),
      uvBuf: this.makeBuffer(new Float32Array(uvs)),
      edgeBuf: this.makeBuffer(new Float32Array(edges)),
      coreBuf: this.makeBuffer(new Float32Array(core)),
      vertCount: positions.length / 3,
      edgeCount: edges.length / 3,
      coreCount: core.length / 3,
    };
    this.diceCache.set(key, die);
    return die;
  }

  private bindAttribs(pos: WebGLBuffer, norm: WebGLBuffer, uv: WebGLBuffer) {
    const gl = this.gl;
    const bind = (loc: number, buf: WebGLBuffer, size: number) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    };
    bind(this.loc.aPos as number, pos, 3);
    bind(this.loc.aNormal as number, norm, 3);
    bind(this.loc.aUv as number, uv, 2);
  }

  draw(
    bodies: Body[],
    rectW: number,
    rectH: number,
    alpha: number,
    settled = false,
  ) {
    const gl = this.gl;
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.program);
    gl.uniform2f(this.uni.uRect as WebGLUniformLocation, rectW, rectH);
    gl.uniform1i(this.uni.uTex as WebGLUniformLocation, 0);
    gl.uniform1f(this.uni.uSettled as WebGLUniformLocation, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform1i(this.uni.uMask as WebGLUniformLocation, 1);
    // Dadi (l'ombra di contatto e sul canvas 2D sotto, come nella repo).
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.enable(gl.CULL_FACE);
    gl.frontFace(gl.CCW);
    gl.cullFace(gl.BACK);
    for (const body of bodies) {
      const die = body.glDie;
      gl.uniform3f(this.uni.uOffset as WebGLUniformLocation, body.pos[0], body.pos[1], body.pos[2]);
      gl.uniform4f(
        this.uni.uQuat as WebGLUniformLocation,
        body.quat[0], body.quat[1], body.quat[2], body.quat[3],
      );
      gl.uniform1f(this.uni.uScale as WebGLUniformLocation, body.radius * body.displayScale);
      gl.uniform1f(this.uni.uAlpha as WebGLUniformLocation, alpha);
      gl.uniform1f(this.uni.uFlat as WebGLUniformLocation, 0);
      gl.uniform1f(
        this.uni.uSettled as WebGLUniformLocation,
        settled && die.geo.sides !== 4 ? 1 : 0,
      );
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, die.texture);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, die.maskTexture);
      gl.uniform1f(this.uni.uFlat as WebGLUniformLocation, 0);
      this.bindAttribs(die.posBuf, die.normBuf, die.uvBuf);
      gl.drawArrays(gl.TRIANGLES, 0, die.vertCount);
      // Spigoli sottili e scuri, come nella repo: definiti, non digitali.
      gl.uniform1f(this.uni.uSettled as WebGLUniformLocation, 0);
      gl.uniform1f(this.uni.uFlat as WebGLUniformLocation, 1);
      gl.uniform3f(this.uni.uFlatColor as WebGLUniformLocation, 0.35, 0.30, 0.26);
      gl.uniform1f(this.uni.uAlpha as WebGLUniformLocation, alpha * 0.16);
      gl.bindBuffer(gl.ARRAY_BUFFER, die.edgeBuf);
      gl.vertexAttribPointer(this.loc.aPos as number, 3, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.LINES, 0, die.edgeCount);
    }
    gl.disable(gl.CULL_FACE);
  }

  dispose() {
    const gl = this.gl;
    for (const die of this.diceCache.values()) {
      gl.deleteTexture(die.texture);
      gl.deleteTexture(die.maskTexture);
      gl.deleteBuffer(die.posBuf);
      gl.deleteBuffer(die.normBuf);
      gl.deleteBuffer(die.uvBuf);
      gl.deleteBuffer(die.edgeBuf);
    }
    const ext = gl.getExtension("WEBGL_lose_context");
    if (ext) ext.loseContext();
  }
}

/* ---------------- fisica ---------------- */
type Body = {
  glDie: GlDie;
  group: number;
  tens: boolean;
  radius: number;
  pos: Vec3;
  vel: Vec3;
  quat: Quat;
  angVel: Vec3;
  settledFor: number;
  value: number;
  /** Ingrandimento dolce a riposo (1 = misura di tiro). */
  displayScale: number;
};

type Arena = {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  topLocal: number;
};

function restHeight(body: Body): number {
  let minY = Infinity;
  for (const v of body.glDie.geo.vertices) {
    const y = qRotate(body.quat, v)[1];
    if (y < minY) minY = y;
  }
  return -minY * body.radius;
}

function topFace(body: Body): { face: Face; normalY: number } {
  let best: Face = body.glDie.geo.faces[0] as Face;
  let bestY = -Infinity;
  for (const face of body.glDie.geo.faces) {
    const y = qRotate(body.quat, face.normal)[1];
    if (y > bestY) {
      bestY = y;
      best = face;
    }
  }
  return { face: best, normalY: bestY };
}

function readValue(body: Body): number {
  const geo = body.glDie.geo;
  if (geo.sides === 4) {
    let best = 0;
    let bestY = -Infinity;
    geo.vertices.forEach((v, i) => {
      const y = qRotate(body.quat, v)[1];
      if (y > bestY) {
        bestY = y;
        best = i;
      }
    });
    return geo.vertexValues[best] ?? 1;
  }
  return topFace(body).face.value;
}

/** Orientamento stabile più vicino, con il numero dritto verso chi guarda. */
function settleQuat(body: Body): Quat {
  const geo = body.glDie.geo;
  if (geo.sides === 4) {
    // Faccia inferiore più in basso -> la si appoggia sul foglio.
    let bottom: Face = geo.faces[0] as Face;
    let bestY = Infinity;
    for (const face of geo.faces) {
      const y = qRotate(body.quat, face.normal)[1];
      if (y < bestY) {
        bestY = y;
        bottom = face;
      }
    }
    const align = qFromTo(qRotate(body.quat, bottom.normal), [0, -1, 0]);
    let q = qNorm(qMul(align, body.quat));
    // Ruota attorno alla verticale: una faccia frontale centrata, apice leggibile.
    let front: Face = geo.faces[0] as Face;
    let bestZ = -Infinity;
    for (const face of geo.faces) {
      if (face === bottom) continue;
      const n = qRotate(q, face.normal);
      if (n[2] > bestZ) {
        bestZ = n[2];
        front = face;
      }
    }
    const fn = qRotate(q, front.normal);
    const yaw = Math.atan2(fn[0], fn[2]);
    q = qNorm(qMul(qFromAxisAngle([0, 1, 0], -yaw), q));
    return q;
  }
  const { face } = topFace(body);
  const align = qFromTo(qRotate(body.quat, face.normal), [0, 1, 0]);
  let q = qNorm(qMul(align, body.quat));
  // Numero dritto: l'asse "su" della faccia punta lontano da chi guarda.
  const vWorld = qRotate(q, face.vAxis);
  const yaw = Math.atan2(vWorld[0], -vWorld[2]);
  q = qNorm(qMul(qFromAxisAngle([0, 1, 0], yaw), q));
  return q;
}

function isStable(body: Body): boolean {
  if (body.glDie.geo.sides === 4) {
    let bestY = Infinity;
    for (const face of body.glDie.geo.faces) {
      bestY = Math.min(bestY, qRotate(body.quat, face.normal)[1]);
    }
    return bestY < -0.96;
  }
  return topFace(body).normalY > 0.96;
}

const GRAVITY = 2500;

function stepBody(body: Body, dt: number, arena: Arena) {
  body.vel[1] -= GRAVITY * dt;
  body.pos = vAdd(body.pos, vScale(body.vel, dt));
  // Rotazione libera.
  const w = body.angVel;
  const wLen = vLen(w);
  if (wLen > 0.0001) {
    const dq = qFromAxisAngle(w, wLen * dt);
    body.quat = qNorm(qMul(dq, body.quat));
  }
  // Pareti interne della scheda: il dado non esce mai.
  const r = body.radius * 1.42;
  if (body.pos[0] < arena.minX + r) {
    body.pos[0] = arena.minX + r;
    if (body.vel[0] < 0) {
      body.vel[0] = -body.vel[0] * 0.55;
      body.angVel = vAdd(vScale(body.angVel, 0.85), [rand(-2, 2), rand(-1.5, 1.5), rand(-2, 2)]);
    }
  } else if (body.pos[0] > arena.maxX - r) {
    body.pos[0] = arena.maxX - r;
    if (body.vel[0] > 0) {
      body.vel[0] = -body.vel[0] * 0.55;
      body.angVel = vAdd(vScale(body.angVel, 0.85), [rand(-2, 2), rand(-1.5, 1.5), rand(-2, 2)]);
    }
  }
  if (body.pos[2] < arena.minZ + r) {
    body.pos[2] = arena.minZ + r;
    if (body.vel[2] < 0) {
      body.vel[2] = -body.vel[2] * 0.55;
      body.angVel = vAdd(vScale(body.angVel, 0.85), [rand(-2, 2), rand(-1.5, 1.5), rand(-2, 2)]);
    }
  } else if (body.pos[2] > arena.maxZ - r) {
    body.pos[2] = arena.maxZ - r;
    if (body.vel[2] > 0) {
      body.vel[2] = -body.vel[2] * 0.55;
      body.angVel = vAdd(vScale(body.angVel, 0.85), [rand(-2, 2), rand(-1.5, 1.5), rand(-2, 2)]);
    }
  }
  // Il dado in volo non supera il bordo superiore visibile della scheda.
  const maxY = (body.pos[2] - arena.topLocal - 8 - body.radius * 1.1) / 0.95;
  if (body.pos[1] > maxY) {
    body.pos[1] = Math.max(restHeight(body), maxY);
    if (body.vel[1] > 0) body.vel[1] = 0;
  }
  // Foglio: gravità, rimbalzo, attrito, rotolamento.
  const rest = restHeight(body);
  if (body.pos[1] <= rest + 0.5) {
    body.pos[1] = rest;
    if (body.vel[1] < -110) {
      // Impatto: rimbalzo con perdita di energia, come nella repo.
      body.vel[1] = -body.vel[1] * 0.45;
      body.vel[0] *= 0.78;
      body.vel[2] *= 0.78;
      const kick = vScale(vCross([0, 1, 0], body.vel), 0.30 / body.radius);
      body.angVel = vAdd(vScale(body.angVel, 0.72), kick);
    } else {
      body.vel[1] = 0;
      const speed = Math.hypot(body.vel[0], body.vel[2]);
      // Attrito lineare (decelerazione costante), non esponenziale:
      // il dado rallenta come sul tavolo, senza effetto fluttuante.
      if (speed > 0) {
        const ns = Math.max(0, speed - 7 * body.radius * dt);
        body.vel[0] *= ns / speed;
        body.vel[2] *= ns / speed;
      }
      if (speed > 55) {
        // Rotolamento senza slittamento: omega = v/R.
        const rollW = vScale(vCross([0, 1, 0], body.vel), 1 / body.radius);
        body.angVel = vAdd(vScale(body.angVel, 0.65), vScale(rollW, 0.35));
      } else {
        // Energia bassa: il dado si appoggia sulla faccia più vicina.
        body.angVel = vScale(body.angVel, Math.exp(-6 * dt));
        const target = settleQuat(body);
        body.quat = qSlerp(body.quat, target, clamp(dt * 7, 0, 1));
        body.pos[1] = restHeight(body);
      }
    }
  }
}

function collideBodies(bodies: Body[]) {
  for (let i = 0; i < bodies.length; i++) {
    for (let j = i + 1; j < bodies.length; j++) {
      const a = bodies[i] as Body;
      const b = bodies[j] as Body;
      const delta = vSub(b.pos, a.pos);
      const dist = vLen(delta);
      const minDist = (a.radius + b.radius) * 0.92;
      if (dist >= minDist || dist < 0.001) continue;
      const n = vScale(delta, 1 / dist);
      const push = (minDist - dist) / 2;
      a.pos = vSub(a.pos, vScale(n, push));
      b.pos = vAdd(b.pos, vScale(n, push));
      const rel = vDot(vSub(b.vel, a.vel), n);
      if (rel < 0) {
        const impulse = (-(1 + 0.5) * rel) / 2;
        a.vel = vSub(a.vel, vScale(n, impulse));
        b.vel = vAdd(b.vel, vScale(n, impulse));
        a.angVel = vAdd(a.angVel, [rand(-2.4, 2.4), rand(-1.6, 1.6), rand(-2.4, 2.4)]);
        b.angVel = vAdd(b.angVel, [rand(-2.4, 2.4), rand(-1.6, 1.6), rand(-2.4, 2.4)]);
      }
    }
  }
}

/* ---------------- overlay ancorato alla scheda ---------------- */
type ActiveRoll = {
  finish: (values: number[] | null) => void;
  bodies: Body[];
  groupCount: number;
  cleanup: () => void;
};

let active: ActiveRoll | null = null;

function sheetRect(): { rect: DOMRect; headerBottom: number } {
  const main = document.querySelector("main");
  const rect = main
    ? main.getBoundingClientRect()
    : new DOMRect(0, 0, window.innerWidth, window.innerHeight);
  const header = document.querySelector("header");
  const headerBottom = header ? Math.max(0, header.getBoundingClientRect().bottom) : 0;
  return { rect, headerBottom };
}

/**
 * Tira i dadi 3D sopra la pagina corrente e restituisce i valori usciti
 * (uno per dado richiesto; il d100 vale decine+unità, 00+0 = 100).
 * Restituisce null se WebGL non è disponibile o con "riduci movimento":
 * in quel caso chi chiama fa il tiro immediato con gli alert esistenti.
 */
export function rollDice3D(specs: DiceSpec[]): Promise<number[] | null> {
  const totalDice = specs.reduce((acc, s) => acc + s.count, 0);
  if (totalDice <= 0) return Promise.resolve([]);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return Promise.resolve(null);
  }
  // Un nuovo tiro sostituisce quello in corso: il precedente si chiude
  // leggendo le facce sopra in quel momento.
  if (active) {
    const prev = active;
    active = null;
    prev.finish(valuesOf(prev.bodies, prev.groupCount));
    prev.cleanup();
  }
  return new Promise<number[] | null>((resolve) => {
    let settled = false;
    const finish = (values: number[] | null) => {
      if (settled) return;
      settled = true;
      resolve(values);
    };
    try {
      startRoll(specs, finish);
    } catch {
      finish(null);
    }
  });
}

function valuesOf(bodies: Body[], groupCount: number): number[] {
  const values = new Array<number>(groupCount).fill(0);
  for (const body of bodies) {
    values[body.group] = (values[body.group] ?? 0) + readValue(body);
  }
  return values.map((v) => (v === 0 ? 100 : v));
}

/** Proiezione prospettica identica a quella dello shader (fov 34, tilt 0.42). */
function projectPoint(p: Vec3, rectW: number, rectH: number): [number, number] {
  const dist = Math.max(rectH, 420) * 1.65;
  const tilt = 0.42;
  const center: Vec3 = [rectW * 0.5, 0, rectH * 0.5];
  const eye: Vec3 = [center[0], dist * Math.cos(tilt), center[2] + dist * Math.sin(tilt)];
  const f = vNorm(vSub(center, eye));
  const r = vNorm(vCross(f, [0, 1, 0]));
  const u = vCross(r, f);
  const d = vSub(p, eye);
  const focal = (rectH * 0.5) / Math.tan(0.2967);
  const zv = vDot(d, f) || 1;
  return [rectW * 0.5 + (focal * vDot(d, r)) / zv, rectH * 0.5 - (focal * vDot(d, u)) / zv];
}

let shadowSprite: HTMLCanvasElement | null = null;

/** Ombra di contatto morbida su canvas separato sotto i dadi (repo Luca):
 *  ellisse che si allarga e schiarisce con l'altezza, nucleo scuro a contatto. */
function drawContactShadows(
  shadow: HTMLCanvasElement,
  bodies: Body[],
  rectW: number,
  rectH: number,
  dpr: number,
  alpha: number,
) {
  const ctx = shadow.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, rectW, rectH);
  if (alpha <= 0) return;
  if (!shadowSprite) {
    shadowSprite = document.createElement("canvas");
    shadowSprite.width = shadowSprite.height = 256;
    const sc = shadowSprite.getContext("2d");
    if (sc) {
      const gr = sc.createRadialGradient(128, 128, 8, 128, 128, 128);
      gr.addColorStop(0, "rgba(15,9,4,0.85)");
      gr.addColorStop(0.55, "rgba(15,9,4,0.45)");
      gr.addColorStop(1, "rgba(15,9,4,0)");
      sc.fillStyle = gr;
      sc.fillRect(0, 0, 256, 256);
    }
  }
  ctx.save();
  for (const body of bodies) {
    const lift = Math.min(2.2, body.pos[1] / body.radius);
    const ground = projectPoint([body.pos[0], 0, body.pos[2]], rectW, rectH);
    const R = body.radius * body.displayScale;
    const sx = ground[0] + R * (0.07 + lift * 0.16);
    const sy = ground[1] + R * (0.42 + lift * 0.10);
    const sr = R * (0.95 + lift * 0.30);
    const core = Math.exp(-lift * 2.6);
    ctx.globalAlpha = alpha * Math.max(0.12, 0.55 + core * 0.35 - lift * 0.14);
    const hh = sr * (0.30 + lift * 0.04);
    ctx.drawImage(shadowSprite, sx - sr, sy - hh, sr * 2, hh * 2);
    if (core > 0.05) {
      ctx.globalAlpha = alpha * 0.45 * core;
      const cr = R * 0.62;
      ctx.drawImage(shadowSprite, sx - cr, sy - cr * 0.30, cr * 2, cr * 0.60);
    }
  }
  ctx.restore();
}

/** Contorno luminoso che segue la faccia sopra (d4: silhouette triangolare, niente cerchi). */
function drawTopHighlight(
  ring: HTMLCanvasElement,
  bodies: Body[],
  rectW: number,
  rectH: number,
  dpr: number,
  alpha: number,
) {
  const ctx = ring.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, rectW, rectH);
  if (alpha <= 0) return;
  const project = (p: Vec3): [number, number] => projectPoint(p, rectW, rectH);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.lineJoin = "round";
  for (const body of bodies) {
    const geo = body.glDie.geo;
    const scale = body.radius * body.displayScale;
    ctx.beginPath();
    if (geo.sides === 4) {
      /* Niente cerchio sull'apice: contorno della silhouette triangolare
         del tetraedro (inviluppo convesso dei vertici proiettati). */
      const pts = geo.vertices.map((v) =>
        project(vAdd(body.pos, vScale(qRotate(body.quat, v), scale))),
      );
      const sorted = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const cross = (o: [number, number], a: [number, number], b: [number, number]) =>
        (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
      const lower: [number, number][] = [];
      for (const pt of sorted) {
        while (lower.length >= 2 && cross(lower[lower.length - 2] as [number, number], lower[lower.length - 1] as [number, number], pt) <= 0) lower.pop();
        lower.push(pt);
      }
      const upper: [number, number][] = [];
      for (let i = sorted.length - 1; i >= 0; i--) {
        const pt = sorted[i] as [number, number];
        while (upper.length >= 2 && cross(upper[upper.length - 2] as [number, number], upper[upper.length - 1] as [number, number], pt) <= 0) upper.pop();
        upper.push(pt);
      }
      const hull = [...lower.slice(0, -1), ...upper.slice(0, -1)];
      hull.forEach(([x, y], k) => {
        if (k === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
    } else {
      const { face } = topFace(body);
      face.verts.forEach((vi, k) => {
        const world = vAdd(
          body.pos,
          vScale(qRotate(body.quat, geo.vertices[vi] as Vec3), scale),
        );
        const [x, y] = project(world);
        if (k === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
    }
    ctx.fillStyle = "rgba(255,214,110,0.14)";
    ctx.fill();
    ctx.shadowColor = "rgba(245,197,66,0.95)";
    ctx.shadowBlur = 18;
    ctx.strokeStyle = "#f5c542";
    ctx.lineWidth = 4.5;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(255,255,255,0.9)";
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
  ctx.restore();
}

/* Overlay persistente: un solo contenitore, tre canvas e un solo contesto
 * WebGL riusati a ogni tiro. Tiri rapidi consecutivi sostituiscono subito
 * i dadi precedenti senza accumulare DOM, canvas, RAF o contesti. */
type Overlay = {
  container: HTMLDivElement;
  canvas: HTMLCanvasElement;
  shadow: HTMLCanvasElement;
  ring: HTMLCanvasElement;
  renderer: Renderer;
  raf: number;
  dprScale: number;
  slowFrames: number;
};
let overlay: Overlay | null = null;

function getOverlay(rect: DOMRect, keepRaf = false): Overlay | null {
  if (!overlay) {
    const container = document.createElement("div");
    container.setAttribute("aria-hidden", "true");
    container.style.cssText =
      "position:fixed;left:0;top:0;pointer-events:none;z-index:25;overflow:hidden;will-change:transform,opacity;";
    const mk = (absolute: boolean) => {
      const c = document.createElement("canvas");
      c.style.cssText = `${absolute ? "position:absolute;left:0;top:0;" : ""}display:block;`;
      container.appendChild(c);
      return c;
    };
    const shadow = mk(true);
    const canvas = mk(false);
    const ring = mk(true);
    document.body.appendChild(container);
    let renderer: Renderer;
    try {
      renderer = new Renderer(canvas);
    } catch {
      container.remove();
      return null;
    }
    overlay = { container, canvas, shadow, ring, renderer, raf: 0, dprScale: 1, slowFrames: 0 };
  }
  if (!keepRaf) {
    cancelAnimationFrame(overlay.raf);
    overlay.raf = 0;
    // Niente fotogramma del tiro precedente: canvas puliti subito.
    for (const c of [overlay.shadow, overlay.ring]) {
      c.getContext("2d")?.clearRect(0, 0, c.width, c.height);
    }
    const gl = overlay.renderer.gl;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  }
  const dpr = Math.min(1.75, window.devicePixelRatio || 1) * overlay.dprScale;
  overlay.container.style.width = `${rect.width}px`;
  overlay.container.style.height = `${rect.height}px`;
  overlay.container.style.display = "block";
  overlay.container.style.opacity = "1";
  for (const c of [overlay.shadow, overlay.canvas, overlay.ring]) {
    const w = Math.round(rect.width * dpr);
    const h = Math.round(rect.height * dpr);
    if (c.width !== w || c.height !== h) {
      c.width = w;
      c.height = h;
    }
    c.style.width = `${rect.width}px`;
    c.style.height = `${rect.height}px`;
  }
  return overlay;
}

function startRoll(specs: DiceSpec[], finish: (values: number[] | null) => void) {
  const { rect, headerBottom } = sheetRect();
  const visLeft = clamp(rect.left, 0, window.innerWidth);
  const visRight = clamp(rect.right, 0, window.innerWidth);
  const visTop = clamp(Math.max(rect.top, headerBottom), 0, window.innerHeight);
  const visBottom = clamp(rect.bottom, 0, window.innerHeight);
  const visW = visRight - visLeft;
  const visH = visBottom - visTop;
  if (visW < 160 || visH < 200) {
    finish(null);
    return;
  }
  const localLeft = visLeft - rect.left;
  const localTop = visTop - rect.top;
  const localRight = visRight - rect.left;
  const localBottom = visBottom - rect.top;

  // Espandi le specifiche: il d100 è decine + unità.
  type Planned = { sides: number; tens: boolean; group: number };
  const planned: Planned[] = [];
  let group = 0;
  for (const spec of specs) {
    for (let i = 0; i < spec.count; i++) {
      if (spec.sides === 100) {
        planned.push({ sides: 10, tens: true, group });
        planned.push({ sides: 10, tens: false, group });
      } else {
        planned.push({ sides: spec.sides, tens: false, group });
      }
      group += 1;
    }
  }
  const groupCount = group;

  // Dadi grandi e leggibili, ridotti solo se sono tanti o lo spazio è poco.
  let diameter = clamp(Math.min(visW, visH) * 0.27, 86, 152);
  if (planned.length > 4) diameter *= Math.max(0.55, Math.sqrt(4 / planned.length));
  diameter = Math.min(diameter, visW * 0.42, visH * 0.36);
  const radius = diameter / 2;
  const margin = 12;

  let headroom = diameter * 1.55;
  let alertZone = 82;
  const needed = margin * 2 + diameter + headroom + alertZone;
  if (needed > visH) {
    const excess = needed - visH;
    const cutHead = Math.min(excess * 0.6, headroom - diameter * 0.7);
    headroom -= Math.max(0, cutHead);
    alertZone = Math.max(10, alertZone - Math.max(0, excess - Math.max(0, cutHead)));
  }
  const arena: Arena = {
    minX: localLeft + margin,
    maxX: localRight - margin,
    minZ: localTop + margin + headroom,
    maxZ: localBottom - margin - alertZone,
    topLocal: localTop + margin,
  };
  if (arena.maxZ - arena.minZ < diameter * 1.1) {
    arena.minZ = localTop + margin + diameter * 0.8;
    arena.maxZ = localBottom - margin;
  }

  const ov = getOverlay(rect);
  if (!ov) {
    finish(null);
    return;
  }
  const { container, shadow, ring, renderer } = ov;
  const dpr = Math.min(1.75, window.devicePixelRatio || 1) * ov.dprScale;

  // Misure bilanciate per tipo, come in un set vero: il cubo ha facce
  // larghe ma ingombro minore a parita di raggio, il d20 facce piccole.
  const sizeFactor: Record<number, number> = {
    4: 0.98, 6: 1.12, 8: 1.0, 10: 1.0, 12: 0.98, 20: 1.02,
  };
  const bodies: Body[] = planned.map((plan, i) => {
    const glDie = renderer.dieFor(plan.sides, plan.tens);
    const bodyRadius = radius * (sizeFactor[plan.sides] ?? 1);
    const cols = Math.ceil(Math.sqrt(planned.length));
    const col = i % cols;
    const row = Math.floor(i / cols);
    const spawnW = Math.min(arena.maxX - arena.minX - diameter, cols * diameter * 1.15);
    const x =
      (arena.minX + arena.maxX) / 2 - spawnW / 2 + (col + 0.5) * (spawnW / cols) +
      rand(-diameter * 0.3, diameter * 0.3);
    const z =
      arena.minZ + radius + row * diameter * 0.9 +
      rand(-diameter * 0.25, Math.max(diameter * 0.35, (arena.maxZ - arena.minZ) * 0.22));
    const throwAngle = rand(0, Math.PI * 2);
    const throwSpeed = rand(240, 560);
    const body: Body = {
      glDie,
      group: plan.group,
      tens: plan.tens,
      radius: bodyRadius,
      pos: [
        clamp(x, arena.minX + bodyRadius * 1.42, arena.maxX - bodyRadius * 1.42),
        diameter * rand(0.7, 1.7),
        clamp(z, arena.minZ + bodyRadius * 1.42, arena.maxZ - bodyRadius * 1.42),
      ],
      vel: [
        Math.cos(throwAngle) * throwSpeed * 0.8 +
          ((arena.minX + arena.maxX) / 2 - x) * rand(0.15, 0.55),
        rand(150, 480),
        Math.sin(throwAngle) * throwSpeed,
      ],
      quat: randomQuat(),
      angVel: [rand(-14, 14), rand(-9, 9), rand(-14, 14)],
      settledFor: 0,
      value: 0,
      displayScale: 1,
    };
    return body;
  });

  let last = performance.now();
  let simTime = 0;
  let resolved = false;
  let fadeStart = 0;
  const startedAt = performance.now();

  const cleanup = () => {
    cancelAnimationFrame(ov.raf);
    ov.raf = 0;
    container.style.display = "none";
    if (active && active.bodies === bodies) active = null;
  };
  active = { finish, bodies, groupCount, cleanup };

  const frame = (now: number) => {
    ov.raf = requestAnimationFrame(frame);
    const rawDt = (now - last) / 1000;
    const dt = clamp(rawDt, 0, 1 / 30);
    last = now;
    // DPR adattivo: se i frame restano lenti, risoluzione interna giu.
    if (rawDt > 0.024 && ov.dprScale > 0.65) {
      if (++ov.slowFrames >= 24) {
        ov.slowFrames = 0;
        ov.dprScale *= 0.8;
        getOverlay(rect, true);
      }
    } else if (ov.slowFrames > 0) {
      ov.slowFrames -= 1;
    }

    // L'overlay segue la scheda se la pagina scorre: i dadi restano sopra
    // la scheda e vengono ritagliati ai bordi visibili (barra nera inclusa).
    const { rect: r2, headerBottom: hb2 } = sheetRect();
    container.style.transform = `translate(${r2.left}px, ${r2.top}px)`;
    const clipTop = clamp(Math.max(hb2, 0) - r2.top, 0, r2.height);
    const clipBottom = clamp(r2.bottom - window.innerHeight, 0, r2.height);
    const clipLeft = clamp(-r2.left, 0, r2.width);
    const clipRight = clamp(r2.right - window.innerWidth, 0, r2.width);
    container.style.clipPath = `inset(${clipTop}px ${clipRight}px ${clipBottom}px ${clipLeft}px)`;

    if (!resolved) {
      simTime += dt;
      const sub = Math.max(1, Math.round(dt / (1 / 240)));
      const h = dt / sub;
      for (let s = 0; s < sub; s++) {
        for (const body of bodies) stepBody(body, h, arena);
        collideBodies(bodies);
      }
      let allSettled = true;
      for (const body of bodies) {
        const speed = Math.hypot(body.vel[0], body.vel[2]);
        const onFloor = body.vel[1] === 0 && body.pos[1] <= restHeight(body) + 1.5;
        if (onFloor && speed < 26 && vLen(body.angVel) < 1.6 && isStable(body)) {
          body.settledFor += dt;
        } else if (onFloor && speed < 7 && simTime > 1.6) {
          body.settledFor += dt;
        } else {
          body.settledFor = 0;
        }
        if (body.settledFor < 0.22) allSettled = false;
      }
      const timedOut = simTime > 5.2 || now - startedAt > 9000;
      if ((allSettled && simTime > 0.9) || timedOut) {
        for (const body of bodies) {
          body.quat = settleQuat(body);
          body.pos[1] = restHeight(body);
          body.vel = [0, 0, 0];
          body.angVel = [0, 0, 0];
          body.value = readValue(body);
        }
        resolved = true;
        fadeStart = now + 3400;
        if (active && active.bodies === bodies) active = null;
        finish(valuesOf(bodies, groupCount));
      }
    }

    let alpha = 1;
    if (resolved && now > fadeStart) {
      alpha = clamp(1 - (now - fadeStart) / 700, 0, 1);
      if (alpha <= 0) {
        cleanup();
        return;
      }
    }
    container.style.opacity = String(alpha);
    if (resolved) {
      // Ingrandimento dolce a riposo, restando dentro i bordi della scheda.
      for (const body of bodies) {
        body.displayScale += (1.16 - body.displayScale) * clamp(dt * 6, 0, 1);
        const r = body.radius * body.displayScale * 1.38;
        body.pos[0] = clamp(body.pos[0], arena.minX + r, arena.maxX - r);
        body.pos[2] = clamp(body.pos[2], arena.minZ + r, arena.maxZ - r);
        body.pos[1] = restHeight(body) * body.displayScale;
      }
    }
    renderer.draw(bodies, rect.width, rect.height, 1, resolved);
    drawContactShadows(shadow, bodies, rect.width, rect.height, dpr, alpha);
    drawTopHighlight(ring, bodies, rect.width, rect.height, dpr, resolved ? alpha : 0);
  };
  ov.raf = requestAnimationFrame(frame);
}

/* ---------------- formule di danno ---------------- */
export type DamageFormula = {
  specs: DiceSpec[];
  modifier: number;
  formula: string;
};

/** Legge una formula tipo «2d6 + 1», «1d10+4 tagliente», «1d8 + 1d6». */
export function parseDamageFormula(text: string): DamageFormula | null {
  const diceRe = /(\d*)\s*d\s*(100|20|12|10|8|6|4)\b/gi;
  const specs: DiceSpec[] = [];
  const parts: string[] = [];
  let match: RegExpExecArray | null;
  let lastEnd = 0;
  let modifier = 0;
  let found = false;
  while ((match = diceRe.exec(text)) !== null) {
    const count = match[1] ? Number.parseInt(match[1], 10) : 1;
    const sides = Number.parseInt(match[2] as string, 10);
    if (count < 1 || count > 20) continue;
    // Segno prima del gruppo (es. «+ 1d6»): resta nella formula mostrata.
    const between = text.slice(lastEnd, match.index);
    if (found && /-/.test(between)) continue;
    specs.push({ sides, count });
    parts.push(`${count}d${sides}`);
    found = true;
    lastEnd = match.index + match[0].length;
  }
  if (!found) return null;
  const tail = text.slice(lastEnd);
  // Modificatore anche dopo il tipo di danno: «2d6 contundenti +1».
  const modMatch = /([+-])\s*(\d+)\b/.exec(tail.slice(0, 32));
  if (modMatch) {
    modifier = Number.parseInt(modMatch[2] as string, 10) * (modMatch[1] === "-" ? -1 : 1);
  }
  const formula =
    parts.join(" + ") + (modifier !== 0 ? ` ${modifier > 0 ? "+" : "−"} ${Math.abs(modifier)}` : "");
  return { specs, modifier, formula };
}
