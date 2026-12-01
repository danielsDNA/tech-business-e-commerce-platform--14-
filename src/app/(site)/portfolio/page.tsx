import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SearchBar } from "@/components/ui/search-bar";
import { PageHero } from "@/components/site/ui";
import { Stagger } from "@/components/motion";
import { getProjectCategories, getProjects } from "@/lib/queries";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Portfolio · networking, security, software & branding projects",
  description:
    "Selected DanielsMrP projects: MikroTik hotspots, structured cabling, CCTV deployments, business software, websites and brand identity work in Uganda.",
};

type PageProps = {
  searchParams: Promise<{ category?: string; q?: string }>;
};

export default async function PortfolioPage({ searchParams }: PageProps) {
  const { category = "all", q = "" } = await searchParams;
  const [projects, categories] = await Promise.all([
    getProjects({ category, search: q }),
    getProjectCategories(),
  ]);

  return (
    <>
      <PageHero
        eyebrow="Portfolio"
        title={<>Deployments that are still <span className="serif-accent text-accent">running</span> today.</>}
        intro="A selection of networks, security systems and software platforms delivered for Ugandan organisations. Filter by discipline or search a technology."
        meta={
          <SearchBar
            action="/portfolio"
            placeholder="Search projects or technology"
            defaultValue={q}
            hiddenFields={{ category: category === "all" ? "" : category }}
          />
        }
      />

      <section className="shell py-10 md:py-14">
        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          <Link href={`/portfolio${q ? `?q=${encodeURIComponent(q)}` : ""}`} className={`chip ${category === "all" ? "chip-active" : ""}`}>
            All work
          </Link>
          {categories.map((item) => (
            <Link
              key={item}
              href={`/portfolio?category=${encodeURIComponent(item)}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
              className={`chip ${category === item ? "chip-active" : ""}`}
            >
              {item}
            </Link>
          ))}
        </div>

        {projects.length ? (
          <Stagger className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3" selector="article">
            {projects.map((project) => (
              <article key={project.id} className="card card-hover group flex flex-col overflow-hidden">
                <Link href={`/portfolio/${project.slug}`} className="zoom-media relative block aspect-[4/3] overflow-hidden bg-surface-2">
                  {project.coverImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={project.coverImage} alt={project.title} loading="lazy" className="h-full w-full object-cover" />
                  ) : (
                    <div className="grid h-full place-items-center text-xs uppercase tracking-widest text-muted">{project.category}</div>
                  )}
                  <span className="absolute left-4 top-4 badge badge-info">{project.category}</span>
                </Link>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-muted">{formatDate(project.completedAt)}</p>
                  <h2 className="mt-2 font-display text-lg leading-snug tracking-tight">
                    <Link href={`/portfolio/${project.slug}`} className="transition-colors group-hover:text-accent">{project.title}</Link>
                  </h2>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted">{project.summary}</p>
                  <div className="mt-auto flex items-center justify-between pt-5">
                    <p className="text-[10px] uppercase tracking-[0.16em] text-muted">{project.location || "Uganda"}</p>
                    <ArrowUpRight className="h-4 w-4 text-muted transition-colors group-hover:text-accent" />
                  </div>
                </div>
              </article>
            ))}
          </Stagger>
        ) : (
          <div className="card mt-8 flex flex-col items-center gap-3 p-16 text-center">
            <p className="font-display text-xl">No projects match that filter</p>
            <p className="max-w-sm text-sm text-muted">Try a different category or clear the search to see the full portfolio.</p>
            <Link href="/portfolio" className="btn btn-outline btn-sm mt-2">Reset filters</Link>
          </div>
        )}
      </section>
    </>
  );
}
