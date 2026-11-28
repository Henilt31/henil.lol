import type { Metadata } from "next";
import { getScratchpad } from "@/lib/scratchpad";
import { ScratchpadList } from "@/components/scratchpad-list";
import { PageTransition } from "@/components/ui/page-transition";

export const metadata: Metadata = {
  title: "scratchpad",
  description: "Small thoughts, one-liners, links, and fragments — the margins of the notebook.",
  alternates: { canonical: "/scratchpad" },
};

export default function ScratchpadPage() {
  return (
    <PageTransition>
      <header className="pb-10 pt-4">
        <h1 className="font-hand text-5xl leading-none text-fg">scratchpad</h1>
        <p className="mt-3 max-w-md text-muted">
          fragments. half-thoughts. things too small for a full note but too good to lose.
        </p>
      </header>

      {getScratchpad().length === 0 ? (
        <div className="rounded-lg border border-dashed border-border-strong py-20 text-center">
          <p className="font-hand text-3xl text-fg">nothing scribbled yet.</p>
          <p className="meta mt-2 normal-case text-muted">the margins are quiet for now.</p>
        </div>
      ) : (
        <ScratchpadList />
      )}
    </PageTransition>
  );
}
