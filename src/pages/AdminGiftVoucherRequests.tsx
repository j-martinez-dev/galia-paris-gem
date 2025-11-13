import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Download } from "lucide-react";
import { Link } from "react-router-dom";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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

interface GiftVoucherRequest {
  id: string;
  gift_voucher_id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  status: string;
  created_at: string;
  gift_vouchers: {
    title_fr: string;
    price: number;
  };
}

const AdminGiftVoucherRequests = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: requests, isLoading } = useQuery({
    queryKey: ["gift-voucher-requests"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("gift_voucher_requests" as any)
        .select(`
          *,
          gift_vouchers (
            title_fr,
            price
          )
        `)
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      return data as any as GiftVoucherRequest[];
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase
        .from("gift_voucher_requests" as any)
        .update({ status } as any)
        .eq("id", id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gift-voucher-requests"] });
      toast({ title: "Status updated successfully" });
    },
    onError: () => {
      toast({
        title: "Error updating status",
        variant: "destructive",
      });
    },
  });

  const exportToCSV = () => {
    if (!requests) return;

    const headers = ["Date", "First Name", "Last Name", "Email", "Phone", "Gift Voucher", "Price", "Status"];
    const rows = requests.map((req) => [
      new Date(req.created_at).toLocaleDateString(),
      req.first_name,
      req.last_name,
      req.email,
      req.phone,
      req.gift_vouchers.title_fr,
      `€${req.gift_vouchers.price}`,
      req.status,
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gift-voucher-requests-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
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
            <h1 className="text-3xl font-bold">Gift Voucher Requests</h1>
          </div>

          <Button onClick={exportToCSV} disabled={!requests || requests.length === 0}>
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
        </div>

        <div className="bg-card rounded-lg shadow">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Gift Voucher</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests?.map((request) => (
                <TableRow key={request.id}>
                  <TableCell>
                    {new Date(request.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">
                        {request.first_name} {request.last_name}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <div>{request.email}</div>
                      <div className="text-muted-foreground">{request.phone}</div>
                    </div>
                  </TableCell>
                  <TableCell>{request.gift_vouchers.title_fr}</TableCell>
                  <TableCell>€{request.gift_vouchers.price}</TableCell>
                  <TableCell>
                    <Select
                      value={request.status}
                      onValueChange={(value) =>
                        updateStatusMutation.mutate({ id: request.id, status: value })
                      }
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="confirmed">Confirmed</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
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

export default AdminGiftVoucherRequests;
