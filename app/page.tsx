import dynamic from "next/dynamic";
import { getArchiveProjects } from "@/lib/archive/getProjects";

const InfiniteGrid = dynamic(
  () =>
    import("@/components/archive/InfiniteGrid").then((mod) => mod.InfiniteGrid),
  { ssr: false },
);

export default async function ArchivePage() {
  const projects = await getArchiveProjects();

  return (
    <main
      style={{
        width: "100vw",
        // dvh, damit die Suche unten auf dem Handy nicht hinter der Browserleiste liegt.
        height: "100dvh",
        margin: 0,
        padding: 0,
        backgroundColor: "#ffffff",
      }}
    >
      <InfiniteGrid
        projects={projects}
        itemGap={50}
        columns={4}
        targetTileArea={160 * 150 * 2}
        className="archive-grid-viewport"
      />
    </main>
  );
}
