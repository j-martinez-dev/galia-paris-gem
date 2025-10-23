import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);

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
              Le Chef
            </button>
            <button
              onClick={() => scrollToSection("menu")}
              className="text-foreground hover:text-accent transition-colors"
            >
              Menu
            </button>
            <button
              onClick={() => scrollToSection("distinctions")}
              className="text-foreground hover:text-accent transition-colors"
            >
              Distinctions
            </button>
            <button
              onClick={() => scrollToSection("gallery")}
              className="text-foreground hover:text-accent transition-colors"
            >
              Galerie
            </button>
            <button
              onClick={() => scrollToSection("reservations")}
              className="text-foreground hover:text-accent transition-colors"
            >
              Réserver
            </button>
            <Link to="/admin">
              <Button variant="outline" size="sm">
                Admin
              </Button>
            </Link>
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
              Le Chef
            </button>
            <button
              onClick={() => scrollToSection("menu")}
              className="block w-full text-left text-foreground hover:text-accent transition-colors py-2"
            >
              Menu
            </button>
            <button
              onClick={() => scrollToSection("distinctions")}
              className="block w-full text-left text-foreground hover:text-accent transition-colors py-2"
            >
              Distinctions
            </button>
            <button
              onClick={() => scrollToSection("gallery")}
              className="block w-full text-left text-foreground hover:text-accent transition-colors py-2"
            >
              Galerie
            </button>
            <button
              onClick={() => scrollToSection("reservations")}
              className="block w-full text-left text-foreground hover:text-accent transition-colors py-2"
            >
              Réserver
            </button>
            <Link to="/admin" onClick={() => setIsOpen(false)}>
              <Button variant="outline" size="sm" className="w-full">
                Admin
              </Button>
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;