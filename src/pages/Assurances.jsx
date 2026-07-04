import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Shield, DollarSign, Wallet } from 'lucide-react';
import InsuranceForm from '@/components/insurance/InsuranceForm';
import InsuranceTable from '@/components/insurance/InsuranceTable';
import TotalCard from '@/components/dashboard/TotalCard';

export default function Assurances() {
  const [showForm, setShowForm] = useState(false);
  const [editingDeal, setEditingDeal] = useState(null);
  const queryClient = useQueryClient();

  const { data: deals = [], isLoading } = useQuery({
    queryKey: ['insurance'],
    queryFn: () => base44.entities.InsuranceDeal.list('-created_date'),
  });

  // Real-time sync
  useEffect(() => {
    const unsub = base44.entities.InsuranceDeal.subscribe(() => {
      queryClient.invalidateQueries({ queryKey: ['insurance'] });
    });
    return unsub;
  }, [queryClient]);

  const totalCPA = deals.reduce((sum, d) => sum + (d.cpa_amount || 0), 0);
  const totalCommission = deals.reduce((sum, d) => sum + (d.commission_amount || 0), 0);
  const sharePerAdvisor = totalCommission / 3;
  const paidCommission = deals.filter(d => d.status === 'paye').reduce((sum, d) => sum + (d.commission_amount || 0), 0);
  const paidSharePerAdvisor = paidCommission / 3;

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
            <Shield className="w-8 h-8 text-primary" />
            Assurances
          </h1>
          <p className="text-muted-foreground mt-1">Suivi de vos dossiers d'assurance</p>
        </div>
        <Button onClick={() => { setEditingDeal(null); setShowForm(true); }} className="gap-2">
          <Plus className="w-4 h-4" />
          Nouveau dossier
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <TotalCard title="Total CPA" value={formatCurrency(totalCPA)} icon={Wallet} color="gold" />
        <TotalCard title="Commission totale (×2,7)" value={formatCurrency(totalCommission)} icon={DollarSign} color="green" />
        <TotalCard title="Part par conseiller (÷3)" value={formatCurrency(sharePerAdvisor)} icon={DollarSign} color="blue" />
        <TotalCard title="Part payée / conseiller" value={formatCurrency(paidSharePerAdvisor)} icon={DollarSign} color="gold" />
      </div>

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
          </div>
        ) : (
          <InsuranceTable deals={deals} onEdit={handleEdit} />
        )}
      </Card>

      {showForm && (
        <InsuranceForm open={showForm} onClose={handleClose} editingDeal={editingDeal} />
      )}
    </div>
  );
}