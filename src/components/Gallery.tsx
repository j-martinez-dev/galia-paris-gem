import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { seedGalleryImages } from "@/utils/seedGallery";

interface GalleryImage {
  id: string;
  title: string;
  image_url: string;
}

const Gallery = () => {
  const [images, setImages] = useState<GalleryImage[]>([]);

  useEffect(() => {
    const fetchImages = async () => {
      await seedGalleryImages();
      
      const { data } = await supabase
        .from("gallery_images")
        .select("*")
        .eq("is_visible", true)
        .order("display_order")
        .limit(6);

      if (data) {
        setImages(data);
      }
    };

    fetchImages();
  }, []);

  return (
    <section id="gallery" className="py-32 bg-card">
      <div className="container mx-auto px-4">
        <h2 className="text-5xl md:text-6xl font-serif font-bold text-center mb-20 text-primary">
          Galerie
        </h2>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {images.map((image, index) => (
            <div
              key={index}
              className="relative aspect-square overflow-hidden rounded-lg group cursor-pointer shadow-lg"
            >
              <img
                src={image.image_url}
                alt={image.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-primary/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <p className="text-card text-lg font-semibold px-4 text-center">
                  {image.title}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Gallery;