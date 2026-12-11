import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useParams } from "react-router-dom";
import { IdeaArticle } from "@/components/idea-article";
import { RokitNotFound } from "@/components/rokit-not-found";
import { RokitSiteHeader } from "@/components/rokit-site-header";
import { RokitSiteFooter } from "@/components/rokit-site-footer";
import { mapTutorialToIdeaArticle, type LiveIdeaArticle } from "@/lib/live-adapters";

export const Route = createFileRoute("/ideas/$slug")({
  component: ArticlePage,
});

function ArticlePage() {
  const { slug } = useParams();
  const [article, setArticle] = useState<LiveIdeaArticle | null>(null);
  const [related, setRelated] = useState<LiveIdeaArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    if (!slug) {
      setMissing(true);
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setMissing(false);

    Promise.all([
      fetch(`/api/tutorials/${encodeURIComponent(slug)}`).then((r) => (r.ok ? r.json() : null)),
      fetch("/api/tutorials?limit=12").then((r) => (r.ok ? r.json() : { tutorials: [] })),
    ])
      .then(([doc, allData]) => {
        if (!active) return;
        if (!doc) {
          setMissing(true);
          return;
        }
        const mapped = mapTutorialToIdeaArticle(doc);
        setArticle(mapped);
        const rows = Array.isArray(allData?.tutorials) ? allData.tutorials : [];
        setRelated(
          rows
            .map(mapTutorialToIdeaArticle)
            .filter((item: LiveIdeaArticle) => item.slug !== mapped.slug)
            .slice(0, 3)
        );
      })
      .catch(() => {
        if (active) setMissing(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-dvh bg-paper font-body text-night">
        <RokitSiteHeader />
        <main className="mx-auto max-w-site px-gutter py-section text-sm text-night/70">
          Loading article…
        </main>
        <RokitSiteFooter />
      </div>
    );
  }

  if (missing || !article) {
    return <RokitNotFound />;
  }

  return <IdeaArticle article={article} relatedArticles={related} />;
}
