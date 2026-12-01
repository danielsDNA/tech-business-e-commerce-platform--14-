import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CalendarDays, MapPin, Wrench } from "lucide-react";
import { getOtherProjects, getProjectBySlug } from "@/lib/queries";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getProjectBySlug(slug);
  if (!data) return { title: "Project not found" };
  return {
    title: data.project.title,
    description: data.project.summary,
    openGraph: {
      title: data.project.title,
      description: data.project.summary,
      images: data.project.coverImage ? [{ url: data.project.coverImage }] : undefined,
    },
  };
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const data = await getProjectBySlug(slug);
  if (!data || !data.project.isPublished) notFound();

  const { project, images, linkedServices } = data;
  const others = await getOtherProjects(project.slug, 2);

  return (
    <>
      <section className="border-b border-line">
        <div className="shell py-10 md:py-14">
          <Link href="/portfolio" className="inline-flex items-center gap-2 text-xs text-muted transition-colors hover:text-ink">
            <ArrowLeft className="h-3.5 w-3.5" /> All projects
          </Link>
          <div className="mt-6 grid gap-8 lg:grid-cols-[1.3fr_0.7fr] lg:items-end">
            <div>
              <p className="eyebrow">{project.category}</p>
              <h1 className="display-sm mt-3 max-w-3xl text-balance">{project.title}</h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted md:text-base">{project.summary}</p>
            </div>
            <dl className="grid grid-cols-2 gap-4 border-t border-line pt-5 lg:border-0 lg:pt-0">
              <div>
                <dt className="eyebrow flex items-center gap-1.5"><CalendarDays className="h-3 w-3" /> Completed</dt>
                <dd className="mt-1.5 text-sm">{formatDate(project.completedAt)}</dd>
              </div>
              <div>
                <dt className="eyebrow flex items-center gap-1.5"><MapPin className="h-3 w-3" /> Location</dt>
                <dd className="mt-1.5 text-sm">{project.location || "Uganda"}</dd>
              </div>
              <div>
                <dt className="eyebrow">Client</dt>
                <dd className="mt-1.5 text-sm">{project.client || "Confidential"}</dd>
              </div>
              <div>
                <dt className="eyebrow">Scope</dt>
                <dd className="mt-1.5 text-sm">{project.category}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {project.coverImage ? (
        <div className="shell mt-8">
          <div className="overflow-hidden edge-half-lg border border-line">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={project.coverImage} alt={project.title} className="aspect-[16/9] w-full object-cover" />
          </div>
        </div>
      ) : null}

      <section className="shell grid gap-12 py-14 lg:grid-cols-[1.35fr_0.65fr]">
        <div className="space-y-10">
          <div>
            <h2 className="font-display text-2xl">Project overview</h2>
            <div className="prose-rich mt-4 text-sm">
              {project.description.split(/\n{2,}/).map((paragraph, index) => (
                <p key={index} className="whitespace-pre-line">{paragraph}</p>
              ))}
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="card p-6">
              <h3 className="font-display text-lg">The challenge</h3>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted">{project.challenges || "Documented during discovery."}</p>
            </div>
            <div className="card p-6">
              <h3 className="font-display text-lg">Our solution</h3>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted">{project.solutions || "Delivered and commissioned with handover documentation."}</p>
            </div>
          </div>

          {images.length ? (
            <div>
              <h2 className="font-display text-2xl">Project gallery</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {images.map((image) => (
                  <div key={image.id} className="overflow-hidden rounded-2xl border border-line">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={image.url} alt={image.alt || project.title} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="card p-6">
            <p className="eyebrow flex items-center gap-1.5"><Wrench className="h-3 w-3" /> Technologies</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {project.technologies.length ? project.technologies.map((tech) => (
                <span key={tech} className="tag">{tech}</span>
              )) : <span className="text-xs text-muted">Not listed</span>}
            </div>
          </div>

          {linkedServices.length ? (
            <div className="card p-6">
              <p className="eyebrow">Services used</p>
              <ul className="mt-3 space-y-2">
                {linkedServices.map((service) => (
                  <li key={service.id}>
                    <Link href={`/services/${service.slug}`} className="flex items-center justify-between gap-2 text-sm text-muted transition-colors hover:text-accent">
                      {service.title} <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="card p-6">
            <p className="font-display text-lg">Need something similar?</p>
            <p className="mt-2 text-xs leading-relaxed text-muted">We can survey your site and propose a comparable deployment.</p>
            <Link href="/contact" className="cta-red cta-red--sm mt-4 w-full">Request a quote</Link>
          </div>
        </aside>
      </section>

      {others.length ? (
        <section className="shell border-t border-line py-14">
          <h2 className="display-sm">More work</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {others.map((item) => (
              <Link key={item.id} href={`/portfolio/${item.slug}`} className="card card-hover group overflow-hidden">
                <div className="zoom-media aspect-[16/9] overflow-hidden bg-surface-2">
                  {item.coverImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.coverImage} alt={item.title} loading="lazy" className="h-full w-full object-cover" />
                  ) : null}
                </div>
                <div className="flex items-center justify-between gap-3 p-5">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-muted">{item.category}</p>
                    <p className="mt-1 font-display text-base group-hover:text-accent">{item.title}</p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-muted" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
