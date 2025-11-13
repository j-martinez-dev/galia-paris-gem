import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { useTranslation } from "react-i18next";
import chefMaxim1 from "@/assets/chef-maxim-1.jpeg";
import chefMaxim2 from "@/assets/chef-maxim-2.jpeg";
import chefMaxim3 from "@/assets/chef-maxim-3.jpeg";
import chefMaxim4 from "@/assets/chef-maxim-4.png";

const Chef = () => {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen">
      <Navigation />

      {/* Hero Section */}
      <section className="pt-32 pb-16 bg-gradient-to-b from-background to-accent/5">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-center text-foreground mb-4">
            {t("chefPage.mainTitle")}
          </h1>
        </div>
      </section>

      {/* Block 1: Origines */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 order-last md:order-first">
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-primary">{t("chefPage.origines.title")}</h2>
              <div className="space-y-4 text-lg text-foreground/80 leading-relaxed">
                <p>{t("chefPage.origines.paragraph1")}</p>
                <p>{t("chefPage.origines.paragraph2")}</p>
                <p>{t("chefPage.origines.paragraph3")}</p>
              </div>
            </div>
            <div className="relative h-[500px] rounded-lg overflow-hidden shadow-xl">
              <img
                src={chefMaxim1}
                alt="Chef Maxim Godigna working in the kitchen"
                className="w-full h-full object-cover object-[25%_0%]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Block 2: Une nouvelle passion */}
      <section className="py-16 bg-card">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="relative h-[500px] rounded-lg overflow-hidden shadow-xl md:order-first">
              <img
                src={chefMaxim2}
                alt="Chef Maxim Godigna preparing salmon"
                className="w-full h-full object-cover object-[25%_0%]"
              />
            </div>
            <div className="space-y-6">
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-primary">{t("chefPage.passion.title")}</h2>
              <div className="space-y-4 text-lg text-foreground/80 leading-relaxed">
                <p>{t("chefPage.passion.paragraph1")}</p>
                <p>{t("chefPage.passion.paragraph2")}</p>
                <p>{t("chefPage.passion.paragraph3")}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Block 3: Une vie culinaire */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 order-last md:order-first">
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-primary">
                {t("chefPage.culinaryLife.title")}
              </h2>
              <div className="space-y-4 text-lg text-foreground/80 leading-relaxed">
                <p>{t("chefPage.culinaryLife.paragraph1")}</p>
                <p>{t("chefPage.culinaryLife.paragraph2")}</p>
                <p>{t("chefPage.culinaryLife.paragraph3")}</p>
              </div>
            </div>
            <div className="relative h-[500px] rounded-lg overflow-hidden shadow-xl">
              <img
                src={chefMaxim3}
                alt="Chef Maxim Godigna plating dishes outdoors"
                className="w-full h-full object-cover object-[100%_0%]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Block 4: Le retour à ses racines */}
      <section className="py-16 bg-card">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="relative h-[500px] rounded-lg overflow-hidden shadow-xl md:order-first">
              <img
                src={chefMaxim4}
                alt="Chef Maxim Godigna in his kitchen"
                className="w-full h-full object-cover object-[25%_0%]"
              />
            </div>
            <div className="space-y-6">
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-primary">{t("chefPage.roots.title")}</h2>
              <div className="space-y-4 text-lg text-foreground/80 leading-relaxed">
                <p>{t("chefPage.roots.paragraph1")}</p>
                <p>{t("chefPage.roots.paragraph2")}</p>
                <p>{t("chefPage.roots.paragraph3")}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Chef;
