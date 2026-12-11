import type { WorkProject, Discipline } from "@/lib/work-projects";
import type { IdeaArticle } from "@/lib/ideas-content";

const DISCIPLINE_MAP: Record<string, Discipline> = {
  "brand-identity": "Brand & Identity",
  "branding": "Brand & Identity",
  "Brand & Identity": "Brand & Identity",
  "websites-digital": "Websites & Digital",
  "web-design": "Websites & Digital",
  "Websites & Digital": "Websites & Digital",
  "marketing-growth": "Marketing & Growth",
  "Marketing & Growth": "Marketing & Growth",
  "communication-content": "Communication & Content",
  "graphic-design": "Communication & Content",
  "Communication & Content": "Communication & Content",
  "physical-production": "Physical Brand & Production",
  "large-format": "Physical Brand & Production",
  "printing": "Physical Brand & Production",
  "roll-up-banners": "Physical Brand & Production",
  "Physical Brand & Production": "Physical Brand & Production",
};

export interface LiveWorkProject extends WorkProject {
  _id?: string;
  isLiveDb?: boolean;
  year?: string;
  milestones?: Array<{ title?: string; description?: string; image?: { url?: string } }>;
  obstacles?: Array<{ challenge?: string; solution?: string; image?: { url?: string } }>;
}

export function mapPortfolioToWorkProject(item: any): LiveWorkProject {
  const slug = item.slug || item._id;
  const coverObj = item.images?.find((img: any) => img.isCover) || item.images?.[0];
  const coverUrl = coverObj?.url || "/assets/images/rokit-logo-lovable.png";

  const rawDisc = item.discipline || item.category || "Brand & Identity";
  const primaryDiscipline: Discipline =
    DISCIPLINE_MAP[rawDisc] ||
    DISCIPLINE_MAP[String(rawDisc).toLowerCase()] ||
    "Brand & Identity";

  const extraDisciplines: Discipline[] = [];
  if (Array.isArray(item.tags)) {
    for (const tag of item.tags) {
      const mapped = DISCIPLINE_MAP[tag] || DISCIPLINE_MAP[String(tag).toLowerCase()];
      if (mapped && mapped !== primaryDiscipline && !extraDisciplines.includes(mapped)) {
        extraDisciplines.push(mapped);
      }
    }
  }

  const evidence = Array.isArray(item.images)
    ? item.images.slice(1).map((img: any, idx: number) => ({
        src: img.url,
        alt: `${item.title} — detail ${idx + 1}`,
        caption: item.milestones?.[idx]?.title || `${item.title} — production detail`,
      }))
    : [];

  return {
    _id: item._id,
    isLiveDb: true,
    slug,
    name: item.title,
    hook: item.subtitle || item.summary || item.description || item.title,
    secondary: item.summary && item.subtitle ? item.summary : undefined,
    disciplines: [primaryDiscipline, ...extraDisciplines],
    sector: item.client || item.category || undefined,
    year: item.year || (item.completedDate ? String(new Date(item.completedDate).getFullYear()) : undefined),
    format: item.featured || item.showOnHomepage ? "deep" : "compact",
    homepage: Boolean(item.showOnHomepage || item.featured),
    image: coverUrl,
    imageAlt: item.title,
    contribution: item.outcome || item.summary || undefined,
    story: {
      situation: item.description || undefined,
      result: item.outcome || undefined,
      process:
        Array.isArray(item.milestones) && item.milestones.length > 0
          ? item.milestones.map((m: any) => [m.title, m.description].filter(Boolean).join(": ")).join(" · ")
          : undefined,
    },
    evidence,
    milestones: item.milestones,
    obstacles: item.obstacles,
  };
}

export interface LiveIdeaArticle extends IdeaArticle {
  _id?: string;
  htmlContent?: string;
  readTime?: string;
  keyTakeaways?: string[];
  isLiveDb?: boolean;
}

const TOPIC_MAP: Record<string, string> = {
  brand: "Brand",
  branding: "Brand",
  digital: "Digital",
  web: "Digital",
  communication: "Communication",
  production: "Production",
  printing: "Production",
  strategy: "Strategy",
  thinking: "Thinking",
  "design-tips": "Design",
  general: "Practice",
};

export function mapTutorialToIdeaArticle(doc: any): LiveIdeaArticle {
  const topic = TOPIC_MAP[doc.category] || doc.category || "Practice";
  const publishedDate = doc.publishedAt || doc.createdAt;
  const formattedDate = publishedDate
    ? new Date(publishedDate).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : undefined;

  return {
    _id: doc._id,
    isLiveDb: true,
    slug: doc.slug || doc._id,
    title: doc.title,
    deck: doc.excerpt || "",
    topic,
    format: doc.featured ? "Perspective" : "Practical answer",
    featured: Boolean(doc.featured),
    author: doc.author?.name || "rOKIt",
    publishedAt: formattedDate,
    readTime: doc.readTime || undefined,
    keyTakeaways: Array.isArray(doc.keyTakeaways) ? doc.keyTakeaways : [],
    cover: doc.thumbnail?.url
      ? { src: doc.thumbnail.url, alt: doc.title, caption: doc.title }
      : undefined,
    body: [],
    htmlContent: doc.content || "",
  };
}
