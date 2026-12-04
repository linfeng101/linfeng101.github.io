import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import SpotlightCard from "@/components/ui/SpotlightCard";
import FadeContent from "@/components/ui/FadeContent";
import { RiFileSearchLine } from "@remixicon/react";

type Result = { url: string; meta: { title?: string }; excerpt: string };
type Pagefind = { search(q: string): Promise<{ results: Array<{ data(): Promise<Result> }> }> };

function category(url: string) {
    if (url.startsWith("/gallery/")) return "Gallery";
    if (url.startsWith("/traces/")) return "Traces";
    if (url.startsWith("/projects/")) return "Projects";
    if (url.startsWith("/about/")) return "About";
    return "Blog";
}

// Pagefind produces excerpts with <mark> highlights. Treat the rest as text.
function excerptParts(excerpt: string) {
    const document = new DOMParser().parseFromString(excerpt, "text/html");
    return Array.from(document.body.childNodes).map((node, index) =>
        node.nodeName === "MARK" ? <mark key={index}>{node.textContent}</mark> : node.textContent
    );
}

export default function SearchResults() {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<Result[]>([]);
    const [resultCount, setResultCount] = useState(0);
    const [phase, setPhase] = useState<"idle" | "loading" | "ready" | "error">("idle");

    useEffect(() => {
        const q = (new URLSearchParams(window.location.search).get("q") || "").trim();
        setQuery(q);
        if (!q) return;
        let active = true;
        setPhase("loading");
        async function run() {
            try {
                const modulePath = `${import.meta.env.BASE_URL}pagefind/pagefind.js`;
                const index: Pagefind = await import(/* @vite-ignore */ modulePath);
                const response = await index.search(q);
                const records = await Promise.all(response.results.slice(0, 30).map((r) => r.data()));
                if (active) {
                    setResults(records);
                    setResultCount(response.results.length);
                    setPhase("ready");
                }
            } catch {
                if (active) setPhase("error");
            }
        }
        void run();
        return () => { active = false; };
    }, []);

    return (
        <div className="w-full">
            <header className="mb-12 md:mb-20 flex items-center justify-between gap-4">
                <p role="status" className="text-secondary-text font-mono text-xs md:text-sm tracking-widest uppercase">
                    {phase === "loading" ? "Searching…" : phase === "error" ? "Index unavailable" :
                        phase === "ready" ? `${resultCount} matches` : "Search the archive"}
                </p>
                <span className="inline-flex items-center gap-2 p-2 px-4 bg-black/5 dark:bg-white/10 rounded-full backdrop-blur-md border border-black/5 dark:border-white/5 text-xs font-mono uppercase tracking-widest">
                    <RiFileSearchLine size={15} aria-hidden="true" /> Full text
                </span>
            </header>
            <div className="w-full pb-24">
                <AnimatePresence mode="wait">
                    {phase === "loading" ? (
                        <div key="loading" aria-hidden="true" className="min-h-60 rounded-3xl animate-pulse bg-black/5 dark:bg-white/5" />
                    ) : phase === "error" ? (
                        <p key="error" role="alert">Search is temporarily unavailable. Reload to try again.</p>
                    ) : results.length ? (
                        <motion.div key="results" initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} className="flex flex-col gap-10 md:gap-16">
                            {results.map((entry, i) => (
                                <FadeContent key={entry.url} delay={Math.min(i, 5) * 75} duration={500} className="w-full">
                                    <SpotlightCard className="p-6 md:p-12 border border-black/5 dark:border-white/10">
                                        <article className="flex flex-col gap-4 relative">
                                            <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
                                                <a href={entry.url} className="hover:underline after:absolute after:inset-0">{entry.meta.title || "Untitled"}</a>
                                            </h2>
                                            <p className="text-secondary-text text-xs font-mono uppercase tracking-widest">{category(entry.url)}</p>
                                            <p className="search-excerpt text-sm md:text-base leading-relaxed">{excerptParts(entry.excerpt)}</p>
                                        </article>
                                    </SpotlightCard>
                                </FadeContent>
                            ))}
                            {resultCount > results.length && <p>Showing the first {results.length}. Refine the query for more specific results.</p>}
                        </motion.div>
                    ) : (
                        <p key="empty" className="text-secondary-text text-sm">
                            {query ? "No results. Try another search term." : "Use the search field in the navigation to find an article."}
                        </p>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
