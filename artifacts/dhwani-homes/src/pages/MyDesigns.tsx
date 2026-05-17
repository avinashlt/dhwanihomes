import { motion } from "framer-motion";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import {
  useListMyDesigns,
  useDeleteDesign,
  useGetMyDesignStats,
  getListMyDesignsQueryKey,
  getListRecentDesignsQueryKey,
  getGetMyDesignStatsQueryKey,
} from "@workspace/api-client-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";

export default function MyDesignsPage() {
  const queryClient = useQueryClient();
  const { data: designs, isLoading } = useListMyDesigns({
    query: { queryKey: getListMyDesignsQueryKey() },
  });
  const { data: stats } = useGetMyDesignStats({
    query: { queryKey: getGetMyDesignStatsQueryKey() },
  });
  const del = useDeleteDesign();

  const handleDelete = (id: number) => {
    del.mutate(
      { id },
      {
        onSuccess: () => {
          toast.success("Design removed from your moodboard.");
          queryClient.invalidateQueries({ queryKey: getListMyDesignsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getListRecentDesignsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetMyDesignStatsQueryKey() });
        },
        onError: () => toast.error("Could not delete. Please try again."),
      },
    );
  };

  return (
    <div className="container mx-auto px-6 py-16 md:py-24" data-testid="page-my-designs">
      <motion.header
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="mb-16"
      >
        <p className="text-xs uppercase tracking-[0.4em] text-primary mb-6">Moodboard</p>
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8">
          <h1 className="font-serif text-5xl md:text-7xl text-foreground">
            Your saved <em className="text-primary not-italic">designs.</em>
          </h1>
          {stats && (
            <div className="flex gap-12 md:gap-16">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground mb-2">Total</p>
                <p className="font-serif text-4xl text-primary" data-testid="text-total">{stats.total}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground mb-2">Last saved</p>
                <p className="font-serif text-lg text-foreground" data-testid="text-last-saved">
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
        </div>
      </motion.header>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="aspect-square w-full bg-muted/30" />
          ))}
        </div>
      ) : designs && designs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
          {designs.map((d, idx) => (
            <motion.div
              key={d.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: idx * 0.06 }}
              className="border border-border bg-card overflow-hidden group"
              data-testid={`card-design-${d.id}`}
            >
              <div className="overflow-hidden aspect-[4/3]">
                <img
                  src={d.imageUrl}
                  alt={d.name}
                  className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                  data-testid={`img-design-${d.id}`}
                />
              </div>
              <div className="p-6">
                <h3 className="font-serif text-2xl text-foreground mb-2" data-testid={`text-design-name-${d.id}`}>
                  {d.name}
                </h3>
                <p className="text-xs uppercase tracking-[0.25em] text-primary mb-4">
                  {[d.roomType, d.style].filter(Boolean).join(" · ") || "Free composition"}
                </p>
                <p className="font-serif italic text-sm text-muted-foreground line-clamp-3 mb-6" data-testid={`text-design-prompt-${d.id}`}>
                  {d.prompt}
                </p>
                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
                    {new Date(d.createdAt).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <button
                        className="text-muted-foreground hover:text-primary transition-colors p-1"
                        data-testid={`button-delete-${d.id}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle className="font-serif text-2xl">
                          Remove this design?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                          "{d.name}" will be permanently removed from your moodboard.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel data-testid={`button-cancel-delete-${d.id}`}>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(d.id)}
                          data-testid={`button-confirm-delete-${d.id}`}
                        >
                          Remove
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="py-32 text-center border border-dashed border-border">
          <p className="font-serif italic text-3xl text-muted-foreground mb-2">
            Your moodboard is quiet.
          </p>
          <p className="text-sm text-muted-foreground mb-10 max-w-md mx-auto">
            Open the studio and describe the room you've been imagining.
          </p>
          <Link
            href="/studio"
            className="inline-block text-xs uppercase tracking-[0.3em] border border-primary text-primary px-8 py-4 hover:bg-primary hover:text-primary-foreground transition-colors"
            data-testid="link-open-studio"
          >
            Open the Studio
          </Link>
        </div>
      )}
    </div>
  );
}
