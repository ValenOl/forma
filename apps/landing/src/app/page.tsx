import { Hero } from "@/components/Hero";
import { GalleryPreview } from "@/components/GalleryPreview";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <Hero />
      <GalleryPreview />
    </main>
  );
}
