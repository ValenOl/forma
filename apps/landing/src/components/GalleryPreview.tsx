import Image from "next/image";

const PREVIEW_IMAGES = [
  { src: "/images/living.png", alt: "Living" },
  { src: "/images/kitchen.png", alt: "Cocina" },
  { src: "/images/primary-bedroom.png", alt: "Dormitorio principal" },
  { src: "/images/secondary-bedroom.png", alt: "Dormitorio secundario" },
];

export function GalleryPreview() {
  return (
    <section className="px-6 py-20 sm:px-16 sm:py-28">
      <h2 className="mb-10 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
        Un vistazo antes de entrar
      </h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {PREVIEW_IMAGES.map((image) => (
          <div
            key={image.src}
            className="group relative aspect-[3/4] overflow-hidden rounded-lg bg-zinc-900"
          >
            <Image
              src={image.src}
              alt={image.alt}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
