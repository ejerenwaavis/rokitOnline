import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useParams } from "react-router-dom";
import { WorkCase } from "@/components/work-case";
import { RokitNotFound } from "@/components/rokit-not-found";
import { RokitSiteHeader } from "@/components/rokit-site-header";
import { RokitSiteFooter } from "@/components/rokit-site-footer";
import { mapPortfolioToWorkProject, type LiveWorkProject } from "@/lib/live-adapters";

export const Route = createFileRoute("/work/$slug")({
  component: WorkProjectPage,
});

function WorkProjectPage() {
  const { slug } = useParams();
  const [project, setProject] = useState<LiveWorkProject | null>(null);
  const [related, setRelated] = useState<LiveWorkProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFoundState, setNotFoundState] = useState(false);

  useEffect(() => {
    if (!slug) {
      setNotFoundState(true);
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setNotFoundState(false);

    Promise.all([
      fetch(`/api/portfolio/${encodeURIComponent(slug)}`).then((r) => (r.ok ? r.json() : null)),
      fetch("/api/portfolio").then((r) => (r.ok ? r.json() : [])),
    ])
      .then(([item, allItems]) => {
        if (!active) return;
        if (!item) {
          setNotFoundState(true);
          return;
        }
        const mapped = mapPortfolioToWorkProject(item);
        setProject(mapped);
        if (Array.isArray(allItems)) {
          const others = allItems
            .map(mapPortfolioToWorkProject)
            .filter((p) => p.slug !== mapped.slug && p._id !== mapped._id)
            .slice(0, 3);
          setRelated(others);
        }
      })
      .catch(() => {
        if (active) setNotFoundState(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-night font-body text-paper">
        <RokitSiteHeader />
        <main className="mx-auto max-w-site px-gutter py-section text-sm text-neutral">
          Loading case study…
        </main>
        <RokitSiteFooter />
      </div>
    );
  }

  if (notFoundState || !project) {
    return <RokitNotFound />;
  }

  return <WorkCase project={project} relatedProjects={related} />;
}
