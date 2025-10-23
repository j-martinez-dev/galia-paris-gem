import chefImage from "@/assets/chef-maxim-real.jpg";

const ChefSection = () => {
  return (
    <section id="chef" className="py-32 bg-background">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-16 items-center max-w-6xl mx-auto">
          <div className="order-2 md:order-1 space-y-6">
            <h2 className="text-5xl md:text-6xl font-serif font-bold text-primary">
              Maxim Godigna
            </h2>
            <div className="space-y-5 text-foreground/80 leading-relaxed text-lg">
              <p>
                Diplômé de la haute École de cuisine Grégoire Ferrandi et issu d'établissements 
                étoilés de renommée mondiale comme le Park Hyatt Place Vendôme et le restaurant 
                Le Paris de l'hôtel Le Lutetia, Maxim Godigna a créé son restaurant Galia en 2015.
              </p>
              <p>
                Avec un père Italo-Vénézuélien et une mère française, Maxim Godigna s'imprègne 
                de ces différentes cultures depuis son très jeune âge.
              </p>
              <p>
                La cuisine du chef est une fusion franco-sud-américaine avec une carte qui 
                change chaque semaine selon son inspiration. Tous les plats sont élaborés sur 
                place à base de produits frais et raffinés.
              </p>
            </div>
          </div>
          <div className="order-1 md:order-2">
            <img
              src={chefImage}
              alt="Chef Maxim Godigna"
              className="w-full h-auto rounded-lg shadow-2xl hover-scale"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default ChefSection;