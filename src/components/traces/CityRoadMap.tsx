import { useEffect, useMemo, useRef } from 'react';
import { createIllustrativeNetwork } from '@/utils/city-roads/illustrativeNetwork';
import { renderRoadsOnCanvas } from '@/utils/city-roads/renderRoadsCanvas';

interface CityRoadMapProps {
    mapId: string;
    className?: string;
    ambient?: boolean;
}

export default function CityRoadMap({ mapId, className = '', ambient = false }: CityRoadMapProps) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const network = useMemo(() => createIllustrativeNetwork(mapId), [mapId]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const root = document.documentElement;
        let frame = 0;
        const draw = () => renderRoadsOnCanvas({ canvas, network, ambient, isDark: root.classList.contains('dark') });
        const schedule = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(draw);
        };
        const resize = new ResizeObserver(schedule);
        const theme = new MutationObserver(schedule);
        resize.observe(canvas);
        theme.observe(root, { attributes: true, attributeFilter: ['class'] });
        schedule();
        return () => {
            cancelAnimationFrame(frame);
            resize.disconnect();
            theme.disconnect();
        };
    }, [network, ambient]);

    return <canvas ref={canvasRef} aria-hidden="true" className={`block w-full h-full pointer-events-none ${className}`} />;
}
