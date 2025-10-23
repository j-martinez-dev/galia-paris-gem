const MenuSection = () => {
  const starters = [
    { name: "Tartare de saumon", description: "Avocat, citron vert, coriandre" },
    { name: "Foie gras maison", description: "Chutney de figues, pain brioché" },
    { name: "Carpaccio de bœuf", description: "Parmesan, roquette, pignons" },
  ];

  const mains = [
    { name: "Filet de bar", description: "Légumes de saison, beurre blanc" },
    { name: "Magret de canard", description: "Purée de patate douce, jus au miel" },
    { name: "Risotto aux truffes", description: "Champignons sauvages, parmesan" },
  ];

  const desserts = [
    { name: "Tarte au citron meringuée", description: "Sablé breton, meringue italienne" },
    { name: "Fondant au chocolat", description: "Cœur coulant, glace vanille" },
    { name: "Crème brûlée", description: "Vanille de Madagascar" },
  ];

  const drinks = [
    { name: "Vins français sélectionnés", description: "Bordeaux, Bourgogne, Champagne" },
    { name: "Cocktails signature", description: "Créations du bar" },
    { name: "Digestifs", description: "Cognac, Armagnac, Liqueurs" },
  ];

  const MenuCategory = ({ title, items }: { title: string; items: typeof starters }) => (
    <div className="mb-12">
      <h3 className="text-3xl font-serif font-bold text-accent mb-8 text-center">
        {title}
      </h3>
      <div className="space-y-6">
        {items.map((item, index) => (
          <div key={index} className="border-b border-border pb-6 last:border-0">
            <h4 className="text-xl font-semibold text-foreground mb-2">{item.name}</h4>
            <p className="text-muted-foreground">{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <section id="menu" className="py-24 bg-background">
      <div className="container mx-auto px-4">
        <h2 className="text-5xl font-serif font-bold text-center mb-4 text-foreground">
          Notre Menu
        </h2>
        <p className="text-center text-muted-foreground mb-16 max-w-2xl mx-auto">
          Une carte qui évolue chaque semaine selon l'inspiration du chef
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