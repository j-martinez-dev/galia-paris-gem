import award1 from "@/assets/award1.png";
import award2 from "@/assets/award2.png";
import award3 from "@/assets/award3.png";
import award4 from "@/assets/award4.jpg";
import award5 from "@/assets/award5.jpg";

const Distinctions = () => {
  const awards = [
    {
      image: award1,
      title: "Top 20 Restaurants de París",
      description: "Clasificado entre los 20 mejores restaurantes de París (2016)",
    },
    {
      image: award2,
      title: "Distinction Gault & Millau",
      description: "Reconocido por la prestigiosa guía gastronómica francesa",
    },
    {
      image: award3,
      title: "Maître Restaurateur",
      description: "Título otorgado por el Estado francés que garantiza la excelencia culinaria",
    },
    {
      image: award4,
      title: "Miembro Euro-Toques",
      description: "Parte de la asociación europea de chefs comprometidos con la calidad",
    },
    {
      image: award5,
      title: "Reconocimiento Gastronómico",
      description: "Distinción por la excelencia en alta cocina francesa",
    },
  ];

  return (
    <section id="distinctions" className="py-32 bg-background">
      <div className="container mx-auto px-4">
        <h2 className="text-5xl md:text-6xl font-serif font-bold text-center mb-8 text-primary">
          Distinciones & Premios
        </h2>
        <p className="text-center text-muted-foreground mb-20 max-w-2xl mx-auto text-lg">
          Reconocimientos que avalan nuestra excelencia gastronómica
        </p>

        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-10 max-w-7xl mx-auto">
          {awards.map((award, index) => (
            <div
              key={index}
              className="text-center p-10 rounded-lg bg-card border border-border hover:border-accent transition-all hover-scale"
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
            Desde 2015, el Restaurant Galia se ha consolidado como referencia de la gastronomía 
            parisiana, destacando por su cocina innovadora que fusiona la tradición francesa 
            con las raíces sudamericanas del Chef Maxim Godigna.
          </p>
        </div>
      </div>
    </section>
  );
};

export default Distinctions;