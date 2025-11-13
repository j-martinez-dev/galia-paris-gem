import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface AdminHeaderProps {
  title: string;
}

const AdminHeader = ({ title }: AdminHeaderProps) => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/admin");
  };

  return (
    <header className="border-b border-border bg-card">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <h1 className="text-2xl font-serif font-bold text-primary">{title}</h1>
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => navigate("/admin/dashboard")}>
            Reservas
          </Button>
          <Button variant="outline" onClick={() => navigate("/admin/group-reservations")}>
            Grupos
          </Button>
          <Button variant="outline" onClick={() => navigate("/admin/menu")}>
            Menú
          </Button>
          <Button variant="outline" onClick={() => navigate("/admin/gallery")}>
            Galería
          </Button>
          <Button variant="outline" onClick={() => navigate("/admin/gift-vouchers")}>
            Cartas Regalo
          </Button>
          <Button variant="outline" onClick={() => navigate("/admin/gift-voucher-requests")}>
            Solicitudes
          </Button>
          <Button variant="outline" onClick={() => navigate("/admin/opening-hours")}>
            Horarios
          </Button>
          <Button variant="outline" onClick={() => navigate("/")}>
            Ver sitio
          </Button>
          <Button variant="outline" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Salir
          </Button>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
