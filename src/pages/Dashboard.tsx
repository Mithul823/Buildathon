import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  TrendingDown, 
  Calendar, 
  Wallet, 
  Plus, 
  CreditCard,
  IndianRupee,
  MoreVertical,
  Trash2,
  Eye,
  Loader2
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Debt {
  id: string;
  name: string;
  creditor: string;
  total_amount: number;
  remaining_amount: number;
  interest_rate: number;
  minimum_payment: number;
  due_date: string | null;
  debt_type: string;
  status: string;
}

const Dashboard = () => {
  const [debts, setDebts] = useState<Debt[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [payDialogOpen, setPayDialogOpen] = useState(false);
  const [selectedDebt, setSelectedDebt] = useState<Debt | null>(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [newDebt, setNewDebt] = useState({
    name: "",
    creditor: "",
    total_amount: "",
    remaining_amount: "",
    interest_rate: "",
    minimum_payment: "",
    due_date: "",
    debt_type: "personal_loan",
  });
  const { toast } = useToast();

  const fetchDebts = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from("debts")
      .select("*")
      .eq("user_id", user.id)
      .eq("status", "active")
      .order("due_date", { ascending: true });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to fetch debts",
        variant: "destructive",
      });
    } else {
      setDebts(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchDebts();
  }, []);

  const totalDebt = debts.reduce((sum, debt) => sum + Number(debt.remaining_amount), 0);
  const nextDue = debts.length > 0 && debts[0].due_date 
    ? { debt: debts[0], date: new Date(debts[0].due_date) }
    : null;
  const suggestedMonthly = debts.reduce((sum, debt) => sum + Number(debt.minimum_payment), 0);

  const handleAddDebt = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from("debts").insert({
      user_id: user.id,
      name: newDebt.name,
      creditor: newDebt.creditor,
      total_amount: parseFloat(newDebt.total_amount),
      remaining_amount: parseFloat(newDebt.remaining_amount || newDebt.total_amount),
      interest_rate: parseFloat(newDebt.interest_rate) || 0,
      minimum_payment: parseFloat(newDebt.minimum_payment) || 0,
      due_date: newDebt.due_date || null,
      debt_type: newDebt.debt_type,
    });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to add debt",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: "Debt added successfully",
      });
      setDialogOpen(false);
      setNewDebt({
        name: "",
        creditor: "",
        total_amount: "",
        remaining_amount: "",
        interest_rate: "",
        minimum_payment: "",
        due_date: "",
        debt_type: "personal_loan",
      });
      fetchDebts();
    }
  };

  const handlePayDebt = async () => {
    if (!selectedDebt || !paymentAmount) return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const amount = parseFloat(paymentAmount);
    const newRemaining = Math.max(0, Number(selectedDebt.remaining_amount) - amount);

    // Create transaction
    await supabase.from("transactions").insert({
      user_id: user.id,
      debt_id: selectedDebt.id,
      amount: amount,
      transaction_type: "payment",
      description: `Payment towards ${selectedDebt.name}`,
    });

    // Update debt
    const updateData: any = { remaining_amount: newRemaining };
    if (newRemaining === 0) {
      updateData.status = "paid";
    }

    const { error } = await supabase
      .from("debts")
      .update(updateData)
      .eq("id", selectedDebt.id);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to process payment",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Payment Successful",
        description: `₹${amount.toLocaleString("en-IN")} paid towards ${selectedDebt.name}`,
      });
      setPayDialogOpen(false);
      setPaymentAmount("");
      setSelectedDebt(null);
      fetchDebts();
    }
  };

  const handleDeleteDebt = async (debtId: string) => {
    const { error } = await supabase.from("debts").delete().eq("id", debtId);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to delete debt",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Deleted",
        description: "Debt removed successfully",
      });
      fetchDebts();
    }
  };

  const debtTypeLabels: Record<string, string> = {
    personal_loan: "Personal Loan",
    credit_card: "Credit Card",
    home_loan: "Home Loan",
    car_loan: "Car Loan",
    education_loan: "Education Loan",
    other: "Other",
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Track and manage your debts</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="accent">
              <Plus className="w-5 h-5" />
              Add New Debt
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Debt</DialogTitle>
              <DialogDescription>
                Enter the details of your debt to start tracking it.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddDebt} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Debt Name</Label>
                  <Input
                    id="name"
                    placeholder="e.g., HDFC Personal Loan"
                    value={newDebt.name}
                    onChange={(e) => setNewDebt({ ...newDebt, name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="creditor">Creditor</Label>
                  <Input
                    id="creditor"
                    placeholder="e.g., HDFC Bank"
                    value={newDebt.creditor}
                    onChange={(e) => setNewDebt({ ...newDebt, creditor: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="debt_type">Debt Type</Label>
                <Select
                  value={newDebt.debt_type}
                  onValueChange={(value) => setNewDebt({ ...newDebt, debt_type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="personal_loan">Personal Loan</SelectItem>
                    <SelectItem value="credit_card">Credit Card</SelectItem>
                    <SelectItem value="home_loan">Home Loan</SelectItem>
                    <SelectItem value="car_loan">Car Loan</SelectItem>
                    <SelectItem value="education_loan">Education Loan</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="total_amount">Total Amount (₹)</Label>
                  <Input
                    id="total_amount"
                    type="number"
                    placeholder="100000"
                    value={newDebt.total_amount}
                    onChange={(e) => setNewDebt({ ...newDebt, total_amount: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="remaining_amount">Remaining (₹)</Label>
                  <Input
                    id="remaining_amount"
                    type="number"
                    placeholder="Leave blank if same as total"
                    value={newDebt.remaining_amount}
                    onChange={(e) => setNewDebt({ ...newDebt, remaining_amount: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="interest_rate">Interest Rate (%)</Label>
                  <Input
                    id="interest_rate"
                    type="number"
                    step="0.01"
                    placeholder="12.5"
                    value={newDebt.interest_rate}
                    onChange={(e) => setNewDebt({ ...newDebt, interest_rate: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="minimum_payment">Min. Payment (₹)</Label>
                  <Input
                    id="minimum_payment"
                    type="number"
                    placeholder="5000"
                    value={newDebt.minimum_payment}
                    onChange={(e) => setNewDebt({ ...newDebt, minimum_payment: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="due_date">Due Date</Label>
                <Input
                  id="due_date"
                  type="date"
                  value={newDebt.due_date}
                  onChange={(e) => setNewDebt({ ...newDebt, due_date: e.target.value })}
                />
              </div>

              <Button type="submit" className="w-full">Add Debt</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card variant="stat">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary-foreground/20 flex items-center justify-center">
                <TrendingDown className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <p className="text-muted-foreground/80 text-sm">Total Debt</p>
                <p className="text-3xl font-bold">
                  ₹{totalDebt.toLocaleString("en-IN")}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card variant="elevated">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-coral/20 flex items-center justify-center">
                <Calendar className="w-6 h-6 text-coral" />
              </div>
              <div>
                <p className="text-muted-foreground text-sm">Next Due</p>
                <p className="text-2xl font-bold">
                  {nextDue
                    ? format(nextDue.date, "dd MMM yyyy")
                    : "No dues"}
                </p>
                {nextDue && (
                  <p className="text-sm text-muted-foreground">{nextDue.debt.name}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card variant="elevated">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center">
                <Wallet className="w-6 h-6 text-accent" />
              </div>
              <div>
                <p className="text-muted-foreground text-sm">Suggested Monthly</p>
                <p className="text-2xl font-bold">
                  ₹{suggestedMonthly.toLocaleString("en-IN")}
                </p>
                <p className="text-sm text-muted-foreground">To stay on track</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Debts List */}
      <Card>
        <CardHeader>
          <CardTitle>Your Debts</CardTitle>
          <CardDescription>
            {debts.length === 0
              ? "No debts added yet. Add your first debt to start tracking!"
              : `You have ${debts.length} active debt${debts.length > 1 ? "s" : ""}`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {debts.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-2xl bg-muted mx-auto mb-4 flex items-center justify-center">
                <CreditCard className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground">No debts to display</p>
              <Button variant="outline" className="mt-4" onClick={() => setDialogOpen(true)}>
                <Plus className="w-4 h-4" />
                Add Your First Debt
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {debts.map((debt) => (
                <div
                  key={debt.id}
                  className="flex items-center justify-between p-4 rounded-xl border bg-card hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                      <IndianRupee className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold">{debt.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {debt.creditor} • {debtTypeLabels[debt.debt_type]}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="font-bold text-lg">
                        ₹{Number(debt.remaining_amount).toLocaleString("en-IN")}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        of ₹{Number(debt.total_amount).toLocaleString("en-IN")}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="accent"
                        size="sm"
                        onClick={() => {
                          setSelectedDebt(debt);
                          setPayDialogOpen(true);
                        }}
                      >
                        Pay
                      </Button>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>
                            <Eye className="w-4 h-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => handleDeleteDebt(debt.id)}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pay Dialog */}
      <Dialog open={payDialogOpen} onOpenChange={setPayDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Make a Payment</DialogTitle>
            <DialogDescription>
              {selectedDebt && (
                <>
                  Pay towards <strong>{selectedDebt.name}</strong>
                  <br />
                  Remaining: ₹{Number(selectedDebt.remaining_amount).toLocaleString("en-IN")}
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="payment_amount">Payment Amount (₹)</Label>
              <Input
                id="payment_amount"
                type="number"
                placeholder="Enter amount"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                max={selectedDebt?.remaining_amount}
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setPaymentAmount(String(selectedDebt?.minimum_payment || 0))}
              >
                Min: ₹{Number(selectedDebt?.minimum_payment || 0).toLocaleString("en-IN")}
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setPaymentAmount(String(selectedDebt?.remaining_amount || 0))}
              >
                Full: ₹{Number(selectedDebt?.remaining_amount || 0).toLocaleString("en-IN")}
              </Button>
            </div>
            <Button onClick={handlePayDebt} className="w-full" variant="accent">
              Confirm Payment
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Dashboard;
