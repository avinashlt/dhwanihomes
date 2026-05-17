import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import {
  useListFeaturedProjects,
  getListFeaturedProjectsQueryKey,
} from "@workspace/api-client-react";
import { projectImageUrl } from "@/lib/images";
import { Skeleton } from "@/components/ui/skeleton";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] as const } },
};

export default function HomePage() {
  const { data: featured, isLoading } = useListFeaturedProjects({
    query: { queryKey: getListFeaturedProjectsQueryKey() },
  });

  const hero = featured?.[0];
  const rest = (featured ?? []).slice(1);

  return (
    <div className="-mt-24" data-testid="page-home">
      {/* Hero */}
      <section className="relative h-screen min-h-[720px] w-full overflow-hidden">
        {hero ? (
          <motion.img
            initial={{ scale: 1.08, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 2, ease: [0.22, 1, 0.36, 1] }}
            src={projectImageUrl(hero.heroImageUrl)}
            alt={hero.title}
            className="absolute inset-0 h-full w-full object-cover"
            data-testid="img-hero"
          />
        ) : (
          <div className="absolute inset-0 bg-card" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/40 to-background" />
        <div className="relative z-10 container mx-auto px-6 h-full flex flex-col justify-end pb-24">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="text-xs uppercase tracking-[0.4em] text-primary mb-6"
            data-testid="text-eyebrow"
          >
            Dhwani Homes — Est. India
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif text-5xl md:text-7xl lg:text-8xl leading-[1.05] tracking-tight text-foreground max-w-5xl"
            data-testid="text-tagline"
          >
            Homes that speak <br />
            <em className="text-primary not-italic font-light">for themselves.</em>
          </motion.h1>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 1 }}
            className="mt-12 flex flex-col md:flex-row md:items-center gap-6"
          >
            <Link
              href="/projects"
              className="group inline-flex items-center gap-3 border border-primary text-primary px-8 py-4 text-xs uppercase tracking-[0.25em] hover:bg-primary hover:text-primary-foreground transition-colors"
              data-testid="link-view-portfolio"
            >
              View the Portfolio
              <ArrowUpRight size={16} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>
            <Link
              href="/studio"
              className="text-xs uppercase tracking-[0.25em] text-muted-foreground hover:text-foreground transition-colors"
              data-testid="link-open-studio"
            >
              Or visualise your own — Open the AI Studio
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Manifesto */}
      <section className="py-32 md:py-48 container mx-auto px-6">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.4 }}
          variants={fadeUp}
          className="max-w-4xl"
        >
          <p className="text-xs uppercase tracking-[0.4em] text-primary mb-8">A Quiet Practice</p>
          <h2 className="font-serif text-3xl md:text-5xl leading-snug text-foreground" data-testid="text-manifesto">
            We design residences for people who already know what good looks like.
            Heritage bungalows in Bandra, jewel-box apartments in Jor Bagh, slow houses
            in the hills — each one composed with restraint, warmth, and an unhurried
            sense of place.
          </h2>
        </motion.div>
      </section>

      {/* Featured Projects */}
      <section className="py-24 md:py-32 bg-card border-y border-border">
        <div className="container mx-auto px-6">
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.4 }}
            variants={fadeUp}
            className="flex flex-col md:flex-row md:items-end md:justify-between mb-16 gap-6"
          >
            <div>
              <p className="text-xs uppercase tracking-[0.4em] text-primary mb-6">Selected Works</p>
              <h2 className="font-serif text-4xl md:text-6xl text-foreground">Featured projects</h2>
            </div>
            <Link
              href="/projects"
              className="text-xs uppercase tracking-[0.25em] text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-2"
              data-testid="link-all-projects"
            >
              View all <ArrowUpRight size={14} />
            </Link>
          </motion.div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} className="aspect-[4/3] w-full bg-muted/30" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-16">
              {rest.map((p, idx) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.9, delay: idx * 0.1, ease: [0.22, 1, 0.36, 1] }}
                  className={idx % 3 === 0 ? "md:mt-24" : ""}
                  data-testid={`card-featured-${p.id}`}
                >
                  <Link href={`/projects/${p.id}`} className="group block">
                    <div className="overflow-hidden mb-6">
                      <img
                        src={projectImageUrl(p.heroImageUrl)}
                        alt={p.title}
                        className="w-full aspect-[4/3] object-cover transition-transform duration-[1500ms] ease-out group-hover:scale-105"
                      />
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <div>
                        <h3 className="font-serif text-2xl md:text-3xl text-foreground group-hover:text-primary transition-colors">
                          {p.title}
                        </h3>
                        <p className="text-sm text-muted-foreground mt-2 font-serif italic">
                          {p.location} · {p.year}
                        </p>
                      </div>
                      <span className="text-xs uppercase tracking-[0.25em] text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                        View →
                      </span>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Studio Tease */}
      <section className="py-32 md:py-48">
        <div className="container mx-auto px-6">
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.4 }}
            variants={fadeUp}
            className="grid grid-cols-1 md:grid-cols-12 gap-12 items-end"
          >
            <div className="md:col-span-7">
              <p className="text-xs uppercase tracking-[0.4em] text-primary mb-8">The AI Design Studio</p>
              <h2 className="font-serif text-4xl md:text-6xl leading-tight text-foreground mb-8">
                See your home before we build it.
              </h2>
              <p className="text-lg text-muted-foreground leading-relaxed max-w-xl font-serif">
                Describe the room you imagine — the light, the materials, the mood —
                and our studio's AI conjures a photoreal interior in seconds. Save your
                favourite moods to your private moodboard, and bring them to your first
                consultation.
              </p>
              <div className="mt-10">
                <Link
                  href="/studio"
                  className="group inline-flex items-center gap-3 border border-primary text-primary px-8 py-4 text-xs uppercase tracking-[0.25em] hover:bg-primary hover:text-primary-foreground transition-colors"
                  data-testid="link-try-studio"
                >
                  Enter the Studio
                  <ArrowUpRight size={16} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </Link>
              </div>
            </div>
            <div className="md:col-span-5">
              <div className="border border-border p-10 bg-card">
                <p className="font-serif italic text-2xl text-foreground leading-relaxed">
                  "A south-facing reading nook with travertine walls, a deep linen window
                  seat, and one tall brass library lamp."
                </p>
                <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground mt-8">
                  Example prompt
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Closing */}
      <section className="py-32 border-t border-border">
        <div className="container mx-auto px-6 text-center">
          <motion.h2
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1 }}
            className="font-serif text-4xl md:text-6xl text-foreground max-w-4xl mx-auto"
          >
            Begin a conversation about your <em className="text-primary not-italic">home</em>.
          </motion.h2>
          <a
            href="mailto:studio@dhwanihomes.com"
            className="mt-12 inline-block text-xs uppercase tracking-[0.3em] text-primary border-b border-primary pb-1 hover:opacity-70 transition-opacity"
            data-testid="link-contact"
          >
            studio@dhwanihomes.com
          </a>
        </div>
      </section>
    </div>
  );
}
