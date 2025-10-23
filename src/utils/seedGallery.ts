import { supabase } from "@/integrations/supabase/client";
import dish1 from "@/assets/dish-1.jpg";
import dish2 from "@/assets/dish-2.jpg";
import dish3 from "@/assets/dish-3.jpg";

export const seedGalleryImages = async () => {
  const images = [
    { title: "Plat signature du Restaurant Galia", url: dish1 },
    { title: "Dessert gastronomique", url: dish2 },
    { title: "Accord mets et vins", url: dish3 },
  ];

  const { data: existing } = await supabase
    .from("gallery_images")
    .select("id")
    .limit(1);

  if (existing && existing.length > 0) {
    console.log("Gallery already seeded");
    return;
  }

  for (let i = 0; i < images.length; i++) {
    await supabase.from("gallery_images").insert({
      title: images[i].title,
      image_url: images[i].url,
      display_order: i + 1,
      is_visible: true,
    });
  }

  console.log("Gallery seeded successfully");
};
