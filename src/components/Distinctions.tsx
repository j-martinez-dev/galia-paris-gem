import { useTranslation } from "react-i18next";
import award1 from "@/assets/award1.png";
import award2 from "@/assets/award2.png";
import award3 from "@/assets/award3.png";
import award4 from "@/assets/award4.jpg";
import award5 from "@/assets/award5.jpg";

const Distinctions = () => {
  const { t } = useTranslation();
  
  const awards = [
    {
      image: award1,
      title: t("distinctions.top20"),
      description: t("distinctions.top20Desc"),
    },
    {
      image: award2,
      title: t("distinctions.gaultMillau"),
      description: t("distinctions.gaultMillauDesc"),
    },
    {
      image: award3,
      title: t("distinctions.maitre"),
      description: t("distinctions.maitreDesc"),
    },
    {
      image: award4,
      title: t("distinctions.euroToques"),
      description: t("distinctions.euroToquesDesc"),
    },
    {
      image: award5,
      title: t("distinctions.gastro"),
      description: t("distinctions.gastroDesc"),
    },
  ];

  return (
    <section id="distinctions" className="py-32 bg-card">
      <div className="container mx-auto px-4">
        <h2 className="text-5xl md:text-6xl font-serif font-bold text-center mb-8 text-primary">
          {t("distinctions.title")}
        </h2>
        <p className="text-center text-muted-foreground mb-20 max-w-2xl mx-auto text-lg">
          {t("distinctions.subtitle")}
        </p>

        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-10 max-w-7xl mx-auto">
          {awards.map((award, index) => (
            <div
              key={index}
              className="text-center p-10 rounded-lg bg-background border border-border hover:border-accent transition-all hover-scale"
            >
              <img 
                src={award.image} 
                alt={award.title}
                className="w-16 h-16 mx-auto mb-6 object-contain"
              />
              <h3 className="text-xl font-semibold mb-4 text-foreground">
                {award.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed">{award.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-20 text-center max-w-3xl mx-auto">
          <p className="text-lg text-foreground/80 leading-relaxed">
            {t("distinctions.footer")}
          </p>
        </div>
      </div>
    </section>
  );
};

export default Distinctions;
