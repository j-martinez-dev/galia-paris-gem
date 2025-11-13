import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Plus, Pencil, Trash2, Upload } from "lucide-react";
import { Link } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";

interface GiftVoucher {
  id: string;
  title_es: string;
  title_en: string;
  title_fr: string;
  image_url: string;
  inclusions_es: string[];
  inclusions_en: string[];
  inclusions_fr: string[];
  options_es: string[];
  options_en: string[];
  options_fr: string[];
  price: number;
  is_active: boolean;
  display_order: number;
}

const AdminGiftVouchers = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingVoucher, setEditingVoucher] = useState<GiftVoucher | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    title_es: "",
    title_en: "",
    title_fr: "",
    inclusions_es: "",
    inclusions_en: "",
    inclusions_fr: "",
    options_es: "",
    options_en: "",
    options_fr: "",
    price: "",
    is_active: true,
    display_order: "0",
  });

  const { data: vouchers, isLoading } = useQuery({
    queryKey: ["admin-gift-vouchers"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("gift_vouchers" as any)
        .select("*")
        .order("display_order");
      
      if (error) throw error;
      return data as any as GiftVoucher[];
    },
  });

  const uploadImage = async (file: File) => {
    const fileExt = file.name.split(".").pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("gift-vouchers")
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
      .from("gift-vouchers")
      .getPublicUrl(filePath);

    return publicUrl;
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      let imageUrl = editingVoucher?.image_url || "";
      
      if (imageFile) {
        imageUrl = await uploadImage(imageFile);
      }

      const voucherData = {
        title_es: formData.title_es,
        title_en: formData.title_en,
        title_fr: formData.title_fr,
        image_url: imageUrl,
        inclusions_es: formData.inclusions_es.split("\n").filter(Boolean),
        inclusions_en: formData.inclusions_en.split("\n").filter(Boolean),
        inclusions_fr: formData.inclusions_fr.split("\n").filter(Boolean),
        options_es: formData.options_es.split("\n").filter(Boolean),
        options_en: formData.options_en.split("\n").filter(Boolean),
        options_fr: formData.options_fr.split("\n").filter(Boolean),
        price: parseFloat(formData.price),
        is_active: formData.is_active,
        display_order: parseInt(formData.display_order),
      };

      if (editingVoucher) {
        const { error } = await supabase
          .from("gift_vouchers" as any)
          .update(voucherData as any)
          .eq("id", editingVoucher.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("gift_vouchers" as any)
          .insert(voucherData as any);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-gift-vouchers"] });
      toast({ title: "Gift voucher saved successfully" });
      resetForm();
      setIsDialogOpen(false);
    },
    onError: () => {
      toast({
        title: "Error saving gift voucher",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("gift_vouchers" as any)
        .delete()
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-gift-vouchers"] });
      toast({ title: "Gift voucher deleted successfully" });
    },
    onError: () => {
      toast({
        title: "Error deleting gift voucher",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setFormData({
      title_es: "",
      title_en: "",
      title_fr: "",
      inclusions_es: "",
      inclusions_en: "",
      inclusions_fr: "",
      options_es: "",
      options_en: "",
      options_fr: "",
      price: "",
      is_active: true,
      display_order: "0",
    });
    setEditingVoucher(null);
    setImageFile(null);
  };

  const handleEdit = (voucher: GiftVoucher) => {
    setEditingVoucher(voucher);
    setFormData({
      title_es: voucher.title_es,
      title_en: voucher.title_en,
      title_fr: voucher.title_fr,
      inclusions_es: voucher.inclusions_es.join("\n"),
      inclusions_en: voucher.inclusions_en.join("\n"),
      inclusions_fr: voucher.inclusions_fr.join("\n"),
      options_es: voucher.options_es.join("\n"),
      options_en: voucher.options_en.join("\n"),
      options_fr: voucher.options_fr.join("\n"),
      price: voucher.price.toString(),
      is_active: voucher.is_active,
      display_order: voucher.display_order.toString(),
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link to="/admin">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <h1 className="text-3xl font-bold">Gift Vouchers Management</h1>
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm}>
                <Plus className="mr-2 h-4 w-4" />
                Add Gift Voucher
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingVoucher ? "Edit Gift Voucher" : "Add Gift Voucher"}
                </DialogTitle>
              </DialogHeader>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="title_es">Title (ES)</Label>
                    <Input
                      id="title_es"
                      value={formData.title_es}
                      onChange={(e) => setFormData({ ...formData, title_es: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="title_en">Title (EN)</Label>
                    <Input
                      id="title_en"
                      value={formData.title_en}
                      onChange={(e) => setFormData({ ...formData, title_en: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="title_fr">Title (FR)</Label>
                    <Input
                      id="title_fr"
                      value={formData.title_fr}
                      onChange={(e) => setFormData({ ...formData, title_fr: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="image">Image</Label>
                  <Input
                    id="image"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                    required={!editingVoucher}
                  />
                  {editingVoucher && (
                    <p className="text-sm text-muted-foreground mt-1">
                      Current image will be kept if no new image is uploaded
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="inclusions_es">Inclusions (ES) - one per line</Label>
                    <textarea
                      id="inclusions_es"
                      className="w-full min-h-[100px] rounded-md border border-input bg-background px-3 py-2"
                      value={formData.inclusions_es}
                      onChange={(e) => setFormData({ ...formData, inclusions_es: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="inclusions_en">Inclusions (EN) - one per line</Label>
                    <textarea
                      id="inclusions_en"
                      className="w-full min-h-[100px] rounded-md border border-input bg-background px-3 py-2"
                      value={formData.inclusions_en}
                      onChange={(e) => setFormData({ ...formData, inclusions_en: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="inclusions_fr">Inclusions (FR) - one per line</Label>
                    <textarea
                      id="inclusions_fr"
                      className="w-full min-h-[100px] rounded-md border border-input bg-background px-3 py-2"
                      value={formData.inclusions_fr}
                      onChange={(e) => setFormData({ ...formData, inclusions_fr: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="options_es">Options (ES) - one per line</Label>
                    <textarea
                      id="options_es"
                      className="w-full min-h-[100px] rounded-md border border-input bg-background px-3 py-2"
                      value={formData.options_es}
                      onChange={(e) => setFormData({ ...formData, options_es: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="options_en">Options (EN) - one per line</Label>
                    <textarea
                      id="options_en"
                      className="w-full min-h-[100px] rounded-md border border-input bg-background px-3 py-2"
                      value={formData.options_en}
                      onChange={(e) => setFormData({ ...formData, options_en: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="options_fr">Options (FR) - one per line</Label>
                    <textarea
                      id="options_fr"
                      className="w-full min-h-[100px] rounded-md border border-input bg-background px-3 py-2"
                      value={formData.options_fr}
                      onChange={(e) => setFormData({ ...formData, options_fr: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="price">Price (€)</Label>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="display_order">Display Order</Label>
                    <Input
                      id="display_order"
                      type="number"
                      value={formData.display_order}
                      onChange={(e) => setFormData({ ...formData, display_order: e.target.value })}
                      required
                    />
                  </div>
                  <div className="flex items-center space-x-2 pt-8">
                    <Switch
                      id="is_active"
                      checked={formData.is_active}
                      onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                    />
                    <Label htmlFor="is_active">Active</Label>
                  </div>
                </div>

                <Button type="submit" disabled={saveMutation.isPending}>
                  {saveMutation.isPending ? "Saving..." : "Save Gift Voucher"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="bg-card rounded-lg shadow">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Image</TableHead>
                <TableHead>Title (FR)</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Order</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {vouchers?.map((voucher) => (
                <TableRow key={voucher.id}>
                  <TableCell>
                    <img
                      src={voucher.image_url}
                      alt={voucher.title_fr}
                      className="w-16 h-16 object-cover rounded"
                    />
                  </TableCell>
                  <TableCell className="font-medium">{voucher.title_fr}</TableCell>
                  <TableCell>€{voucher.price}</TableCell>
                  <TableCell>{voucher.display_order}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded text-xs ${
                      voucher.is_active 
                        ? "bg-green-100 text-green-800" 
                        : "bg-gray-100 text-gray-800"
                    }`}>
                      {voucher.is_active ? "Active" : "Inactive"}
                    </span>
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(voucher)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        if (confirm("Are you sure you want to delete this gift voucher?")) {
                          deleteMutation.mutate(voucher.id);
                        }
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
};

export default AdminGiftVouchers;
