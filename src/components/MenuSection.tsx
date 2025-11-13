import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useTranslation } from "react-i18next";
import menuDishImage from "@/assets/menu-dish.jpg";

interface MenuItem {
  id: string;
  name: string;
  description: string;
  name_es: string;
  name_en: string;
  name_fr: string;
  description_es: string;
  description_en: string;
  description_fr: string;
  price: number;
}

const MenuSection = () => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const { t, i18n } = useTranslation();

  useEffect(() => {
    const fetchMenuItems = async () => {
      const { data } = await supabase
        .from("menu_items")
        .select("*")
        .eq("is_available", true)
        .order("display_order");

      if (data) {
        setMenuItems(data);
      }
    };

    fetchMenuItems();
  }, []);

  const getLocalizedName = (item: MenuItem) => {
    const lang = i18n.language;
    if (lang === 'es') return item.name_es;
    if (lang === 'en') return item.name_en;
    if (lang === 'fr') return item.name_fr;
    return item.name_es;
  };

  const getLocalizedDescription = (item: MenuItem) => {
    const lang = i18n.language;
    if (lang === 'es') return item.description_es;
    if (lang === 'en') return item.description_en;
    if (lang === 'fr') return item.description_fr;
    return item.description_es;
  };

  return (
    <section id="menu" className="py-32 bg-background">
      <div className="container mx-auto px-4">
        <h2 className="text-5xl md:text-6xl font-serif font-bold text-center mb-20 text-primary">
          {t("menu.title")}
        </h2>

        <div className="grid md:grid-cols-2 gap-12 max-w-6xl mx-auto items-center">
          <div className="space-y-8">
            {menuItems.map((item) => (
              <div key={item.id} className="flex justify-between items-start gap-8">
                <div className="flex-1">
                  <h3 className="text-lg md:text-xl font-bold text-foreground uppercase mb-2 tracking-wide">
                    {getLocalizedName(item)}
                  </h3>
                  <p className="text-muted-foreground text-sm md:text-base">
                    {getLocalizedDescription(item)}
                  </p>
                </div>
                <span className="text-xl md:text-2xl font-semibold text-foreground whitespace-nowrap">
                  {item.price.toFixed(0)}€
                </span>
              </div>
            ))}
          </div>

          <div className="relative hidden md:block">
            <img 
              src={menuDishImage} 
              alt="Plato de menú" 
              className="w-full h-auto object-contain"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default MenuSection;