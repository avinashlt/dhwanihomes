import { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import {
  useListProjects,
  useGetProjectFilters,
  getListProjectsQueryKey,
  getGetProjectFiltersQueryKey,
} from "@workspace/api-client-react";
import { projectImageUrl } from "@/lib/images";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProjectsPage() {
  const [roomType, setRoomType] = useState<string | undefined>(undefined);
  const [style, setStyle] = useState<string | undefined>(undefined);

  const params = {
    ...(roomType ? { roomType } : {}),
    ...(style ? { style } : {}),
  };

  const { data: projects, isLoading } = useListProjects(params, {
    query: { queryKey: getListProjectsQueryKey(params) },
  });
  const { data: filters } = useGetProjectFilters({
    query: { queryKey: getGetProjectFiltersQueryKey() },
  });

  return (
    <div className="container mx-auto px-6 py-16 md:py-24" data-testid="page-projects">
      <motion.header
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="mb-16 md:mb-24"
      >
        <p className="text-xs uppercase tracking-[0.4em] text-primary mb-6">Portfolio</p>
        <h1 className="font-serif text-5xl md:text-7xl text-foreground max-w-4xl">
          A decade of homes, <em className="text-primary not-italic">carefully composed.</em>
        </h1>
      </motion.header>

      <div className="flex flex-col md:flex-row md:items-center gap-6 mb-16 pb-8 border-b border-border">
        <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Filter</p>
        <FilterPill
          label="All Rooms"
          options={filters?.roomTypes ?? []}
          value={roomType}
          onChange={setRoomType}
          testIdPrefix="room"
        />
        <FilterPill
          label="All Styles"
          options={filters?.styles ?? []}
          value={style}
          onChange={setStyle}
          testIdPrefix="style"
        />
        {(roomType || style) && (
          <button
            onClick={() => {
              setRoomType(undefined);
              setStyle(undefined);
            }}
            className="text-xs uppercase tracking-[0.25em] text-primary hover:opacity-70 transition-opacity ml-auto"
            data-testid="button-clear-filters"
          >
            Clear
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="aspect-[4/5] w-full bg-muted/30" />
          ))}
        </div>
      ) : projects && projects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 md:gap-12">
          {projects.map((p, idx) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
              data-testid={`card-project-${p.id}`}
            >
              <Link href={`/projects/${p.id}`} className="group block">
                <div className="overflow-hidden mb-5">
                  <img
                    src={projectImageUrl(p.heroImageUrl)}
                    alt={p.title}
                    className="w-full aspect-[4/5] object-cover transition-transform duration-[1500ms] ease-out group-hover:scale-105"
                    data-testid={`img-project-${p.id}`}
                  />
                </div>
                <div className="flex items-baseline justify-between">
                  <div>
                    <h3 className="font-serif text-2xl text-foreground group-hover:text-primary transition-colors" data-testid={`text-title-${p.id}`}>
                      {p.title}
                    </h3>
                    <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground mt-2">
                      {p.style} · {p.roomType}
                    </p>
                  </div>
                  <span className="text-sm font-serif italic text-muted-foreground">{p.year}</span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="py-24 text-center">
          <p className="font-serif text-3xl text-muted-foreground">
            No projects match this filter — <em className="text-primary">yet</em>.
          </p>
        </div>
      )}
    </div>
  );
}

function FilterPill({
  label,
  options,
  value,
  onChange,
  testIdPrefix,
}: {
  label: string;
  options: string[];
  value: string | undefined;
  onChange: (v: string | undefined) => void;
  testIdPrefix: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        onClick={() => onChange(undefined)}
        className={`text-xs uppercase tracking-[0.2em] px-4 py-2 border transition-colors ${
          !value
            ? "border-primary text-primary"
            : "border-border text-muted-foreground hover:text-foreground"
        }`}
        data-testid={`button-filter-${testIdPrefix}-all`}
      >
        {label}
      </button>
      {options.map((opt) => (
        <button
          key={opt}
          onClick={() => onChange(opt)}
          className={`text-xs uppercase tracking-[0.2em] px-4 py-2 border transition-colors ${
            value === opt
              ? "border-primary text-primary"
              : "border-border text-muted-foreground hover:text-foreground"
          }`}
          data-testid={`button-filter-${testIdPrefix}-${opt.toLowerCase().replace(/\s+/g, "-")}`}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}
