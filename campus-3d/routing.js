// East and south in metres, in the same local frame as plan.json.
export function projectFix({ latitude, longitude }) {
  return [(longitude - 79.553) * 105900, (18.026 - latitude) * 110700];
}
export const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export function approach(place) {
  // A point on the entrance side helps choose the right road. It is never an
  // extra graph edge. Unknown outlines have no assumed front door.
  const forward = place.outline
    ? 0
    : ({ canal: 0, gate1: 0, gate2: 0, phule: 41, newgirls: 29, rocks: 21, statue: 5, mast: 4 }[place.id] ??
      place.d / 2 + 5);
  const side = place.id === 'mess' ? -5.6 : 0;
  return [
    place.x + forward * Math.sin(place.a) + side * Math.cos(place.a),
    place.z + forward * Math.cos(place.a) - side * Math.sin(place.a),
  ];
}
function closest(p, a, b) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz)));
  return [a[0] + t * dx, a[1] + t * dz];
}
// Never attach a GPS fix to a road on the far bank, even if it is closer.
// A route on the bridge itself remains valid.
function crossesWater(a, b, canal) {
  function side([x, z], [u, v], [i, j]) {
    return (u - x) * (j - z) - (v - z) * (i - x);
  }
  for (let i = 1; i < canal.length; i++) {
    const p = canal[i - 1],
      q = canal[i];
    if (side(p, q, a) * side(p, q, b) < 0 && side(a, b, p) * side(a, b, q) < 0) return true;
  }
  return false;
}
export function createNetwork(roads, mappedCount, canal = []) {
  const vertices = new Map(),
    edges = [];
  function node(point) {
    const key = point.join();
    if (!vertices.has(key)) vertices.set(key, { point, edges: [] });
    return vertices.get(key);
  }
  // Only shared vertices are junctions. Don't infer crossings from proximity.
  roads.forEach(({ type, p }, i) => {
    if (!['residential', 'service', 'track', 'path'].includes(type)) return;
    for (let j = 1; j < p.length; j++) {
      const a = node(p[j - 1]),
        b = node(p[j]);
      if (a === b) continue;
      const edge = { a, b, length: distance(a.point, b.point), estimated: i >= mappedCount };
      a.edges.push(edge);
      b.edges.push(edge);
      edges.push(edge);
    }
  });
  // Exclude disconnected residential fragments around the edges of the extract.
  const reached = new Set([vertices.get(roads[0].p[0].join())]);
  for (const n of reached) for (const { a, b } of n.edges) reached.add(a === n ? b : a);
  const connected = edges.filter((e) => reached.has(e.a));
  function snap(point) {
    let best;
    for (const edge of connected) {
      const at = closest(point, edge.a.point, edge.b.point);
      const gap = distance(point, at);
      if ((!best || gap < best.gap) && !crossesWater(point, at, canal)) best = { edge, at, gap };
    }
    return best;
  }
  // Run Dijkstra from both ends of the destination segment once per choice.
  // New GPS fixes reuse the shortest-path tree, even after a wrong turn.
  function to(place) {
    const goal = snap(approach(place));
    if (!goal) return () => null;
    const paths = new Map(),
      queue = new Set();
    function relax(node, cost, next, edge) {
      if (cost >= (paths.get(node)?.cost ?? Infinity)) return;
      paths.set(node, { cost, next, edge });
      queue.add(node);
    }
    for (const n of [goal.edge.a, goal.edge.b]) relax(n, distance(n.point, goal.at), null, goal.edge);
    while (queue.size) {
      let current;
      for (const n of queue) if (!current || paths.get(n).cost < paths.get(current).cost) current = n;
      queue.delete(current);
      for (const edge of current.edges) {
        const other = edge.a === current ? edge.b : edge.a;
        relax(other, paths.get(current).cost + edge.length, current, edge);
      }
    }
    return (position) => {
      const start = snap(position);
      if (!start) return null;
      const points = [start.at];
      let length = 0,
        estimated = false;
      function append(point, edge) {
        const segment = distance(points.at(-1), point);
        if (segment < 0.001) return;
        length += segment;
        estimated ||= edge.estimated;
        points.push(point);
      }
      if (start.edge !== goal.edge) {
        const { a, b } = start.edge;
        const cost = (n) => distance(n.point, start.at) + paths.get(n).cost;
        let n = cost(a) < cost(b) ? a : b;
        append(n.point, start.edge);
        while (n) {
          const { next, edge } = paths.get(n);
          append(next ? next.point : goal.at, edge);
          n = next;
        }
      } else append(goal.at, goal.edge);
      return { points, length, estimated, startGap: start.gap, endGap: goal.gap };
    };
  }
  return { to, snap };
}

const bearing = (a, b) => Math.atan2(b[0] - a[0], a[1] - b[1]);
export function directions(points) {
  if (points.length < 2) return null;
  // Ignore tiny segments near a GPS projection when describing the current leg.
  let i = points.length > 2 && distance(points[0], points[1]) < 3 ? 1 : 0;
  const first = bearing(points[i], points[i + 1]);
  const heading = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'][
    (Math.round((first * 4) / Math.PI) + 8) % 8
  ];
  let meters = i ? distance(points[0], points[1]) : 0;
  for (; i + 2 < points.length; i++) {
    const [a, b, c] = [points[i], points[i + 1], points[i + 2]];
    meters += distance(a, b);
    const angle = bearing(b, c) - bearing(a, b);
    const turn = Math.atan2(Math.sin(angle), Math.cos(angle));
    if (Math.abs(turn) >= Math.PI / 6) return { heading, meters, turn: turn > 0 ? 'right' : 'left' };
  }
  return { heading };
}
