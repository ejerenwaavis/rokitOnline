import { createFileRoute, Outlet, Link, useSearch, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { DotPattern } from "@/components/ui/dot-pattern-1";
import { Button } from "@/components/ui/button";
import { RokitSiteFooter } from "@/components/rokit-site-footer";
import { RokitSiteHeader } from "@/components/rokit-site-header";
import { publicTools } from "@/lib/rokit-public-offerings";
import { mapTutorialToIdeaArticle, type LiveIdeaArticle } from "@/lib/live-adapters";

export const Route = createFileRoute("/ideas")({ component: Outlet });

export function IdeasPage() {
  const search = useSearch({ from: "/ideas/" });
  const [topic, setTopic] = useState("All");
  const [articles, setArticles] = useState<LiveIdeaArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate({ from: "/ideas/" });
  const format = search.format ?? "All";

  useEffect(() => {
    let active = true;
    fetch("/api/tutorials?limit=50")
      .then((res) => (res.ok ? res.json() : { tutorials: [] }))
      .then((data) => {
        if (!active) return;
        const rows = Array.isArray(data?.tutorials) ? data.tutorials : Array.isArray(data) ? data : [];
        setArticles(rows.map(mapTutorialToIdeaArticle));
      })
      .catch(() => {
        if (active) setArticles([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const topics = useMemo(() => {
    const set = new Set<string>();
    for (const a of articles) {
      if (a.topic) set.add(a.topic);
    }
    return Array.from(set);
  }, [articles]);

  const featured = articles.find((article) => article.featured) || articles[0];
  const visible = articles.filter(
    (article) =>
      (topic === "All" || article.topic === topic) &&
      (format === "All" || article.format === format)
  );

  return (
    <div className="min-h-screen bg-paper font-body text-night">
      <RokitSiteHeader />
      <main>
        <section className="mx-auto grid max-w-site grid-cols-12 content-center gap-8 px-gutter py-section">
          <div className="col-span-12 md:col-span-10">
            <p className="section-label !text-night/65">Ideas</p>
            <h1 className="mt-7 max-w-[14ch] font-display text-4xl leading-tight md:text-7xl">
              The Work Taught Us. We Wrote It Down.
            </h1>
            <p className="mt-8 max-w-[56ch] text-lg leading-relaxed text-night/75">
              Practice, experience and perspective. Writing shaped by the work.
            </p>
          </div>
        </section>

        {featured && (
          <section className="bg-night text-paper">
            <div className="mx-auto grid max-w-site grid-cols-12 gap-8 px-gutter py-section">
              <div className="col-span-12 md:col-span-7">
                <p className="section-label">Featured · {featured.topic}</p>
                <h2 className="mt-6 max-w-[13ch] font-display text-4xl md:text-5xl">{featured.title}</h2>
                {featured.deck && (
                  <p className="mt-5 font-display text-2xl italic text-signal">{featured.deck}</p>
                )}
                <Link to="/ideas/$slug" params={{ slug: featured.slug }} className="action-link mt-8 min-h-11 text-paper hover:text-signal">
                  Read the idea<ArrowRight aria-hidden="true" />
                </Link>
              </div>
              {featured.cover && (
                <figure className="col-span-10 col-start-3 md:col-span-4 md:col-start-9">
                  <img src={featured.cover.src} alt={featured.cover.alt} width={640} height={640} loading="lazy" className="aspect-square w-full object-cover" />
                  <figcaption className="mt-3 text-xs text-neutral">{featured.cover.caption}</figcaption>
                </figure>
              )}
            </div>
          </section>
        )}

        <section className="relative border-y border-night/20">
          <DotPattern className="text-night/15" />
          <div className="relative mx-auto max-w-site px-gutter py-10">
            <h2 className="section-label !text-night/65">From the work to the next question</h2>
            <ol className="mt-6 grid grid-cols-2 gap-4 text-xs uppercase sm:grid-cols-4">
              {["Work", "Experience", "Insight", "Idea", "Research", "Framework", "Tool", "Action"].map((stage, index) => (
                <li key={stage} className="border-l-2 border-signal bg-paper py-2 pl-3">
                  <span className="mr-2 text-night/65">0{index + 1}</span>{stage}
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto max-w-site px-gutter py-section">
          {topics.length > 0 && (
            <>
              <h2 className="section-label !text-night/65">Topics</h2>
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2" role="group" aria-label="Filter Ideas by topic">
                {["All", ...topics].map((item) => (
                  <Button key={item} variant="ghost" aria-pressed={topic === item} onClick={() => setTopic(item)} className="min-h-11 rounded-none px-0 text-night hover:bg-transparent hover:text-signal aria-pressed:underline">
                    {item}
                  </Button>
                ))}
              </div>
            </>
          )}

          <h2 className="section-label mt-10 !text-night/65">Latest</h2>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-b border-night/20 pb-5" role="group" aria-label="Filter Ideas by format">
            {["All", "Practical answer", "Story & lesson", "Perspective", "Founder note", "Framework"].map((item) => (
              <Button
                key={item}
                variant="ghost"
                aria-pressed={format === item}
                onClick={() => void navigate({ search: { format: item === "All" ? undefined : item as NonNullable<typeof search.format> }, resetScroll: false })}
                className="min-h-11 rounded-none px-0 text-xs text-night hover:bg-transparent hover:text-signal aria-pressed:underline"
              >
                {item === "Story & lesson" ? "Stories & Lessons" : item === "Perspective" ? "Perspectives" : item === "Framework" ? "Frameworks" : item}
              </Button>
            ))}
          </div>

          <p className="sr-only" role="status">{visible.length} published pieces</p>
          {loading ? (
            <p className="py-10 text-sm text-night/75">Loading published ideas…</p>
          ) : visible.length ? (
            visible.map((article) => (
              <Link
                key={article.slug}
                to="/ideas/$slug"
                params={{ slug: article.slug }}
                className="group grid gap-6 border-b border-night/20 py-8 md:grid-cols-[minmax(0,.4fr)_minmax(0,1fr)_auto]"
              >
                <span className="text-xs text-night/65">
                  {article.topic}{article.readTime ? ` · ${article.readTime}` : ""}
                </span>
                <div>
                  <h3 className="font-display text-2xl group-hover:text-signal">{article.title}</h3>
                  {article.deck && <p className="mt-3 text-sm text-night/75">{article.deck}</p>}
                </div>
                <ArrowRight className="text-signal" aria-hidden="true" />
              </Link>
            ))
          ) : (
            <p className="py-10 text-sm text-night/75">
              No published pieces in this selection yet. New notes and frameworks appear here as soon as they are published.
            </p>
          )}
        </section>

        <section className="bg-night text-paper">
          <div className="mx-auto max-w-site px-gutter py-section">
            <p className="section-label">Tools &amp; knowledge</p>
            <h2 className="mt-5 max-w-[22ch] font-display text-3xl md:text-4xl">Templates Start Blank. Problems Don’t.</h2>
            <div className="mt-8 border-t border-paper/20">
              {publicTools.map((tool) => (
                <article key={tool.title} className="grid gap-4 border-b border-paper/20 py-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
                  <h3 className="font-display text-xl">{tool.title}</h3>
                  <p className="text-sm leading-relaxed text-neutral">{tool.copy}</p>
                  <span className="text-xs uppercase text-signal">{tool.maturity}</span>
                </article>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-6">
              <Link to="/start-a-project" search={{ route: "build-my-brief" }} className="action-link min-h-11 text-signal hover:text-paper">
                Build Your Brief<ArrowRight aria-hidden="true" />
              </Link>
              <Link to="/tools" className="action-link min-h-11 text-paper hover:text-signal">
                Explore Tools<ArrowRight aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-14 grid gap-6 border-t border-paper/20 pt-10 md:grid-cols-2">
              <div>
                <p className="section-label">Lab / Experiments</p>
                <h2 className="mt-5 max-w-[23ch] font-display text-3xl">If We Keep Solving It, We Should Stop Starting Over.</h2>
              </div>
              <div className="self-end">
                <p className="max-w-[45ch] text-sm leading-relaxed text-neutral">Recurring questions, practical tests and honest stages of development.</p>
                <Link to="/lab" className="action-link mt-6 min-h-11 text-signal hover:text-paper">
                  Explore Lab<ArrowRight aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-site px-gutter py-14">
          <Link to="/start-a-project" className="action-link min-h-12 text-night hover:text-signal">
            Start With What You Have.<ArrowRight aria-hidden="true" />
          </Link>
        </section>
      </main>
      <RokitSiteFooter />
    </div>
  );
}
