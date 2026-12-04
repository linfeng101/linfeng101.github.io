import type { MapPoint, RoadNetwork } from './illustrativeNetwork';

export interface RenderOptions {
    canvas: HTMLCanvasElement;
    network: RoadNetwork;
    isDark?: boolean;
    ambient?: boolean;
}

export function renderRoadsOnCanvas({
    canvas, network, isDark = false, ambient = false,
}: RenderOptions): void {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;

    // The ambient layer can cover the viewport; cap pixel density for low-cost rendering.
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.scale(dpr, dpr);
    const viewWidth = 300;
    const viewHeight = 200;
    const scale = Math.min(width / viewWidth, height / viewHeight) * (ambient ? 1.36 : 0.98);
    ctx.translate((width - viewWidth * scale) / 2, (height - viewHeight * scale) / 2);
    ctx.scale(scale, scale);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const draw = (points: readonly MapPoint[]) => {
        points.forEach(([x, y], index) => index === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
    };
    const stroke = (points: readonly MapPoint[], lineWidth: number, color: string) => {
        ctx.beginPath();
        draw(points);
        ctx.lineWidth = lineWidth;
        ctx.strokeStyle = color;
        ctx.stroke();
    };

    const darkInk = isDark ? '#deded7' : '#111916';
    stroke(network.boundary, 0.6, isDark ? '#4e5653' : '#abafaa');
    stroke(network.water, 13, ambient ? (isDark ? '#919b95' : '#8b998f') : (isDark ? '#313e42' : '#dbe4e4'));
    for (const road of network.roads) {
        stroke(road.points, road.major ? 0.87 : 0.47, isDark
            ? (road.major ? '#99a39f' : '#68736e')
            : (road.major ? '#65726d' : '#9aa49d'));
    }
    if (ambient) return;

    const accent = isDark ? '#f2b997' : '#9c442b';
    stroke(network.route, 4, isDark ? '#171c1a' : '#f2f2ec');
    stroke(network.route, 2, accent);
    const endpoints = [network.route[0], network.route[network.route.length - 1]];
    for (const [i, [x, y]] of endpoints.entries()) {
        ctx.beginPath();
        ctx.arc(x, y, 3.8, 0, Math.PI * 2);
        ctx.fillStyle = i ? darkInk : accent;
        ctx.fill();
        ctx.strokeStyle = isDark ? '#171c1a' : '#f2f2ec';
        ctx.lineWidth = 1.35;
        ctx.stroke();
    }
}
