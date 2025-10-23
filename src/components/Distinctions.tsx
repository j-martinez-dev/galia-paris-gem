import { Award, Star, Users } from "lucide-react";

const Distinctions = () => {
  const awards = [
    {
      icon: Star,
      title: "Cuisine Bistronomique",
      description: "Une approche moderne de la gastronomie française",
    },
    {
      icon: Award,
      title: "Produits Frais & Raffinés",
      description: "Sélection rigoureuse des meilleurs producteurs",
    },
    {
      icon: Users,
      title: "Expérience Culinaire Unique",
      description: "Une fusion franco-sud-américaine exceptionnelle",
    },
  ];

  return (
    <section id="distinctions" className="py-32 bg-background">
      <div className="container mx-auto px-4">
        <h2 className="text-5xl md:text-6xl font-serif font-bold text-center mb-20 text-primary">
          Excellence
        </h2>

        <div className="grid md:grid-cols-3 gap-10 max-w-5xl mx-auto">
          {awards.map((award, index) => (
            <div
              key={index}
              className="text-center p-10 rounded-lg bg-card border border-border hover:border-accent transition-all hover-scale"
            >
              <award.icon className="w-16 h-16 mx-auto mb-6 text-accent" />
              <h3 className="text-xl font-semibold mb-4 text-foreground">
                {award.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed">{award.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-20 text-center max-w-3xl mx-auto">
          <p className="text-lg text-foreground/80 leading-relaxed">
            Depuis 2015, le Restaurant Galia s'est imposé comme une référence de la 
            gastronomie parisienne, proposant une cuisine créative qui mêle tradition 
            et innovation, dans un cadre élégant et chaleureux.
          </p>
        </div>
      </div>
    </section>
  );
};

export default Distinctions;