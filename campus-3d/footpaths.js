import { distance, createNetwork } from './routing.js';
import plan from './plan.json';

// Short local searches connect free movement, doors and courtyards to the
// existing campus roads. They never supply wayfinding advice to GPS mode.
export function paths(campus) {
  const network = campus && createNetwork(campus.roads, plan.roads.length, campus.canalPath);
  return function journey(from, to, collision, indoors) {
    function open(a, b) {
      const n = Math.ceil(distance(a, b) / 0.19);
      for (let j = 1; j <= n; j++)
        if (!collision.clear(a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n)) return false;
      return true;
    }
    function join(a, b, unit) {
      if (open(a, b)) return [b];
      const costs = new Map(),
        queue = [];
      function push(x, z, g, parent) {
        const id = x * 100000 + z;
        if (g >= (costs.get(id) ?? Infinity)) return;
        const at = [a[0] + unit * x, a[1] + unit * z];
        if (parent && !open(parent.at, at)) return;
        costs.set(id, g);
        const v = { x, z, at, g, parent, f: g + 1.18 * distance(at, b) };
        let k = queue.length;
        while (k && queue[k - 1].f < v.f) k--;
        queue.splice(k, 0, v);
      }
      push(0, 0, 0, null);
      for (let j = 0; queue.length && j < 14000; j++) {
        let n = queue.pop();
        if (n.g > costs.get(n.x * 100000 + n.z)) continue;
        if (distance(n.at, b) < unit * 3 && open(n.at, b)) {
          const list = [b];
          while (n.parent) {
            if (!open(n.parent.at, list[0])) list.unshift(n.at);
            n = n.parent;
          }
          return list;
        }
        for (let x = -1; x <= 1; x++)
          for (let z = -1; z <= 1; z++) if (x || z) push(n.x + x, n.z + z, n.g + Math.hypot(x, z) * unit, n);
      }
      return null;
    }
    if (indoors) return join(from, to, 0.25);
    if (distance(from, to) < 120) {
      const local = join(from, to, 0.8) || join(from, to, 0.36);
      if (local) return local;
    }
    const road = network.to({ x: to[0], z: to[1], outline: true, a: 0 })(from);
    if (!road) return null;
    const result = [];
    let prior = from;
    for (const pt of [...road.points, to]) {
      const section = join(prior, pt, 1) || join(prior, pt, 0.39);
      if (!section) return null;
      result.push(...section);
      prior = pt;
    }
    return result;
  };
}
