import { MapPin, Phone, Mail, Clock } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-background border-t border-border py-12">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-3 gap-8 mb-8">
          <div>
            <h3 className="text-2xl font-serif font-bold text-primary mb-4">Galia</h3>
            <p className="text-muted-foreground leading-relaxed">
              Restaurant gastronomique franco-sudaméricain au cœur du 14ᵉ arrondissement de Paris.
            </p>
          </div>

          <div>
            <h4 className="text-lg font-semibold text-foreground mb-4">Contact</h4>
            <div className="space-y-3 text-muted-foreground">
              <div className="flex items-start">
                <MapPin className="w-5 h-5 mr-2 mt-1 flex-shrink-0" />
                <span>14ᵉ arrondissement, Paris, France</span>
              </div>
              <div className="flex items-center">
                <Phone className="w-5 h-5 mr-2 flex-shrink-0" />
                <span>+33 1 XX XX XX XX</span>
              </div>
              <div className="flex items-center">
                <Mail className="w-5 h-5 mr-2 flex-shrink-0" />
                <span>contact@restaurantgalia.com</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-lg font-semibold text-foreground mb-4">Horaires</h4>
            <div className="space-y-2 text-muted-foreground">
              <div className="flex items-start">
                <Clock className="w-5 h-5 mr-2 mt-1 flex-shrink-0" />
                <div>
                  <p>Déjeuner: 12h00 - 14h30</p>
                  <p>Dîner: 19h00 - 22h30</p>
                  <p className="mt-2 text-sm">Fermé dimanche et lundi</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-border pt-8 text-center text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Restaurant Galia. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;