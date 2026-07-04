import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, TrendingUp, DollarSign, Users } from 'lucide-react';
import InvestmentForm from '@/components/investment/InvestmentForm';
import InvestmentTable from '@/components/investment/InvestmentTable';
import TotalCard from '@/components/dashboard/TotalCard';

export default function Placements() {
  const [showForm, setShowForm] = useState(false);
  const [editingDeal, setEditingDeal] = useState(null);
  const queryClient = useQueryClient();

  const { data: deals = [], isLoading } = useQuery({
    queryKey: ['investments'],
    queryFn: () => base44.entities.InvestmentDeal.list('-created_date'),
  });

  // Real-time sync
  useEffect(() => {
    const unsub = base44.entities.InvestmentDeal.subscribe(() => {
      queryClient.invalidateQueries({ queryKey: ['investments'] });
    });
    return unsub;
  }, [queryClient]);

  const totalInitial = deals.reduce((sum, d) => sum + (d.initial_amount || 0), 0);
  const totalRecurring = deals.reduce((sum, d) => sum + (d.recurring_amount || 0), 0);
  const totalCommission = deals.reduce((sum, d) => sum + (d.fund_commission || 0), 0);
  const sharePerAdvisor = totalCommission / 3;

  const formatCurrency = (val) =>
    new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(val);

  const handleEdit = (deal) => {
    setEditingDeal(deal);
    setShowForm(true);
  };

  const handleClose = () => {
    setShowForm(false);
    setEditingDeal(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground flex items-center gap-3">
            <TrendingUp className="w-8 h-8 text-primary" />
            Placements
          </h1>
          <p className="text-muted-foreground mt-1">Suivi de vos placements clients</p>
        </div>
        <Button onClick={() => { setEditingDeal(null); setShowForm(true); }} className="gap-2">
          <Plus className="w-4 h-4" />
          Nouveau placement
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <TotalCard title="Total Placements" value={formatCurrency(totalInitial)} icon={TrendingUp} color="blue" />
        <TotalCard title="Commission totale" value={formatCurrency(totalCommission)} icon={DollarSign} color="green" />
        <TotalCard title="Part / conseiller (÷3)" value={formatCurrency(sharePerAdvisor)} icon={Users} color="gold" />
        <TotalCard title="Cotisations récurrentes" value={formatCurrency(totalRecurring)} icon={DollarSign} color="purple" />
        <TotalCard title="Nombre de clients" value={deals.length} icon={Users} color="blue" />
      </div>

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
          </div>
        ) : (
          <InvestmentTable deals={deals} onEdit={handleEdit} />
        )}
      </Card>

      {showForm && (
        <InvestmentForm open={showForm} onClose={handleClose} editingDeal={editingDeal} />
      )}
    </div>
  );
}