import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import {
  useGetProject,
  getGetProjectQueryKey,
} from "@workspace/api-client-react";
import { projectImageUrl } from "@/lib/images";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProjectDetailPage({ id }: { id: number }) {
  const { data: project, isLoading, isError } = useGetProject(id, {
    query: { enabled: !!id, queryKey: getGetProjectQueryKey(id) },
  });

  if (isLoading) {
    return (
      <div className="container mx-auto px-6 py-24">
        <Skeleton className="h-[60vh] w-full bg-muted/30" />
      </div>
    );
  }
  if (isError || !project) {
    return (
      <div className="container mx-auto px-6 py-48 text-center">
        <h1 className="font-serif text-4xl text-foreground mb-6">Project not found.</h1>
        <Link href="/projects" className="text-primary text-xs uppercase tracking-[0.3em] border-b border-primary pb-1" data-testid="link-back">
          ← Back to portfolio
        </Link>
      </div>
    );
  }

  return (
    <article className="-mt-24" data-testid={`page-project-${project.id}`}>
      {/* Hero */}
      <section className="relative h-screen min-h-[640px] w-full overflow-hidden">
        <motion.img
          initial={{ scale: 1.1, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
          src={projectImageUrl(project.heroImageUrl)}
          alt={project.title}
          className="absolute inset-0 h-full w-full object-cover"
          data-testid="img-project-hero"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-transparent to-background" />
        <div className="relative z-10 container mx-auto px-6 h-full flex flex-col justify-end pb-24">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-primary mb-8 hover:opacity-70 transition-opacity w-fit"
            data-testid="link-back-portfolio"
          >
            <ArrowLeft size={14} /> Portfolio
          </Link>
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 1 }}
            className="font-serif text-5xl md:text-7xl lg:text-8xl text-foreground max-w-5xl"
            data-testid="text-project-title"
          >
            {project.title}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 1 }}
            className="font-serif italic text-xl md:text-2xl text-muted-foreground mt-4"
            data-testid="text-project-summary"
          >
            {project.summary}
          </motion.p>
        </div>
      </section>

      {/* Body */}
      <section className="py-24 md:py-32 container mx-auto px-6 max-w-6xl">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-16">
          <aside className="md:col-span-4 space-y-8">
            <MetaRow label="Location" value={project.location} testId="text-location" />
            <MetaRow label="Style" value={project.style} testId="text-style" />
            <MetaRow label="Room" value={project.roomType} testId="text-roomtype" />
            <MetaRow label="Year" value={String(project.year)} testId="text-year" />
          </aside>
          <div className="md:col-span-8">
            <p className="font-serif text-xl md:text-2xl leading-relaxed text-foreground/90" data-testid="text-description">
              {project.description}
            </p>
          </div>
        </div>
      </section>

      {/* Gallery */}
      {project.galleryImageUrls && project.galleryImageUrls.length > 0 && (
        <section className="pb-32 container mx-auto px-6">
          <div className="grid grid-cols-1 gap-6 md:gap-10">
            {project.galleryImageUrls.map((url, idx) => (
              <motion.img
                key={`${url}-${idx}`}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                src={projectImageUrl(url)}
                alt={`${project.title} — view ${idx + 1}`}
                className="w-full object-cover"
                data-testid={`img-gallery-${idx}`}
              />
            ))}
          </div>
        </section>
      )}

      <section className="py-24 border-t border-border text-center">
        <p className="text-xs uppercase tracking-[0.3em] text-primary mb-6">Begin Yours</p>
        <h2 className="font-serif text-4xl md:text-5xl text-foreground max-w-3xl mx-auto px-6">
          Imagine your home, then let us build it.
        </h2>
        <Link
          href="/studio"
          className="mt-10 inline-block text-xs uppercase tracking-[0.25em] border border-primary text-primary px-8 py-4 hover:bg-primary hover:text-primary-foreground transition-colors"
          data-testid="link-to-studio"
        >
          Open the Studio
        </Link>
      </section>
    </article>
  );
}

function MetaRow({ label, value, testId }: { label: string; value: string; testId: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground mb-2">{label}</p>
      <p className="font-serif text-2xl text-foreground" data-testid={testId}>
        {value}
      </p>
    </div>
  );
}
