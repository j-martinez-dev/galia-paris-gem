import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Plus, Pencil, Trash2, X } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface GiftVoucherOption {
  name: string;
  price: number;
}

interface GiftVoucher {
  id: string;
  title_es: string;
  title_en: string;
  title_fr: string;
  image_url: string;
  inclusions_es: string[];
  inclusions_en: string[];
  inclusions_fr: string[];
  options_es: GiftVoucherOption[];
  options_en: GiftVoucherOption[];
  options_fr: GiftVoucherOption[];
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
  const [selectedLanguage, setSelectedLanguage] = useState<"es" | "en" | "fr">("es");
  
  const [formData, setFormData] = useState({
    title_es: "",
    title_en: "",
    title_fr: "",
    price: "",
    is_active: true,
    display_order: "0",
  });

  const [inclusions, setInclusions] = useState({
    es: [] as string[],
    en: [] as string[],
    fr: [] as string[],
  });

  const [options, setOptions] = useState({
    es: [] as GiftVoucherOption[],
    en: [] as GiftVoucherOption[],
    fr: [] as GiftVoucherOption[],
  });

  const [newInclusion, setNewInclusion] = useState("");
  const [newOption, setNewOption] = useState({ name: "", price: "" });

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

      if (!imageUrl) {
        throw new Error("Image is required");
      }

      const voucherData = {
        title_es: formData.title_es,
        title_en: formData.title_en,
        title_fr: formData.title_fr,
        image_url: imageUrl,
        inclusions_es: inclusions.es,
        inclusions_en: inclusions.en,
        inclusions_fr: inclusions.fr,
        options_es: options.es,
        options_en: options.en,
        options_fr: options.fr,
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
    onError: (error: any) => {
      toast({
        title: "Error saving gift voucher",
        description: error.message,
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
      price: "",
      is_active: true,
      display_order: "0",
    });
    setInclusions({ es: [], en: [], fr: [] });
    setOptions({ es: [], en: [], fr: [] });
    setEditingVoucher(null);
    setImageFile(null);
    setSelectedLanguage("es");
    setNewInclusion("");
    setNewOption({ name: "", price: "" });
  };

  const handleEdit = (voucher: GiftVoucher) => {
    setEditingVoucher(voucher);
    setFormData({
      title_es: voucher.title_es,
      title_en: voucher.title_en,
      title_fr: voucher.title_fr,
      price: voucher.price.toString(),
      is_active: voucher.is_active,
      display_order: voucher.display_order.toString(),
    });
    setInclusions({
      es: voucher.inclusions_es,
      en: voucher.inclusions_en,
      fr: voucher.inclusions_fr,
    });
    // Asegurar que options siempre sea un array de objetos
    setOptions({
      es: Array.isArray(voucher.options_es) ? voucher.options_es : [],
      en: Array.isArray(voucher.options_en) ? voucher.options_en : [],
      fr: Array.isArray(voucher.options_fr) ? voucher.options_fr : [],
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate();
  };

  const addInclusion = () => {
    if (newInclusion.trim()) {
      setInclusions({
        ...inclusions,
        [selectedLanguage]: [...inclusions[selectedLanguage], newInclusion.trim()],
      });
      setNewInclusion("");
    }
  };

  const removeInclusion = (index: number) => {
    setInclusions({
      ...inclusions,
      [selectedLanguage]: inclusions[selectedLanguage].filter((_, i) => i !== index),
    });
  };

  const addOption = () => {
    if (newOption.name.trim() && newOption.price) {
      setOptions({
        ...options,
        [selectedLanguage]: [
          ...options[selectedLanguage],
          { name: newOption.name.trim(), price: parseFloat(newOption.price) },
        ],
      });
      setNewOption({ name: "", price: "" });
    }
  };

  const removeOption = (index: number) => {
    setOptions({
      ...options,
      [selectedLanguage]: options[selectedLanguage].filter((_, i) => i !== index),
    });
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
                {/* Language Selector */}
                <div>
                  <Label>Language</Label>
                  <Select value={selectedLanguage} onValueChange={(value: any) => setSelectedLanguage(value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="es">Español (ES)</SelectItem>
                      <SelectItem value="en">English (EN)</SelectItem>
                      <SelectItem value="fr">Français (FR)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Title for selected language */}
                <div>
                  <Label htmlFor={`title_${selectedLanguage}`}>
                    Title ({selectedLanguage.toUpperCase()})
                  </Label>
                  <Input
                    id={`title_${selectedLanguage}`}
                    value={formData[`title_${selectedLanguage}` as keyof typeof formData] as string}
                    onChange={(e) =>
                      setFormData({ ...formData, [`title_${selectedLanguage}`]: e.target.value })
                    }
                    required
                  />
                </div>

                {/* Image Upload */}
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

                {/* Inclusions */}
                <div>
                  <Label>Inclusions ({selectedLanguage.toUpperCase()})</Label>
                  <div className="flex gap-2 mb-2">
                    <Input
                      value={newInclusion}
                      onChange={(e) => setNewInclusion(e.target.value)}
                      placeholder="Add inclusion..."
                      onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addInclusion())}
                    />
                    <Button type="button" onClick={addInclusion}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {inclusions[selectedLanguage].map((item, index) => (
                      <div key={index} className="flex items-center gap-2 p-2 bg-accent/10 rounded">
                        <span className="flex-1">{item}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeInclusion(index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Options with Prices */}
                <div>
                  <Label>Options ({selectedLanguage.toUpperCase()})</Label>
                  <div className="flex gap-2 mb-2">
                    <Input
                      value={newOption.name}
                      onChange={(e) => setNewOption({ ...newOption, name: e.target.value })}
                      placeholder="Option name..."
                      className="flex-1"
                    />
                    <Input
                      type="number"
                      step="0.01"
                      value={newOption.price}
                      onChange={(e) => setNewOption({ ...newOption, price: e.target.value })}
                      placeholder="Price €"
                      className="w-32"
                    />
                    <Button type="button" onClick={addOption}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {options[selectedLanguage].map((item, index) => (
                      <div key={index} className="flex items-center gap-2 p-2 bg-accent/10 rounded">
                        <span className="flex-1">{item.name}</span>
                        <span className="text-sm font-medium">€{item.price}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeOption(index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Base Price */}
                <div>
                  <Label htmlFor="price">Base Price (€)</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    required
                  />
                </div>

                {/* Display Order and Active Status */}
                <div className="grid grid-cols-2 gap-4">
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
