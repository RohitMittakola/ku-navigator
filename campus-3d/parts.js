// Nested building frames share the scene's instanced primitives and collisions.
const { sin, cos, PI } = Math,
  steel = '#394349';
export function local(t, x, z, a, k = 1) {
  const trans = (u, v) => [x + k * (u * cos(a) + v * sin(a)), z + k * (v * cos(a) - u * sin(a))];
  function put(shape, u, y, v, w, h, d, col, b = 0, ...tilt) {
    const [X, Z] = trans(u, v);
    t.put(shape, X, y, Z, w * k, h, d * k, col, a + b, ...tilt);
  }
  return { put, box: (...p) => put('box', ...p), cyl: (...p) => put('round', ...p) };
}

export function bike(t, x, z, a) {
  const b = local(t, x, z, a);
  for (const s of [-1, 1]) {
    b.cyl(0, 0.31, s * 0.69, 0.61, 0.15, 0.61, '#202126', 0, PI / 2);
    b.cyl(0, 0.31, s * 0.69, 0.42, 0.165, 0.42, '#686c6c', 0, PI / 2);
    b.cyl(0, 0.31, s * 0.69, 0.345, 0.18, 0.345, '#20212a', 0, PI / 2);
    for (let i = 0; i < 5; i++)
      b.box(0, 0.31, s * 0.69, 0.185, 0.025, 0.36, '#aaa9a6', 0, 0, (i * Math.PI) / 5);
    b.cyl(0.34 * s, 1.2, 0.54, 0.038, 0.29, 0.036, steel, 0, -s * 0.3);
    b.put('smooth', 0.4 * s, 1.35, 0.54, 0.17, 0.12, 0.09, '#afbab9');
  }
  b.box(0, 0.55, -0.14, 0.47, 0.43, 1.03, '#30343b');
  b.box(0, 0.81, -0.29, 0.45, 0.17, 0.91, '#25232a');
  b.put('smooth', 0, 0.76, 0.24, 0.52, 0.43, 0.69, Math.abs(x) % 2 > 1 ? '#943834' : '#36434a', 0, 0, -0.25);
  b.box(-0.23, 0.36, -0.38, 0.12, 0.12, 0.87, '#a9b1b1', 0, 0, 0.12);
  b.box(0, 0.63, -0.85, 0.35, 0.15, 0.07, '#ac2419');
  b.box(0, 0.48, -0.9, 0.29, 0.13, 0.04, '#eceade');
  b.box(0, 0.73, 0.6, 0.1, 0.86, 0.12, '#99938f', 0, 0, -0.22);
  b.box(0, 1.1, 0.51, 0.78, 0.07, 0.09, steel);
  b.box(0, 0.97, 0.68, 0.31, 0.19, 0.11, '#fff9d1');
}
