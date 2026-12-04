import test from 'node:test';
import assert from 'node:assert/strict';
import { createIllustrativeNetwork } from './illustrativeNetwork.ts';
import { renderRoadsOnCanvas } from './renderRoadsCanvas.ts';

test('illustrative maps are stable for a route and distinct across entries', () => {
    const id = '2026/san-francisco-05';
    assert.deepEqual(createIllustrativeNetwork(id), createIllustrativeNetwork(id));
    assert.notDeepEqual(createIllustrativeNetwork(id), createIllustrativeNetwork('2026/seattle-03'));
    const network = createIllustrativeNetwork(id);
    assert.ok(network.roads.length > 30);
    assert.equal(network.route.length, 6);
    for (const points of [network.route, network.water, network.boundary, ...network.roads.map(road => road.points)]) {
        assert.ok(points.length > 1);
        assert.ok(points.every(point => point.every(Number.isFinite)));
    }
});

test('small touch layouts draw the route; ambient canvases omit endpoints', () => {
    const network = createIllustrativeNetwork('2025/tokyo-04');
    const counters = { segments: 0, markers: 0 };
    const canvas = {
        width: 0, height: 0,
        getBoundingClientRect: () => ({ width: 320, height: 224 }),
        getContext: () => ({
            scale() {}, translate() {}, beginPath() {}, moveTo() {}, stroke() {}, fill() {},
            lineTo(x, y) { assert.ok(Number.isFinite(x) && Number.isFinite(y)); counters.segments++; },
            arc() { counters.markers++; },
        }),
    };
    globalThis.window = { devicePixelRatio: 3 };
    try {
        renderRoadsOnCanvas({ canvas, network });
        assert.equal(canvas.width, 640);
        assert.equal(canvas.height, 448);
        assert.ok(counters.segments > 100);
        assert.equal(counters.markers, 2);
        renderRoadsOnCanvas({ canvas, network, ambient: true, isDark: true });
        assert.equal(counters.markers, 2);
    } finally {
        delete globalThis.window;
    }
});
