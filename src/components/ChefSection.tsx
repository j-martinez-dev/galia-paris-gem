import chefImage from "@/assets/chef-maxim-real.jpg";
import { useTranslation } from "react-i18next";

const ChefSection = () => {
  const { t } = useTranslation();

  return (
    <section id="chef" className="py-32 bg-background">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-16 items-center max-w-6xl mx-auto">
          <div className="order-2 md:order-1 space-y-6">
            <h2 className="text-5xl md:text-6xl font-serif font-bold text-primary">
              {t("chef.subtitle")}
            </h2>
            <div className="space-y-5 text-foreground/80 leading-relaxed text-lg">
              <p>
                {t("chef.paragraph1")}
              </p>
              <p>
                {t("chef.paragraph2")}
              </p>
              <p>
                {t("chef.paragraph3")}
              </p>
            </div>
          </div>
          <div className="order-1 md:order-2">
            <img
              src={chefImage}
              alt={t("chef.subtitle")}
              className="w-full h-auto rounded-lg shadow-2xl hover-scale"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default ChefSection;