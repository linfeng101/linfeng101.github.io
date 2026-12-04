import { useEffect, useState } from 'react';
import { RiArrowRightUpLine } from '@remixicon/react';
import CityRoadMap from './CityRoadMap';

export interface TraceDestination {
    id: string;
    name: string;
    environment: string;
    description: string;
    detailUrl: string;
    coordinates: string;
    dateStr: string;
}

export interface TraceYear {
    year: number;
    destinations: TraceDestination[];
}

interface TracesExplorerProps {
    data: TraceYear[];
}

export default function TracesExplorer({ data }: TracesExplorerProps) {
    const [selection, setSelection] = useState(() => ({ year: data[0]?.year, id: data[0]?.destinations[0]?.id }));

    // SSR uses a stable default; hydrate before honoring a detail-return link or shared selection.
    useEffect(() => {
        const applyLocation = () => {
            const params = new URLSearchParams(window.location.search);
            const current = data.find(group => group.year === Number(params.get('year'))) || data[0];
            if (!current) return;
            const destination = current.destinations.find(item => item.id === params.get('id')) || current.destinations[0];
            setSelection({ year: current.year, id: destination?.id });
        };
        applyLocation();
        window.addEventListener('popstate', applyLocation);
        return () => window.removeEventListener('popstate', applyLocation);
    }, [data]);

    function select(year: number, id?: string) {
        const group = data.find(item => item.year === year);
        const item = group?.destinations.find(item => item.id === id) || group?.destinations[0];
        if (!item) return;
        setSelection({ year, id: item.id });
        const url = new URL(window.location.href);
        url.searchParams.set('year', String(year));
        url.searchParams.set('id', item.id);
        window.history.replaceState(window.history.state, '', url);
    }

    const yearGroup = data.find(group => group.year === selection.year);
    const activeDest = yearGroup?.destinations.find(item => item.id === selection.id);
    if (!yearGroup || !activeDest) {
        return <p className="py-16 text-center font-mono text-sm text-secondary-text">暂无足迹。</p>;
    }

    return (
        <>
            <div aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none opacity-10 dark:opacity-[0.15]"
                style={{ maskImage: 'radial-gradient(ellipse 82% 78% at 53% 48%, black 33%, transparent 78%)' }}>
                <CityRoadMap mapId={activeDest.id} ambient />
            </div>
            <div className="relative z-10 mt-2 flex w-full flex-col items-start gap-5 pb-4 md:mt-4 md:flex-row md:gap-12 lg:gap-16">
                <aside className="w-full shrink-0 md:sticky md:top-36 md:w-48 lg:w-52 xl:w-56">
                    <nav aria-label="足迹年份" className="hidden flex-col gap-2 pt-1 md:flex">
                        {data.map(group => (
                            <button type="button" key={group.year} aria-pressed={group.year === selection.year}
                                onClick={() => select(group.year)}
                                className={`flex min-h-10 w-full cursor-pointer items-center justify-between rounded text-left font-mono focus-visible:outline-2 focus-visible:outline-offset-4 ${group.year === selection.year ? 'font-semibold text-primary-text' : 'text-secondary-text hover:text-primary-text'}`}>
                                <span className="flex items-center gap-2.5">
                                    <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full bg-primary-text ${group.year === selection.year ? 'opacity-100' : 'opacity-0'}`} />
                                    {group.year}
                                </span>
                                <span className="text-xs tabular-nums text-secondary-text">{String(group.destinations.length).padStart(2, '0')}</span>
                            </button>
                        ))}
                    </nav>
                    <label className="flex items-center justify-between gap-3 border-y border-black/10 py-2 font-mono text-sm dark:border-white/15 md:hidden">
                        <span>选择年份</span>
                        <select value={selection.year}
                            className="min-h-10 rounded-md border border-black/15 bg-white px-4 text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 dark:border-white/20 dark:bg-zinc-900 dark:text-white"
                            onChange={event => select(Number(event.currentTarget.value))}>
                            {data.map(group => <option key={group.year} value={group.year}>{group.year}</option>)}
                        </select>
                    </label>
                </aside>
                <section aria-label="足迹详情" className="min-w-0 w-full flex-1">
                    <nav aria-label="地点" className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-black/10 dark:border-white/15">
                        {yearGroup.destinations.map(item => (
                            <button type="button" key={item.id} aria-pressed={item.id === activeDest.id}
                                onClick={() => select(yearGroup.year, item.id)}
                                className={`min-h-10 cursor-pointer border-b-2 px-1 font-mono text-sm focus-visible:outline-2 focus-visible:outline-offset-2 ${item.id === activeDest.id ? 'border-current font-semibold text-primary-text' : 'border-transparent text-secondary-text hover:text-primary-text'}`}>
                                {item.name}
                            </button>
                        ))}
                    </nav>

                    <div aria-live="polite" className="sr-only">当前地点：{activeDest.name}，{activeDest.dateStr}</div>
                    <div className="flex flex-wrap justify-between gap-x-3 gap-y-2 font-mono text-xs text-secondary-text">
                        <span className="flex flex-wrap gap-x-2.5 gap-y-1 text-primary-text">
                            <span>{activeDest.environment}</span><span aria-hidden="true">/</span><span>{activeDest.coordinates}</span>
                        </span>
                        <span>{activeDest.dateStr}</span>
                    </div>
                    <p className="my-4 max-w-prose text-base leading-relaxed text-primary-text">{activeDest.description}</p>
                    <figure className="relative isolate overflow-hidden rounded-xl border border-black/10 bg-[#f4f4ef] text-zinc-800 dark:border-white/15 dark:bg-[#171c1a] dark:text-zinc-100">
                        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-35"
                            style={{ backgroundImage: 'radial-gradient(#7b817a 0.6px, transparent 0.6px)', backgroundSize: '14px 14px' }} />
                        <div className="relative z-10 flex justify-between gap-2 px-3 pt-3 font-mono text-[10px] tracking-wide sm:px-4">
                            <span>TRACE // {activeDest.name}</span><span aria-hidden="true">◌</span>
                        </div>
                        <div className="relative h-56 w-full sm:h-72 lg:h-80">
                            <CityRoadMap mapId={activeDest.id} />
                        </div>
                        <figcaption className="relative flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-black/10 px-3 py-2.5 font-mono text-[11px] dark:border-white/10 sm:px-4">
                            <span className="flex items-center gap-2">
                                <span aria-hidden="true" className="inline-block w-3.5 border-t-2 border-[#9c442b] dark:border-[#f2b997]" />
                                示例路线
                            </span>
                            <span>程序生成示意图 · 非真实街道</span>
                        </figcaption>
                    </figure>

                    <div className="mt-4 flex justify-end">
                        <a href={activeDest.detailUrl}
                            className="group inline-flex min-h-10 items-center gap-1.5 rounded px-1 text-sm text-primary-text underline decoration-black/30 underline-offset-4 transition-colors hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-3 dark:decoration-white/35">
                            阅读完整记录
                            <RiArrowRightUpLine aria-hidden="true" className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" />
                        </a>
                    </div>
                </section>
            </div>
        </>
    );
}
