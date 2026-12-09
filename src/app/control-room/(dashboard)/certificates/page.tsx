import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { designTemplates, trainingCertificates } from "@/db/schema";
import { CertificateDownload } from "@/components/admin/certificate-download";
import { designConfigSchema, defaultDesign, isDesignTheme } from "@/lib/designs";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function CertificatesPage() {
  const [certificates, template] = await Promise.all([
    db.select().from(trainingCertificates).orderBy(desc(trainingCertificates.issuedAt)).limit(200),
    db.select({ theme: designTemplates.theme, design: designTemplates.design })
      .from(designTemplates).where(eq(designTemplates.type, "certificate")).orderBy(desc(designTemplates.updatedAt)).limit(1),
  ]);
  const defaultTheme = template[0] && isDesignTheme(template[0].theme) ? template[0].theme : "elegant-minimal";
  const parsedTemplate = template[0] ? designConfigSchema.safeParse(template[0].design) : null;

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow">Learning & achievement</p>
        <h1 className="display-sm mt-2 text-3xl md:text-4xl">Certificates</h1>
        <p className="mt-1.5 text-xs text-muted">
          Certificates are generated when a learner is marked completed. Manage learners in <Link className="text-accent hover:underline" href="/control-room/training-registrations">Training registrations</Link>.
        </p>
      </div>
      {certificates.length ? (
        <div className="grid gap-5">
          {certificates.map((certificate) => {
            const theme = isDesignTheme(certificate.theme) ? certificate.theme : defaultTheme;
            const savedDesign = designConfigSchema.safeParse(certificate.design);
            const base = savedDesign.success
              ? savedDesign.data
              : parsedTemplate?.success
                ? parsedTemplate.data
                : defaultDesign("certificate", theme);
            const design = {
              ...base,
              subtitle: "This certificate is proudly presented to",
              body: "For successfully completing the learning programme:",
              footer: `${base.footer} · ${certificate.certificateNumber}`,
            };
            return (
              <section key={certificate.id} className="card space-y-3 p-5">
                <div>
                  <h2 className="font-display text-xl">{certificate.studentName}</h2>
                  <p className="text-xs text-muted">{certificate.courseTitle} · Completed {certificate.completedOn} · {certificate.certificateNumber}</p>
                </div>
                <CertificateDownload
                  certificate={{
                    certificateNumber: certificate.certificateNumber,
                    studentName: certificate.studentName,
                    courseTitle: certificate.courseTitle,
                    completedOn: certificate.completedOn,
                    verificationCode: certificate.verificationCode,
                  }}
                  design={design}
                />
              </section>
            );
          })}
        </div>
      ) : (
        <div className="card p-8 text-center">
          <p className="font-display text-lg">No certificates issued yet</p>
          <p className="mt-1 text-xs text-muted">Mark an enrolled learner as completed to issue their certificate.</p>
        </div>
      )}
    </div>
  );
}
