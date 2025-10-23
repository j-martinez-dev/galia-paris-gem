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

const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { t, i18n } = useTranslation();

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
  };

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
      setIsOpen(false);
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-sm border-b border-border shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          <Link to="/" className="text-3xl font-serif font-bold text-primary">
            Galia
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <button
              onClick={() => scrollToSection("chef")}
              className="text-foreground hover:text-accent transition-colors"
            >
              {t("nav.chef")}
            </button>
            <button
              onClick={() => scrollToSection("menu")}
              className="text-foreground hover:text-accent transition-colors"
            >
              {t("nav.menu")}
            </button>
            <button
              onClick={() => scrollToSection("distinctions")}
              className="text-foreground hover:text-accent transition-colors"
            >
              {t("nav.distinctions")}
            </button>
            <button
              onClick={() => scrollToSection("gallery")}
              className="text-foreground hover:text-accent transition-colors"
            >
              {t("nav.gallery")}
            </button>
            <button
              onClick={() => scrollToSection("reservations")}
              className="text-foreground hover:text-accent transition-colors"
            >
              {t("nav.reserve")}
            </button>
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
            <button
              onClick={() => scrollToSection("chef")}
              className="block w-full text-left text-foreground hover:text-accent transition-colors py-2"
            >
              {t("nav.chef")}
            </button>
            <button
              onClick={() => scrollToSection("menu")}
              className="block w-full text-left text-foreground hover:text-accent transition-colors py-2"
            >
              {t("nav.menu")}
            </button>
            <button
              onClick={() => scrollToSection("distinctions")}
              className="block w-full text-left text-foreground hover:text-accent transition-colors py-2"
            >
              {t("nav.distinctions")}
            </button>
            <button
              onClick={() => scrollToSection("gallery")}
              className="block w-full text-left text-foreground hover:text-accent transition-colors py-2"
            >
              {t("nav.gallery")}
            </button>
            <button
              onClick={() => scrollToSection("reservations")}
              className="block w-full text-left text-foreground hover:text-accent transition-colors py-2"
            >
              {t("nav.reserve")}
            </button>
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