import chefImage from "@/assets/chef-maxim.jpg";

const ChefSection = () => {
  return (
    <section id="chef" className="py-24 bg-card">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="order-2 md:order-1">
            <h2 className="text-4xl md:text-5xl font-serif font-bold mb-6 text-accent">
              Maxim Godigna
            </h2>
            <div className="space-y-4 text-foreground/90 leading-relaxed">
              <p>
                Diplômé de la haute École de cuisine Grégoire Ferrandi et issu d'établissements 
                étoilés de renommée mondiale comme le Park Hyatt Place Vendôme et le restaurant 
                Le Paris de l'hôtel Le Lutetia, Maxim Godigna a créé son restaurant Galia en 2015.
              </p>
              <p>
                Avec un père Italo-Vénézuélien et une mère française, Maxim Godigna s'imprègne 
                de ces différentes cultures depuis son très jeune âge. Il découvre la cuisine 
                vénézuélienne aux côtés de sa grand-mère et développe une passion pour la 
                gastronomie.
              </p>
              <p>
                La cuisine du chef est une fusion franco-sud-américaine avec une carte qui 
                change toutes les semaines en fonction de son inspiration. Tous les plats sont 
                élaborés sur place à base de produits frais et raffinés.
              </p>
            </div>
          </div>
          <div className="order-1 md:order-2">
            <img
              src={chefImage}
              alt="Chef Maxim Godigna"
              className="w-full h-auto rounded-lg shadow-2xl"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default ChefSection;