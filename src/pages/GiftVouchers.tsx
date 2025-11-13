import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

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
  display_order: number;
}

const GiftVouchers = () => {
  const { t, i18n } = useTranslation();
  const { toast } = useToast();
  const [selectedVoucher, setSelectedVoucher] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });

  const { data: vouchers, isLoading } = useQuery({
    queryKey: ["gift-vouchers"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("gift_vouchers" as any)
        .select("*")
        .eq("is_active", true)
        .order("display_order");
      
      if (error) throw error;
      return data as any as GiftVoucher[];
    },
  });

  const createRequest = useMutation({
    mutationFn: async (data: typeof formData & { voucherId: string }) => {
      const { error } = await supabase.from("gift_voucher_requests" as any).insert({
        gift_voucher_id: data.voucherId,
        first_name: data.firstName,
        last_name: data.lastName,
        email: data.email,
        phone: data.phone,
      } as any);
      
      if (error) throw error;
    },
    onSuccess: () => {
      toast({
        title: t("giftVouchers.form.successTitle"),
        description: t("giftVouchers.form.successMessage"),
      });
      setFormData({ firstName: "", lastName: "", email: "", phone: "" });
      setSelectedVoucher(null);
    },
    onError: () => {
      toast({
        title: t("giftVouchers.form.errorTitle"),
        description: t("giftVouchers.form.errorMessage"),
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVoucher) return;
    
    createRequest.mutate({
      ...formData,
      voucherId: selectedVoucher,
    });
  };

  const getLocalizedField = (voucher: GiftVoucher, field: 'title' | 'inclusions' | 'options') => {
    const lang = i18n.language;
    return voucher[`${field}_${lang}` as keyof GiftVoucher] as string | string[];
  };

  return (
    <div className="min-h-screen">
      <Navigation />
      
      <main className="pt-20 pb-16 bg-background">
        <div className="container mx-auto px-4 max-w-6xl">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-primary mb-8 text-center">
            {t("giftVouchers.title")}
          </h1>

          {/* Introduction */}
          <div className="mb-12 space-y-6 text-center">
            <p className="text-xl text-foreground/90 leading-relaxed">
              {t("giftVouchers.intro")}
            </p>
            
            <div className="flex flex-wrap justify-center gap-3 text-lg font-medium text-primary">
              {["anniversary", "wedding", "thanks", "christmas", "departure"].map((occasion) => (
                <span key={occasion} className="px-4 py-2 bg-accent/10 rounded-full">
                  {t(`giftVouchers.occasions.${occasion}`)}
                </span>
              ))}
            </div>
          </div>

          {/* Terms and Conditions */}
          <div className="mb-12 p-6 bg-card rounded-lg">
            <h2 className="text-2xl font-serif font-bold text-primary mb-4">
              {t("giftVouchers.terms.title")}
            </h2>
            <div className="space-y-3 text-foreground/80">
              <p>{t("giftVouchers.terms.payment")}</p>
              <p>{t("giftVouchers.terms.validity")}</p>
            </div>
          </div>

          {/* Gift Vouchers List */}
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-8 mb-12">
              {vouchers?.map((voucher) => (
                <div
                  key={voucher.id}
                  className={`border rounded-lg overflow-hidden transition-all ${
                    selectedVoucher === voucher.id
                      ? "ring-2 ring-primary"
                      : "border-border hover:border-primary"
                  }`}
                >
                  <div className="relative h-64">
                    <img
                      src={voucher.image_url}
                      alt={getLocalizedField(voucher, 'title') as string}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  <div className="p-6">
                    <h3 className="text-2xl font-serif font-bold text-primary mb-4">
                      {getLocalizedField(voucher, 'title')}
                    </h3>
                    
                    <div className="mb-4">
                      <h4 className="font-semibold text-foreground mb-2">
                        {t("giftVouchers.includes")}:
                      </h4>
                      <ul className="list-disc list-inside space-y-1 text-foreground/80">
                        {(getLocalizedField(voucher, 'inclusions') as string[]).map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>
                    
                    {Array.isArray(getLocalizedField(voucher, 'options')) && 
                     (getLocalizedField(voucher, 'options') as any[]).length > 0 && (
                      <div className="mb-4">
                        <h4 className="font-semibold text-foreground mb-2">
                          {t("giftVouchers.options")}:
                        </h4>
                        <ul className="list-disc list-inside space-y-1 text-foreground/80">
                          {(getLocalizedField(voucher, 'options') as any[]).map((item: any, idx) => (
                            <li key={idx}>
                              {typeof item === 'string' ? item : `${item.name} - €${item.price}`}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    
                    <div className="flex items-center justify-between mt-6">
                      <span className="text-3xl font-bold text-primary">
                        €{voucher.price}
                      </span>
                      <Button
                        onClick={() => setSelectedVoucher(voucher.id)}
                        variant={selectedVoucher === voucher.id ? "default" : "outline"}
                      >
                        {selectedVoucher === voucher.id
                          ? t("giftVouchers.selected")
                          : t("giftVouchers.select")}
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Order Form */}
          {selectedVoucher && (
            <div className="max-w-2xl mx-auto bg-accent/5 p-8 rounded-lg">
              <h2 className="text-3xl font-serif font-bold text-primary mb-6 text-center">
                {t("giftVouchers.form.title")}
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="firstName">{t("giftVouchers.form.firstName")}</Label>
                    <Input
                      id="firstName"
                      value={formData.firstName}
                      onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                      required
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="lastName">{t("giftVouchers.form.lastName")}</Label>
                    <Input
                      id="lastName"
                      value={formData.lastName}
                      onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                      required
                    />
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="email">{t("giftVouchers.form.email")}</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>
                
                <div>
                  <Label htmlFor="phone">{t("giftVouchers.form.phone")}</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    required
                  />
                </div>
                
                <Button
                  type="submit"
                  className="w-full"
                  disabled={createRequest.isPending}
                >
                  {createRequest.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {t("giftVouchers.form.submitting")}
                    </>
                  ) : (
                    t("giftVouchers.form.submit")
                  )}
                </Button>
              </form>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default GiftVouchers;
