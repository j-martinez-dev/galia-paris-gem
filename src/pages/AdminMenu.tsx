import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Loader2, LogOut, Pencil, Trash2, Plus } from "lucide-react";
import { Session } from "@supabase/supabase-js";

interface MenuItem {
  id: string;
  name: string;
  description: string;
  name_es: string;
  name_en: string;
  name_fr: string;
  description_es: string;
  description_en: string;
  description_fr: string;
  price: number;
  category: string;
  is_available: boolean;
  display_order: number;
}

const AdminMenu = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [formData, setFormData] = useState({
    name_es: "",
    name_en: "",
    name_fr: "",
    description_es: "",
    description_en: "",
    description_fr: "",
    price: "",
    category: "starter",
    is_available: true,
  });
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        if (!session) {
          navigate("/admin");
        }
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (!session) {
        navigate("/admin");
      } else {
        fetchMenuItems();
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const fetchMenuItems = async () => {
    try {
      const { data, error } = await supabase
        .from("menu_items")
        .select("*")
        .order("category")
        .order("display_order");

      if (error) throw error;
      setMenuItems(data || []);
    } catch (error) {
      console.error("Error al cargar el menú:", error);
      toast({
        title: "Error",
        description: "No se pudo cargar el menú.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const itemData = {
        name: formData.name_es,
        description: formData.description_es,
        name_es: formData.name_es,
        name_en: formData.name_en,
        name_fr: formData.name_fr,
        description_es: formData.description_es,
        description_en: formData.description_en,
        description_fr: formData.description_fr,
        price: parseFloat(formData.price),
        category: formData.category,
        is_available: formData.is_available,
        display_order: menuItems.filter(item => item.category === formData.category).length,
      };

      if (editingItem) {
        const { error } = await supabase
          .from("menu_items")
          .update(itemData)
          .eq("id", editingItem.id);

        if (error) throw error;

        toast({
          title: "Plato actualizado",
          description: "El plato ha sido actualizado correctamente.",
        });
      } else {
        const { error } = await supabase
          .from("menu_items")
          .insert(itemData);

        if (error) throw error;

        toast({
          title: "Plato agregado",
          description: "El plato ha sido agregado al menú.",
        });
      }

      setIsDialogOpen(false);
      setEditingItem(null);
      setFormData({
        name_es: "",
        name_en: "",
        name_fr: "",
        description_es: "",
        description_en: "",
        description_fr: "",
        price: "",
        category: "starter",
        is_available: true,
      });
      fetchMenuItems();
    } catch (error) {
      console.error("Error al guardar el plato:", error);
      toast({
        title: "Error",
        description: "No se pudo guardar el plato.",
        variant: "destructive",
      });
    }
  };

  const handleEdit = (item: MenuItem) => {
    setEditingItem(item);
    setFormData({
      name_es: item.name_es,
      name_en: item.name_en,
      name_fr: item.name_fr,
      description_es: item.description_es,
      description_en: item.description_en,
      description_fr: item.description_fr,
      price: item.price.toString(),
      category: item.category,
      is_available: item.is_available,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("¿Está seguro de eliminar este plato?")) return;

    try {
      const { error } = await supabase
        .from("menu_items")
        .delete()
        .eq("id", id);

      if (error) throw error;

      toast({
        title: "Plato eliminado",
        description: "El plato ha sido eliminado del menú.",
      });

      fetchMenuItems();
    } catch (error) {
      console.error("Error al eliminar el plato:", error);
      toast({
        title: "Error",
        description: "No se pudo eliminar el plato.",
        variant: "destructive",
      });
    }
  };

  const toggleAvailability = async (item: MenuItem) => {
    try {
      const { error } = await supabase
        .from("menu_items")
        .update({ is_available: !item.is_available })
        .eq("id", item.id);

      if (error) throw error;

      toast({
        title: item.is_available ? "Plato desactivado" : "Plato activado",
        description: `El plato ${item.is_available ? "no se mostrará" : "se mostrará"} en el menú público.`,
      });

      fetchMenuItems();
    } catch (error) {
      console.error("Error al cambiar disponibilidad:", error);
      toast({
        title: "Error",
        description: "No se pudo cambiar la disponibilidad.",
        variant: "destructive",
      });
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/admin");
  };

  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      starter: "Entrées",
      main: "Plats",
      dessert: "Desserts",
      drink: "Boissons"
    };
    return labels[category] || category;
  };

  if (!session || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-serif font-bold text-primary">Gestión del Menú</h1>
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => navigate("/admin/dashboard")}>
              Reservas
            </Button>
            <Button variant="outline" onClick={() => navigate("/admin/group-reservations")}>
              Grupos
            </Button>
            <Button variant="outline" onClick={() => navigate("/admin/gallery")}>
              Galería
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

      <main className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-semibold text-foreground">Platos del Menú</h2>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => {
                setEditingItem(null);
                setFormData({
                  name_es: "",
                  name_en: "",
                  name_fr: "",
                  description_es: "",
                  description_en: "",
                  description_fr: "",
                  price: "",
                  category: "starter",
                  is_available: true,
                });
              }}>
                <Plus className="w-4 h-4 mr-2" />
                Agregar Plato
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingItem ? "Editar Plato" : "Nuevo Plato"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <Tabs defaultValue="es" className="w-full">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="es">Español</TabsTrigger>
                    <TabsTrigger value="en">English</TabsTrigger>
                    <TabsTrigger value="fr">Français</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="es" className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Nombre (Español)</label>
                      <Input
                        value={formData.name_es}
                        onChange={(e) => setFormData({ ...formData, name_es: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Descripción (Español)</label>
                      <Textarea
                        value={formData.description_es}
                        onChange={(e) => setFormData({ ...formData, description_es: e.target.value })}
                        required
                      />
                    </div>
                  </TabsContent>

                  <TabsContent value="en" className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Name (English)</label>
                      <Input
                        value={formData.name_en}
                        onChange={(e) => setFormData({ ...formData, name_en: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Description (English)</label>
                      <Textarea
                        value={formData.description_en}
                        onChange={(e) => setFormData({ ...formData, description_en: e.target.value })}
                        required
                      />
                    </div>
                  </TabsContent>

                  <TabsContent value="fr" className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Nom (Français)</label>
                      <Input
                        value={formData.name_fr}
                        onChange={(e) => setFormData({ ...formData, name_fr: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Description (Français)</label>
                      <Textarea
                        value={formData.description_fr}
                        onChange={(e) => setFormData({ ...formData, description_fr: e.target.value })}
                        required
                      />
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Precio (€)</label>
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Categoría</label>
                    <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="starter">Entrées</SelectItem>
                        <SelectItem value="main">Plats</SelectItem>
                        <SelectItem value="dessert">Desserts</SelectItem>
                        <SelectItem value="drink">Boissons</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="is_available"
                    checked={formData.is_available}
                    onChange={(e) => setFormData({ ...formData, is_available: e.target.checked })}
                    className="rounded"
                  />
                  <label htmlFor="is_available" className="text-sm">
                    Disponible en el menú público
                  </label>
                </div>

                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button type="submit">
                    {editingItem ? "Actualizar" : "Agregar"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="bg-card rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>Descripción</TableHead>
                <TableHead>Precio</TableHead>
                <TableHead>Categoría</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {menuItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                    No hay platos en el menú.
                  </TableCell>
                </TableRow>
              ) : (
                menuItems.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.name_es}</TableCell>
                    <TableCell className="max-w-xs truncate">{item.description_es}</TableCell>
                    <TableCell>{item.price.toFixed(2)}€</TableCell>
                    <TableCell>{getCategoryLabel(item.category)}</TableCell>
                    <TableCell>
                      <Button
                        variant={item.is_available ? "default" : "secondary"}
                        size="sm"
                        onClick={() => toggleAvailability(item)}
                      >
                        {item.is_available ? "Disponible" : "No disponible"}
                      </Button>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(item)}
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDelete(item.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </main>
    </div>
  );
};

export default AdminMenu;
