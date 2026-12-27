// numbers of the giant wheel that the story needs without loading the 3D sets
export const WHEEL = { x: 4, y: 17, z: -11, r: 13, n: 16 };
export const cabinAt = (i: number, rot = 0): [number, number, number] => { const a = i / WHEEL.n * 6.2832 + rot; return [WHEEL.x + Math.sin(a) * WHEEL.r, WHEEL.y + Math.cos(a) * WHEEL.r - 3.1, WHEEL.z]; };
