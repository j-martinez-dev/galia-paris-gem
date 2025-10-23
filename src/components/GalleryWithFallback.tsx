import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useTranslation } from "react-i18next";
import dish1 from "@/assets/dish-1.jpg";
import dish2 from "@/assets/dish-2.jpg";
import dish3 from "@/assets/dish-3.jpg";

interface GalleryImage {
  id: string;
  title: string;
  image_url: string;
}

const defaultImages = [
  { id: "default-1", title: "Plat signature du Restaurant Galia", image_url: dish1 },
  { id: "default-2", title: "Dessert gastronomique", image_url: dish2 },
  { id: "default-3", title: "Accord mets et vins", image_url: dish3 },
];

const GalleryWithFallback = () => {
  const [images, setImages] = useState<GalleryImage[]>(defaultImages);
  const { t } = useTranslation();

  useEffect(() => {
    const fetchImages = async () => {
      const { data } = await supabase
        .from("gallery_images")
        .select("*")
        .eq("is_visible", true)
        .order("display_order");

      if (data && data.length > 0) {
        const validImages = data.filter(img => !img.image_url.startsWith('/src/assets/'));
        
        if (validImages.length > 0) {
          setImages(validImages);
        }
      }
    };

    fetchImages();
  }, []);

  return (
    <section id="gallery" className="py-32 bg-card">
      <div className="container mx-auto px-4">
        <h2 className="text-5xl md:text-6xl font-serif font-bold text-center mb-20 text-primary">
          {t("gallery.title")}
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

export default GalleryWithFallback;
