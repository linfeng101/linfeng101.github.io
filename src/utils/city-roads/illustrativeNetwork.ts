/** Local illustrative geometry only. This is not a street map or an actual recorded route. */
export type MapPoint = readonly [number, number];
export type Road = { points: MapPoint[]; major?: boolean };
export type RoadNetwork = { roads: Road[]; route: MapPoint[]; boundary: MapPoint[]; water: MapPoint[] };

function randomFrom(id: string) {
    let state = 2166136261;
    for (const codePoint of id) {
        state = Math.imul(state ^ (codePoint.codePointAt(0) || 0), 16777619);
    }
    return () => {
        state = (Math.imul(state, 1664525) + 1013904223) | 0;
        return (state >>> 0) / 4294967296;
    };
}

export function createIllustrativeNetwork(id: string): RoadNetwork {
    const random = randomFrom(id);
    const roads: Road[] = [];
    const angle = (random() - 0.5) * 0.58;
    const sin = Math.sin(angle);
    const cos = Math.cos(angle);
    const bend = (random() - 0.5) * 14;
    const warp = (x: number, y: number): MapPoint => {
        const nx = x - 150;
        const ny = y - 100;
        return [150 + nx * cos - ny * sin + Math.sin(ny / 38) * bend,
            100 + nx * sin + ny * cos + Math.sin(nx / 33) * (bend / 2)];
    };
    const riverOffset = 49 + random() * 36;
    const bank = (y: number) => riverOffset + Math.sin((y - 10) / 33) * 13;
    const water = Array.from({ length: 39 }, (_, i) => {
        const y = i * 6 - 14;
        return warp(bank(y), y);
    });
    const boundary = [
        warp(8, 93), warp(32, 31), warp(94, 5), warp(164, 8), warp(229, 25),
        warp(279, 64), warp(289, 106), warp(252, 164), warp(194, 192),
        warp(99, 190), warp(37, 162), warp(8, 93),
    ];
    for (let row = 0; row < 19; row++) {
        const y = 14 + row * 9.2 + random() * 2;
        const indent = Math.pow((y - 98) / 92, 2) * 39;
        const bridge = row === 6 || row === 12;
        const start = 17 + indent;
        const end = 282 - indent + random() * 4;
        const middle = bank(y);
        for (const [left, right] of bridge ? [[start, end]] : [[start, middle - 9], [middle + 10, end]]) {
            if (right - left < 6) continue;
            const points: MapPoint[] = [];
            for (let x = left; x < right; x += 6) points.push(warp(x, y));
            points.push(warp(right, y));
            roads.push({ points, major: bridge || row % 4 === 0 });
        }
    }
    for (let col = 0; col < 29; col++) {
        const x = 19 + col * 9.25 + random() * 2.1;
        const indent = Math.pow((x - 150) / 139, 2) * 43;
        const start = 11 + indent + random() * 7;
        const end = 187 - indent;
        let points: MapPoint[] = [];
        for (let y = start; y <= end; y += 4) {
            if (Math.abs(x - bank(y)) < 9) {
                if (points.length > 1) roads.push({ points, major: col % 5 === 0 });
                points = [];
            } else {
                points.push(warp(x, y));
            }
        }
        if (points.length > 1) roads.push({ points, major: col % 5 === 0 });
    }
    const x = 115 + random() * 19;
    const y = 61 + random() * 18;
    const route = [[bank(125) - 27, 125], [x, 125], [x, y], [181, y],
        [181, y + 25], [225, y + 25]].map(([px, py]) => warp(px, py));
    return { roads, route, boundary, water };
}
