import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Loader2, LogOut, Trash2, Plus, Upload } from "lucide-react";
import { Session } from "@supabase/supabase-js";

interface GalleryImage {
  id: string;
  title: string;
  image_url: string;
  display_order: number;
  is_visible: boolean;
}

const AdminGallery = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    file: null as File | null,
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
        fetchImages();
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const fetchImages = async () => {
    try {
      const { data, error } = await supabase
        .from("gallery_images")
        .select("*")
        .order("display_order");

      if (error) throw error;
      setImages(data || []);
    } catch (error) {
      console.error("Error al cargar la galería:", error);
      toast({
        title: "Error",
        description: "No se pudo cargar la galería.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.file) return;

    setIsUploading(true);
    try {
      const fileExt = formData.file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("gallery")
        .upload(fileName, formData.file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from("gallery")
        .getPublicUrl(fileName);

      const { error: dbError } = await supabase.from("gallery_images").insert({
        title: formData.title,
        image_url: publicUrl,
        display_order: images.length,
        is_visible: true,
      });

      if (dbError) throw dbError;

      toast({
        title: "Imagen subida",
        description: "La imagen ha sido añadida a la galería.",
      });

      setIsDialogOpen(false);
      setFormData({ title: "", file: null });
      fetchImages();
    } catch (error) {
      console.error("Error al subir la imagen:", error);
      toast({
        title: "Error",
        description: "No se pudo subir la imagen.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (image: GalleryImage) => {
    if (!confirm("¿Está seguro de eliminar esta imagen?")) return;

    try {
      const fileName = image.image_url.split('/').pop();
      
      if (fileName) {
        await supabase.storage.from("gallery").remove([fileName]);
      }

      const { error } = await supabase
        .from("gallery_images")
        .delete()
        .eq("id", image.id);

      if (error) throw error;

      toast({
        title: "Imagen eliminada",
        description: "La imagen ha sido eliminada de la galería.",
      });

      fetchImages();
    } catch (error) {
      console.error("Error al eliminar la imagen:", error);
      toast({
        title: "Error",
        description: "No se pudo eliminar la imagen.",
        variant: "destructive",
      });
    }
  };

  const handleImportGallery = async () => {
    if (!confirm("¿Desea importar las imágenes de la galería predeterminada? Esto agregará 10 nuevas imágenes.")) return;

    setIsImporting(true);
    try {
      const imageNames = [
        "image1.jpeg", "image2.jpeg", "image3.jpeg", "image4.jpeg", "image5.jpeg",
        "image6.jpeg", "image7.jpeg", "image8.jpeg", "image9.jpeg", "image10.jpeg"
      ];

      let importedCount = 0;

      for (const imageName of imageNames) {
        try {
          const response = await fetch(`/gallery/${imageName}`);
          if (!response.ok) continue;

          const blob = await response.blob();
          const fileName = `${Math.random()}-${imageName}`;

          const { error: uploadError } = await supabase.storage
            .from("gallery")
            .upload(fileName, blob);

          if (uploadError) {
            console.error(`Error subiendo ${imageName}:`, uploadError);
            continue;
          }

          const { data: { publicUrl } } = supabase.storage
            .from("gallery")
            .getPublicUrl(fileName);

          const { error: dbError } = await supabase.from("gallery_images").insert({
            title: `Plato Restaurant Galia ${importedCount + 1}`,
            image_url: publicUrl,
            display_order: images.length + importedCount,
            is_visible: true,
          });

          if (dbError) {
            console.error(`Error guardando ${imageName}:`, dbError);
            continue;
          }

          importedCount++;
        } catch (error) {
          console.error(`Error procesando ${imageName}:`, error);
        }
      }

      toast({
        title: "Importación completada",
        description: `Se importaron ${importedCount} imágenes a la galería.`,
      });

      fetchImages();
    } catch (error) {
      console.error("Error al importar imágenes:", error);
      toast({
        title: "Error",
        description: "No se pudo completar la importación.",
        variant: "destructive",
      });
    } finally {
      setIsImporting(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/admin");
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
          <h1 className="text-2xl font-serif font-bold text-primary">Gestión de Galería</h1>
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
          <h2 className="text-3xl font-semibold text-foreground">Imágenes de la Galería</h2>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={handleImportGallery}
              disabled={isImporting}
            >
              {isImporting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Importando...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Importar Galería
                </>
              )}
            </Button>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => setFormData({ title: "", file: null })}>
                  <Plus className="w-4 h-4 mr-2" />
                  Subir Imagen
                </Button>
              </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Nueva Imagen</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Título</label>
                  <Input
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Imagen</label>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setFormData({ ...formData, file: e.target.files?.[0] || null })}
                    required
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={isUploading}>
                    {isUploading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Subiendo...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mr-2" />
                        Subir
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
          </div>
        </div>

        {images.length === 0 ? (
          <div className="text-center py-12 bg-card rounded-lg border border-border">
            <p className="text-muted-foreground text-lg">No hay imágenes en la galería.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {images.map((image) => (
              <div key={image.id} className="relative group">
                <div className="aspect-square overflow-hidden rounded-lg border border-border">
                  <img
                    src={image.image_url}
                    alt={image.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-2">
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDelete(image)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                <p className="mt-2 text-sm text-center truncate">{image.title}</p>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminGallery;