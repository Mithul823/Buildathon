import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  PiggyBank, 
  Plus, 
  Target, 
  TrendingUp,
  Loader2,
  IndianRupee,
  Calendar,
  Trash2
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { format, differenceInDays } from "date-fns";

interface SavingsGoal {
  id: string;
  name: string;
  target_amount: number;
  current_amount: number;
  target_date: string | null;
  created_at: string;
}

const Savings = () => {
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [addMoneyDialogOpen, setAddMoneyDialogOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<SavingsGoal | null>(null);
  const [addAmount, setAddAmount] = useState("");
  const [newGoal, setNewGoal] = useState({
    name: "",
    target_amount: "",
    target_date: "",
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from("savings")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (!error && data) {
      setGoals(data);
    }
    setLoading(false);
  };

  const handleAddGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from("savings").insert({
      user_id: user.id,
      name: newGoal.name,
      target_amount: parseFloat(newGoal.target_amount),
      target_date: newGoal.target_date || null,
    });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to create savings goal",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: "Savings goal created!",
      });
      setDialogOpen(false);
      setNewGoal({ name: "", target_amount: "", target_date: "" });
      fetchGoals();
    }
  };

  const handleAddMoney = async () => {
    if (!selectedGoal || !addAmount) return;

    const newAmount = Number(selectedGoal.current_amount) + parseFloat(addAmount);

    const { error } = await supabase
      .from("savings")
      .update({ current_amount: newAmount })
      .eq("id", selectedGoal.id);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to add money",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Money Added!",
        description: `₹${parseFloat(addAmount).toLocaleString("en-IN")} added to ${selectedGoal.name}`,
      });

      // Create transaction
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("transactions").insert({
          user_id: user.id,
          amount: parseFloat(addAmount),
          transaction_type: "savings",
          description: `Added to savings: ${selectedGoal.name}`,
        });
      }

      setAddMoneyDialogOpen(false);
      setAddAmount("");
      setSelectedGoal(null);
      fetchGoals();
    }
  };

  const handleDeleteGoal = async (goalId: string) => {
    const { error } = await supabase.from("savings").delete().eq("id", goalId);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to delete goal",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Deleted",
        description: "Savings goal removed",
      });
      fetchGoals();
    }
  };

  const totalSaved = goals.reduce((sum, g) => sum + Number(g.current_amount), 0);
  const totalTarget = goals.reduce((sum, g) => sum + Number(g.target_amount), 0);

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
          <h1 className="text-3xl font-bold">Savings Goals</h1>
          <p className="text-muted-foreground">Build your emergency fund and savings</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="accent">
              <Plus className="w-5 h-5" />
              New Goal
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Savings Goal</DialogTitle>
              <DialogDescription>
                Set a target and start saving towards your goal
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddGoal} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="goalName">Goal Name</Label>
                <Input
                  id="goalName"
                  placeholder="e.g., Emergency Fund"
                  value={newGoal.name}
                  onChange={(e) => setNewGoal({ ...newGoal, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="targetAmount">Target Amount (₹)</Label>
                <Input
                  id="targetAmount"
                  type="number"
                  placeholder="100000"
                  value={newGoal.target_amount}
                  onChange={(e) => setNewGoal({ ...newGoal, target_amount: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="targetDate">Target Date (Optional)</Label>
                <Input
                  id="targetDate"
                  type="date"
                  value={newGoal.target_date}
                  onChange={(e) => setNewGoal({ ...newGoal, target_date: e.target.value })}
                />
              </div>
              <Button type="submit" className="w-full">Create Goal</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card variant="stat">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary-foreground/20 flex items-center justify-center">
                <PiggyBank className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <p className="text-muted-foreground/80 text-sm">Total Saved</p>
                <p className="text-3xl font-bold">
                  ₹{totalSaved.toLocaleString("en-IN")}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card variant="elevated">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center">
                <Target className="w-6 h-6 text-accent" />
              </div>
              <div>
                <p className="text-muted-foreground text-sm">Total Target</p>
                <p className="text-2xl font-bold">
                  ₹{totalTarget.toLocaleString("en-IN")}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card variant="elevated">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gold/20 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-gold" />
              </div>
              <div>
                <p className="text-muted-foreground text-sm">Active Goals</p>
                <p className="text-2xl font-bold">{goals.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Goals */}
      <Card>
        <CardHeader>
          <CardTitle>Your Savings Goals</CardTitle>
          <CardDescription>Track progress towards your financial goals</CardDescription>
        </CardHeader>
        <CardContent>
          {goals.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-2xl bg-muted mx-auto mb-4 flex items-center justify-center">
                <PiggyBank className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground">No savings goals yet</p>
              <Button variant="outline" className="mt-4" onClick={() => setDialogOpen(true)}>
                <Plus className="w-4 h-4" />
                Create Your First Goal
              </Button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {goals.map((goal) => {
                const progress = (Number(goal.current_amount) / Number(goal.target_amount)) * 100;
                const daysLeft = goal.target_date
                  ? differenceInDays(new Date(goal.target_date), new Date())
                  : null;

                return (
                  <Card key={goal.id} variant="elevated" className="overflow-hidden">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center">
                            <Target className="w-5 h-5 text-accent" />
                          </div>
                          <div>
                            <p className="font-semibold">{goal.name}</p>
                            {goal.target_date && (
                              <p className="text-xs text-muted-foreground flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {daysLeft && daysLeft > 0
                                  ? `${daysLeft} days left`
                                  : format(new Date(goal.target_date), "dd MMM yyyy")}
                              </p>
                            )}
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          onClick={() => handleDeleteGoal(goal.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>

                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Progress</span>
                          <span className="font-semibold">{Math.round(progress)}%</span>
                        </div>
                        <Progress value={progress} className="h-2" />
                        <div className="flex justify-between">
                          <div>
                            <p className="text-xs text-muted-foreground">Saved</p>
                            <p className="font-bold text-accent">
                              ₹{Number(goal.current_amount).toLocaleString("en-IN")}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-muted-foreground">Target</p>
                            <p className="font-bold">
                              ₹{Number(goal.target_amount).toLocaleString("en-IN")}
                            </p>
                          </div>
                        </div>

                        <Button
                          variant="accent"
                          size="sm"
                          className="w-full"
                          onClick={() => {
                            setSelectedGoal(goal);
                            setAddMoneyDialogOpen(true);
                          }}
                        >
                          <IndianRupee className="w-4 h-4" />
                          Add Money
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Money Dialog */}
      <Dialog open={addMoneyDialogOpen} onOpenChange={setAddMoneyDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Money</DialogTitle>
            <DialogDescription>
              {selectedGoal && (
                <>
                  Add to <strong>{selectedGoal.name}</strong>
                  <br />
                  Current: ₹{Number(selectedGoal.current_amount).toLocaleString("en-IN")} / ₹{Number(selectedGoal.target_amount).toLocaleString("en-IN")}
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="addAmount">Amount (₹)</Label>
              <Input
                id="addAmount"
                type="number"
                placeholder="Enter amount"
                value={addAmount}
                onChange={(e) => setAddAmount(e.target.value)}
              />
            </div>
            <Button onClick={handleAddMoney} className="w-full" variant="accent">
              Add to Savings
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Savings;
