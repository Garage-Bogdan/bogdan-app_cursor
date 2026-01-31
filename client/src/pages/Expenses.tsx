import { useExpenses, useDeleteExpense } from "@/hooks/use-expenses";
import { useCar } from "@/hooks/use-cars";
import { motion } from "framer-motion";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { format } from "date-fns";
import { AddExpenseModal } from "@/components/AddExpenseModal";
import { Trash2, TrendingUp, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";

const COLORS = ['#F1C40F', '#E67E22', '#E74C3C', '#3498DB', '#9B59B6'];

export default function Expenses() {
  const { data: expenses, isLoading } = useExpenses(1);
  const { mutate: deleteExpense } = useDeleteExpense();
  
  if (isLoading) return <div className="p-8 text-center">Loading...</div>;

  // Aggregate Data for Chart
  const categoryData = expenses?.reduce((acc, curr) => {
    const existing = acc.find(i => i.name === curr.category);
    if (existing) {
      existing.value += curr.amount;
    } else {
      acc.push({ name: curr.category, value: curr.amount });
    }
    return acc;
  }, [] as { name: string; value: number }[]) || [];

  const totalSpent = categoryData.reduce((acc, curr) => acc + curr.value, 0);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="p-4 pb-24 md:p-8 max-w-4xl mx-auto h-full flex flex-col"
    >
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-display text-white">Expenses</h1>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">Total Spent</p>
          <p className="text-xl font-bold text-primary">₴{totalSpent.toLocaleString()}</p>
        </div>
      </div>

      {/* Chart Section */}
      <div className="bg-card border border-white/5 rounded-3xl p-6 shadow-xl mb-6 flex flex-col md:flex-row items-center justify-between min-h-[300px]">
        <div className="w-full h-[250px] md:w-1/2">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={categoryData}
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
                stroke="none"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ backgroundColor: '#1F2228', borderColor: '#333', borderRadius: '8px', color: '#fff' }}
                itemStyle={{ color: '#fff' }}
                formatter={(value: number) => [`₴${value}`, 'Amount']}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Legend */}
        <div className="w-full md:w-1/2 grid grid-cols-2 gap-4 mt-4 md:mt-0">
          {categoryData.map((entry, index) => (
            <div key={entry.name} className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
              <div>
                <div className="text-sm font-medium text-white">{entry.name}</div>
                <div className="text-xs text-muted-foreground">₴{entry.value.toLocaleString()}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Transactions List */}
      <div className="flex-1 space-y-4">
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-lg font-semibold text-white">Recent Transactions</h2>
          <Button variant="ghost" size="icon" className="text-muted-foreground">
            <Filter className="w-4 h-4" />
          </Button>
        </div>

        <div className="space-y-3">
          {expenses?.slice().reverse().map((expense) => (
            <motion.div 
              key={expense.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-card/50 border border-white/5 p-4 rounded-xl flex justify-between items-center group"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-background flex items-center justify-center border border-white/5">
                  <TrendingUp className="w-4 h-4 text-muted-foreground" />
                </div>
                <div>
                  <div className="font-medium text-white">{expense.category}</div>
                  <div className="text-xs text-muted-foreground">
                    {format(new Date(expense.date), 'MMM d, yyyy')} • {expense.description || 'No notes'}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-bold text-white">₴{expense.amount}</span>
                <button 
                  onClick={() => deleteExpense(expense.id)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:bg-destructive/10 p-2 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
          
          {expenses?.length === 0 && (
            <div className="text-center text-muted-foreground py-8">
              No expenses recorded yet.
            </div>
          )}
        </div>
      </div>

      {/* Floating Action Button */}
      <div className="fixed bottom-20 right-4 md:bottom-8 md:right-8 z-50">
        <AddExpenseModal carId={1} />
      </div>
    </motion.div>
  );
}
