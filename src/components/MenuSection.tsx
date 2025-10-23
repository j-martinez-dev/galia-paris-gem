import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useTranslation } from "react-i18next";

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
  category: string;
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
        .order("category")
        .order("display_order");

      if (data) {
        setMenuItems(data);
      }
    };

    fetchMenuItems();
  }, []);

  const starters = menuItems.filter(item => item.category === 'starter');
  const mains = menuItems.filter(item => item.category === 'main');
  const desserts = menuItems.filter(item => item.category === 'dessert');
  const drinks = menuItems.filter(item => item.category === 'drink');

  const MenuCategory = ({ title, items }: { title: string; items: MenuItem[] }) => {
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
      <div className="mb-12">
        <h3 className="text-3xl font-serif font-bold text-primary mb-10 text-center">
          {title}
        </h3>
        <div className="space-y-8">
          {items.map((item, index) => (
            <div key={index} className="border-b border-border pb-6 last:border-0">
              <div className="flex justify-between items-start mb-2">
                <h4 className="text-xl font-semibold text-foreground">{getLocalizedName(item)}</h4>
                <span className="text-xl font-semibold text-accent ml-4">{item.price.toFixed(2)}€</span>
              </div>
              <p className="text-muted-foreground text-base">{getLocalizedDescription(item)}</p>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <section id="menu" className="py-32 bg-card">
      <div className="container mx-auto px-4">
        <h2 className="text-5xl md:text-6xl font-serif font-bold text-center mb-6 text-primary">
          {t("menu.title")}
        </h2>
        <p className="text-center text-muted-foreground mb-20 max-w-2xl mx-auto text-lg">
          Une carte hebdomadaire inspirée par les saisons et la créativité du chef
        </p>

        <div className="grid md:grid-cols-2 gap-12 max-w-6xl mx-auto">
          <MenuCategory title={t("menu.starter")} items={starters} />
          <MenuCategory title={t("menu.main")} items={mains} />
          <MenuCategory title={t("menu.dessert")} items={desserts} />
          <MenuCategory title={t("menu.drink")} items={drinks} />
        </div>
      </div>
    </section>
  );
};

export default MenuSection;