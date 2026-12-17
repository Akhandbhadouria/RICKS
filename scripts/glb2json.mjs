// glb → a compact JSON the scene can build synchronously (no async loader inside Remotion's frame loop):
// every mesh primitive is baked to world space (node TRS applied), Y-up as glTF stores it, then merged by material.
//   node glb2json.mjs tank.glb tank.json
import fs from "node:fs";
const [inp, out] = process.argv.slice(2);
const buf = fs.readFileSync(inp);
let off = 12, json, bin;
while (off < buf.length) { const len = buf.readUInt32LE(off), type = buf.readUInt32LE(off + 4), chunk = buf.subarray(off + 8, off + 8 + len);
  if (type === 0x4e4f534a) json = JSON.parse(chunk.toString("utf8")); else bin = chunk; off += 8 + len; }
const acc = (i) => { const a = json.accessors[i], bv = json.bufferViews[a.bufferView], n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type];
  const T = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array, 5121: Uint8Array }[a.componentType], start = (bv.byteOffset ?? 0) + (a.byteOffset ?? 0);
  const stride = bv.byteStride; if (stride && stride !== n * T.BYTES_PER_ELEMENT) throw new Error("strided");
  return Array.from(new T(bin.buffer.slice(bin.byteOffset + start, bin.byteOffset + start + a.count * n * T.BYTES_PER_ELEMENT))); };
const mul = (a, b) => { const r = new Array(16).fill(0); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) r[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return r; };
const trs = (n) => { if (n.matrix) return n.matrix; const [x, y, z, w] = n.rotation ?? [0, 0, 0, 1], [sx, sy, sz] = n.scale ?? [1, 1, 1], [tx, ty, tz] = n.translation ?? [0, 0, 0];
  return [(1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx, 2 * (x * z - y * w) * sx, 0, 2 * (x * y - z * w) * sy, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + x * w) * sy, 0,
    2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz, (1 - 2 * (x * x + y * y)) * sz, 0, tx, ty, tz, 1]; };
const groups = new Map();
const visit = (ni, M) => { const n = json.nodes[ni], W = mul(M, trs(n));
  if (n.mesh !== undefined) for (const p of json.meshes[n.mesh].primitives) {
    const m = json.materials?.[p.material] ?? { name: "default" }, pbr = m.pbrMetallicRoughness ?? {}, key = m.name ?? "m" + p.material;
    let g = groups.get(key); if (!g) { g = { name: key, color: (pbr.baseColorFactor ?? [0.6, 0.6, 0.6, 1]).slice(0, 3), metallic: pbr.metallicFactor ?? 1, roughness: pbr.roughnessFactor ?? 1, P: [], N: [], I: [] }; groups.set(key, g); }
    const P = acc(p.attributes.POSITION), N = p.attributes.NORMAL !== undefined ? acc(p.attributes.NORMAL) : null, I = p.indices !== undefined ? acc(p.indices) : P.map((_, i) => i).filter((i) => i < P.length / 3);
    const base = g.P.length / 3;
    for (let i = 0; i < P.length; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2];
      g.P.push(W[0] * x + W[4] * y + W[8] * z + W[12], W[1] * x + W[5] * y + W[9] * z + W[13], W[2] * x + W[6] * y + W[10] * z + W[14]);
      if (N) { const a = N[i], b = N[i + 1], c = N[i + 2]; let nx = W[0] * a + W[4] * b + W[8] * c, ny = W[1] * a + W[5] * b + W[9] * c, nz = W[2] * a + W[6] * b + W[10] * c; const l = Math.hypot(nx, ny, nz) || 1; g.N.push(nx / l, ny / l, nz / l); } }
    for (const i of I) g.I.push(base + i);
  }
  for (const c of n.children ?? []) visit(c, W); };
const I4 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
for (const r of json.scenes[json.scene ?? 0].nodes) visit(r, I4);
const b64 = (arr, T) => Buffer.from(new T(arr).buffer).toString("base64");
const res = [...groups.values()].map((g) => ({ name: g.name, color: g.color, metallic: g.metallic, roughness: g.roughness, P: b64(g.P, Float32Array), N: g.N.length ? b64(g.N, Float32Array) : "", I: b64(g.I, Uint32Array) }));
fs.writeFileSync(out, JSON.stringify(res));
console.log(out, res.map((g) => `${g.name}:${g.P.length ? Buffer.from(g.P, "base64").length / 12 : 0}v`).join(" "));
