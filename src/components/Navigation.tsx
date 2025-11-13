import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import logoDark from "@/assets/logo-dark.png";

const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { t, i18n } = useTranslation();

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-sm border-b border-border shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          <Link to="/" className="flex items-center">
            <img 
              src={logoDark} 
              alt="Galia Restaurant" 
              className="h-12 w-auto"
            />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link
              to="/"
              className="text-foreground hover:text-accent transition-colors"
            >
              {t("nav.home")}
            </Link>
            <Link
              to="/about"
              className="text-foreground hover:text-accent transition-colors"
            >
              Galia
            </Link>
            <Link
              to="/chef"
              className="text-foreground hover:text-accent transition-colors"
            >
              {t("nav.chef")}
            </Link>
            <Link
              to="/reservations"
              className="text-foreground hover:text-accent transition-colors"
            >
              {t("nav.reserve")}
            </Link>
            <Link
              to="/gift-vouchers"
              className="text-foreground hover:text-accent transition-colors"
            >
              {t("nav.giftVouchers")}
            </Link>
            <Link
              to="/gallery"
              className="text-foreground hover:text-accent transition-colors"
            >
              {t("nav.gallery")}
            </Link>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <Globe className="w-4 h-4 mr-2" />
                  {i18n.language.toUpperCase()}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => changeLanguage("es")}>
                  Español
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => changeLanguage("en")}>
                  English
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => changeLanguage("fr")}>
                  Français
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-foreground"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden py-4 space-y-4 border-t border-border">
            <Link
              to="/"
              className="block w-full text-left text-foreground hover:text-accent transition-colors py-2"
              onClick={() => setIsOpen(false)}
            >
              {t("nav.home")}
            </Link>
            <Link
              to="/about"
              className="block w-full text-left text-foreground hover:text-accent transition-colors py-2"
              onClick={() => setIsOpen(false)}
            >
              Galia
            </Link>
            <Link
              to="/chef"
              className="block w-full text-left text-foreground hover:text-accent transition-colors py-2"
              onClick={() => setIsOpen(false)}
            >
              {t("nav.chef")}
            </Link>
            <Link
              to="/reservations"
              className="block w-full text-left text-foreground hover:text-accent transition-colors py-2"
              onClick={() => setIsOpen(false)}
            >
              {t("nav.reserve")}
            </Link>
            <Link
              to="/gift-vouchers"
              className="block w-full text-left text-foreground hover:text-accent transition-colors py-2"
              onClick={() => setIsOpen(false)}
            >
              {t("nav.giftVouchers")}
            </Link>
            <Link
              to="/gallery"
              className="block w-full text-left text-foreground hover:text-accent transition-colors py-2"
              onClick={() => setIsOpen(false)}
            >
              {t("nav.gallery")}
            </Link>
            <div className="pt-4 border-t border-border">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="w-full">
                    <Globe className="w-4 h-4 mr-2" />
                    {i18n.language.toUpperCase()}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => changeLanguage("es")}>
                    Español
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => changeLanguage("en")}>
                    English
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => changeLanguage("fr")}>
                    Français
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;