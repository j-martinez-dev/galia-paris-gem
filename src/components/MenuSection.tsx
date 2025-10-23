const MenuSection = () => {
  const starters = [
    { name: "Tartare de saumon", description: "Avocat, citron vert, coriandre", price: "18€" },
    { name: "Foie gras maison", description: "Chutney de figues, pain brioché", price: "22€" },
    { name: "Carpaccio de bœuf", description: "Parmesan, roquette, pignons", price: "16€" },
  ];

  const mains = [
    { name: "Filet de bar", description: "Légumes de saison, beurre blanc", price: "32€" },
    { name: "Magret de canard", description: "Purée de patate douce, jus au miel", price: "28€" },
    { name: "Risotto aux truffes", description: "Champignons sauvages, parmesan", price: "26€" },
  ];

  const desserts = [
    { name: "Tarte au citron meringuée", description: "Sablé breton, meringue italienne", price: "12€" },
    { name: "Fondant au chocolat", description: "Cœur coulant, glace vanille", price: "11€" },
    { name: "Crème brûlée", description: "Vanille de Madagascar", price: "10€" },
  ];

  const drinks = [
    { name: "Vins français sélectionnés", description: "Bordeaux, Bourgogne, Champagne", price: "8-15€" },
    { name: "Cocktails signature", description: "Créations du bar", price: "14€" },
    { name: "Digestifs", description: "Cognac, Armagnac, Liqueurs", price: "10-18€" },
  ];

  const MenuCategory = ({ title, items }: { title: string; items: typeof starters }) => (
    <div className="mb-12">
      <h3 className="text-3xl font-serif font-bold text-primary mb-10 text-center">
        {title}
      </h3>
      <div className="space-y-8">
        {items.map((item, index) => (
          <div key={index} className="border-b border-border pb-6 last:border-0">
            <div className="flex justify-between items-start mb-2">
              <h4 className="text-xl font-semibold text-foreground">{item.name}</h4>
              <span className="text-xl font-semibold text-accent ml-4">{item.price}</span>
            </div>
            <p className="text-muted-foreground text-base">{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <section id="menu" className="py-32 bg-card">
      <div className="container mx-auto px-4">
        <h2 className="text-5xl md:text-6xl font-serif font-bold text-center mb-6 text-primary">
          Notre Menu
        </h2>
        <p className="text-center text-muted-foreground mb-20 max-w-2xl mx-auto text-lg">
          Une carte hebdomadaire inspirée par les saisons et la créativité du chef
        </p>

        <div className="grid md:grid-cols-2 gap-12 max-w-6xl mx-auto">
          <MenuCategory title="Entrées" items={starters} />
          <MenuCategory title="Plats" items={mains} />
          <MenuCategory title="Desserts" items={desserts} />
          <MenuCategory title="Boissons" items={drinks} />
        </div>
      </div>
    </section>
  );
};

export default MenuSection;