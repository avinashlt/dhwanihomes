import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Sparkles, Save, ArrowRight } from "lucide-react";
import {
  useGenerateDesign,
  useSaveDesign,
  useListRecentDesigns,
  useGetMyDesignStats,
  useGetProjectFilters,
  getListRecentDesignsQueryKey,
  getListMyDesignsQueryKey,
  getGetMyDesignStatsQueryKey,
  getGetProjectFiltersQueryKey,
} from "@workspace/api-client-react";

export default function StudioPage() {
  const queryClient = useQueryClient();

  const [prompt, setPrompt] = useState("");
  const [roomType, setRoomType] = useState<string>("");
  const [style, setStyle] = useState<string>("");
  const [name, setName] = useState("");
  const [generated, setGenerated] = useState<{
    imageUrl: string;
    prompt: string;
    roomType: string | null | undefined;
    style: string | null | undefined;
  } | null>(null);

  const { data: filters } = useGetProjectFilters({
    query: { queryKey: getGetProjectFiltersQueryKey() },
  });
  const { data: recent } = useListRecentDesigns({
    query: { queryKey: getListRecentDesignsQueryKey() },
  });
  const { data: stats } = useGetMyDesignStats({
    query: { queryKey: getGetMyDesignStatsQueryKey() },
  });

  const generate = useGenerateDesign();
  const save = useSaveDesign();

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) {
      toast.error("Tell the studio what you envision.");
      return;
    }
    generate.mutate(
      {
        data: {
          prompt: prompt.trim(),
          roomType: roomType || undefined,
          style: style || undefined,
        },
      },
      {
        onSuccess: (res) => {
          setGenerated({
            imageUrl: res.imageUrl,
            prompt: res.prompt,
            roomType: res.roomType ?? null,
            style: res.style ?? null,
          });
          setName("");
          toast.success("Your vision has been rendered.");
        },
        onError: () => toast.error("Generation failed. Please try a different prompt."),
      },
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!generated) return;
    if (!name.trim()) {
      toast.error("Give this design a name.");
      return;
    }
    save.mutate(
      {
        data: {
          name: name.trim(),
          prompt: generated.prompt,
          imageUrl: generated.imageUrl,
          roomType: generated.roomType ?? undefined,
          style: generated.style ?? undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success("Saved to your moodboard.");
          setGenerated(null);
          setName("");
          setPrompt("");
          queryClient.invalidateQueries({ queryKey: getListMyDesignsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getListRecentDesignsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetMyDesignStatsQueryKey() });
        },
        onError: () => toast.error("Could not save. Please try again."),
      },
    );
  };

  return (
    <div className="container mx-auto px-6 py-16 md:py-24" data-testid="page-studio">
      <motion.header
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="mb-16"
      >
        <p className="text-xs uppercase tracking-[0.4em] text-primary mb-6">AI Design Studio</p>
        <h1 className="font-serif text-5xl md:text-7xl text-foreground max-w-4xl">
          Describe a room. <em className="text-primary not-italic">See it.</em>
        </h1>
        <p className="font-serif italic text-xl text-muted-foreground mt-6 max-w-2xl">
          Our studio's AI listens to your words and conjures a photoreal interior — a
          starting point for the home we'll design together.
        </p>
      </motion.header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
        {/* Left: Form */}
        <section className="lg:col-span-5">
          <form onSubmit={handleGenerate} className="space-y-8 border border-border bg-card p-8 md:p-10">
            <div>
              <label className="text-xs uppercase tracking-[0.3em] text-muted-foreground block mb-4">
                Your Vision
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="A warm walnut library with a south-facing window seat, brass library lamps, and Persian rugs underfoot..."
                rows={6}
                className="w-full bg-background border border-border px-5 py-4 font-serif text-lg text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none transition-colors resize-none"
                data-testid="input-prompt"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <SelectField
                label="Room"
                value={roomType}
                onChange={setRoomType}
                options={filters?.roomTypes ?? []}
                placeholder="Any room"
                testId="select-room"
              />
              <SelectField
                label="Style"
                value={style}
                onChange={setStyle}
                options={filters?.styles ?? []}
                placeholder="Any style"
                testId="select-style"
              />
            </div>

            <button
              type="submit"
              disabled={generate.isPending}
              className="w-full inline-flex items-center justify-center gap-3 border border-primary text-primary px-8 py-5 text-xs uppercase tracking-[0.3em] hover:bg-primary hover:text-primary-foreground transition-colors disabled:opacity-50 disabled:cursor-wait"
              data-testid="button-generate"
            >
              <Sparkles size={16} />
              {generate.isPending ? "Composing…" : "Render the Room"}
            </button>
          </form>

          {/* Stats */}
          {stats && (
            <div className="mt-8 grid grid-cols-2 border border-border bg-card divide-x divide-border">
              <div className="p-6">
                <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground mb-2">Saved Designs</p>
                <p className="font-serif text-4xl text-primary" data-testid="text-stats-total">
                  {stats.total}
                </p>
              </div>
              <div className="p-6">
                <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground mb-2">Last Saved</p>
                <p className="font-serif text-lg text-foreground" data-testid="text-stats-last">
                  {stats.lastSavedAt
                    ? new Date(stats.lastSavedAt).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "—"}
                </p>
              </div>
            </div>
          )}
        </section>

        {/* Right: Output */}
        <section className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {generate.isPending ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="aspect-[4/3] w-full border border-border bg-card flex flex-col items-center justify-center gap-6"
                data-testid="state-loading"
              >
                <div className="w-12 h-12 rounded-full border-t-2 border-r-2 border-primary animate-spin" />
                <p className="font-serif italic text-xl text-muted-foreground">
                  Composing your room…
                </p>
                <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground/60">
                  This may take a moment
                </p>
              </motion.div>
            ) : generated ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8 }}
                className="space-y-6"
                data-testid="state-result"
              >
                <img
                  src={generated.imageUrl}
                  alt={generated.prompt}
                  className="w-full object-cover border border-border"
                  data-testid="img-generated"
                />
                <p className="font-serif italic text-lg text-muted-foreground border-l-2 border-primary pl-4">
                  {generated.prompt}
                </p>
                <form
                  onSubmit={handleSave}
                  className="border border-border bg-card p-6 flex flex-col md:flex-row gap-4"
                >
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Name this design — e.g. Bandra Library Concept"
                    className="flex-1 bg-background border border-border px-5 py-4 font-serif text-base text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none transition-colors"
                    data-testid="input-design-name"
                  />
                  <button
                    type="submit"
                    disabled={save.isPending}
                    className="inline-flex items-center justify-center gap-2 border border-primary text-primary px-6 py-4 text-xs uppercase tracking-[0.3em] hover:bg-primary hover:text-primary-foreground transition-colors disabled:opacity-50"
                    data-testid="button-save"
                  >
                    <Save size={14} />
                    {save.isPending ? "Saving…" : "Save"}
                  </button>
                </form>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="aspect-[4/3] w-full border border-dashed border-border flex items-center justify-center"
                data-testid="state-empty"
              >
                <div className="text-center max-w-md px-8">
                  <p className="font-serif italic text-2xl text-muted-foreground leading-relaxed">
                    "A room is the beginning of a sentence — fill it with the right words."
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </div>

      {/* Recent designs */}
      {recent && recent.length > 0 && (
        <section className="mt-32 pt-16 border-t border-border">
          <div className="flex items-end justify-between mb-12">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-primary mb-4">Recent</p>
              <h2 className="font-serif text-4xl text-foreground">Your moodboard</h2>
            </div>
            <Link
              href="/my-designs"
              className="text-xs uppercase tracking-[0.25em] text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-2"
              data-testid="link-all-designs"
            >
              All saved <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {recent.map((d) => (
              <div key={d.id} className="group" data-testid={`card-recent-${d.id}`}>
                <div className="overflow-hidden aspect-square border border-border">
                  <img
                    src={d.imageUrl}
                    alt={d.name}
                    className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                  />
                </div>
                <p className="font-serif text-sm text-foreground mt-3 truncate" data-testid={`text-recent-name-${d.id}`}>
                  {d.name}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder,
  testId,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder: string;
  testId: string;
}) {
  return (
    <div>
      <label className="text-xs uppercase tracking-[0.3em] text-muted-foreground block mb-4">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-background border border-border px-5 py-4 font-serif text-base text-foreground focus:border-primary focus:outline-none transition-colors appearance-none cursor-pointer"
        data-testid={testId}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
}
