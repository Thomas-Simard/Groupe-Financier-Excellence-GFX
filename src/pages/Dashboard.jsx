import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Shield, TrendingUp, DollarSign, Wallet, Users, FileCheck, LayoutDashboard, BarChart3 } from 'lucide-react';
import TotalCard from '@/components/dashboard/TotalCard';
import MonthlyObjectives from '@/components/dashboard/MonthlyObjectives';
import MonthlyStats from '@/components/dashboard/MonthlyStats';
import MonthlyDetailedStats from '@/components/dashboard/MonthlyDetailedStats';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { data: insurance = [] } = useQuery({
    queryKey: ['insurance'],
    queryFn: () => base44.entities.InsuranceDeal.list(),
  });

  const { data: investments = [] } = useQuery({
    queryKey: ['investments'],
    queryFn: () => base44.entities.InvestmentDeal.list(),
  });

  // Real-time subscriptions
  const [, forceUpdate] = useState(0);
  useEffect(() => {
    const unsub1 = base44.entities.InsuranceDeal.subscribe(() => forceUpdate(n => n + 1));
    const unsub2 = base44.entities.InvestmentDeal.subscribe(() => forceUpdate(n => n + 1));
    return () => { unsub1(); unsub2(); };
  }, []);

  const totalCPA = insurance.reduce((sum, d) => sum + (d.cpa_amount || 0), 0);
  const totalCommission = insurance.reduce((sum, d) => sum + (d.commission_amount || 0), 0) + investments.reduce((sum, d) => sum + (d.fund_commission || 0), 0);
  const sharePerAdvisor = totalCommission / 3;
  const totalPlacements = investments.reduce((sum, d) => sum + (d.initial_amount || 0), 0);
  const totalRecurring = investments.reduce((sum, d) => sum + (d.recurring_amount || 0), 0);

  const formatCurrency = (val) =>
    new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(val);

  const paidDeals = insurance.filter(d => d.status === 'paye').length;
  const pendingDeals = insurance.filter(d => d.status === 'en_cours').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-heading font-bold text-foreground">Tableau de bord</h1>
        <p className="text-muted-foreground mt-1">Vue d'ensemble de vos activités GFX</p>
      </div>

      <Tabs defaultValue="overview">
        <TabsList className="bg-[#0D1F38] border border-[#1A2A45] mb-6">
          <TabsTrigger value="overview" className="flex items-center gap-2 data-[state=active]:bg-[#C5A059]/10 data-[state=active]:text-[#C5A059] text-[#8A9BB5]">
            <LayoutDashboard className="w-4 h-4" /> Vue d'ensemble
          </TabsTrigger>
          <TabsTrigger value="monthly" className="flex items-center gap-2 data-[state=active]:bg-[#C5A059]/10 data-[state=active]:text-[#C5A059] text-[#8A9BB5]">
            <BarChart3 className="w-4 h-4" /> Statistiques mensuelles
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-8 mt-0">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <TotalCard title="Total Placements" value={formatCurrency(totalPlacements)} icon={TrendingUp} color="blue" />
            <TotalCard title="Total CPA" value={formatCurrency(totalCPA)} icon={Wallet} color="gold" />
            <TotalCard title="Total Commissions" value={formatCurrency(totalCommission)} icon={DollarSign} color="green" />
            <TotalCard title="Part / conseiller (÷3)" value={formatCurrency(sharePerAdvisor)} icon={Users} color="gold" />
            <TotalCard title="Cotisations récurrentes" value={formatCurrency(totalRecurring)} icon={Users} color="purple" />
          </div>

          {/* Monthly Objectives */}
          <MonthlyObjectives insurance={insurance} investments={investments} />

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Insurance Summary */}
            <Card className="p-6 bg-[#0A1628] border-[#1A2A45]">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#C5A059]/10 flex items-center justify-center border border-[#C5A059]/20">
                    <Shield className="w-5 h-5 text-[#C5A059]" />
                  </div>
                  <h2 className="text-lg font-heading font-semibold text-white">Assurances</h2>
                </div>
                <Link to="/assurances" className="text-sm text-[#C5A059] hover:underline font-medium">Voir tout →</Link>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-3 bg-[#0D1F38] rounded-lg border border-[#1A2A45]/50">
                  <p className="text-2xl font-bold text-white">{insurance.length}</p>
                  <p className="text-xs text-[#8A9BB5]">Total</p>
                </div>
                <div className="text-center p-3 bg-emerald-500/5 rounded-lg border border-emerald-500/15">
                  <p className="text-2xl font-bold text-emerald-400">{paidDeals}</p>
                  <p className="text-xs text-[#8A9BB5]">Payés</p>
                </div>
                <div className="text-center p-3 bg-amber-500/5 rounded-lg border border-amber-500/15">
                  <p className="text-2xl font-bold text-amber-400">{pendingDeals}</p>
                  <p className="text-xs text-[#8A9BB5]">En cours</p>
                </div>
              </div>
            </Card>

            {/* Investment Summary */}
            <Card className="p-6 bg-[#0A1628] border-[#1A2A45]">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#C5A059]/10 flex items-center justify-center border border-[#C5A059]/20">
                    <TrendingUp className="w-5 h-5 text-[#C5A059]" />
                  </div>
                  <h2 className="text-lg font-heading font-semibold text-white">Placements</h2>
                </div>
                <Link to="/placements" className="text-sm text-[#C5A059] hover:underline font-medium">Voir tout →</Link>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-3 bg-[#0D1F38] rounded-lg border border-[#1A2A45]/50">
                  <p className="text-2xl font-bold text-white">{investments.length}</p>
                  <p className="text-xs text-[#8A9BB5]">Total</p>
                </div>
                <div className="text-center p-3 bg-[#C5A059]/5 rounded-lg border border-[#C5A059]/10">
                  <p className="text-2xl font-bold text-[#C5A059]">{formatCurrency(totalPlacements)}</p>
                  <p className="text-xs text-[#8A9BB5]">Investis</p>
                </div>
                <div className="text-center p-3 bg-violet-500/5 rounded-lg border border-violet-500/15">
                  <p className="text-2xl font-bold text-violet-400">{investments.length}</p>
                  <p className="text-xs text-[#8A9BB5]">Clients</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Monthly Stats */}
          <MonthlyStats insurance={insurance} investments={investments} />

          {/* Recent Activity */}
          <Card className="p-6 bg-[#0A1628] border-[#1A2A45]">
            <h2 className="text-lg font-heading font-semibold mb-4 flex items-center gap-2 text-white">
              <FileCheck className="w-5 h-5 text-[#C5A059]" />
              Dernières activités
            </h2>
            <div className="space-y-3">
              {[...insurance, ...investments]
                .sort((a, b) => new Date(b.created_date) - new Date(a.created_date))
                .slice(0, 5)
                .map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-3 rounded-lg bg-[#0D1F38] hover:bg-[#122544] transition-colors border border-[#1A2A45]/30">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${item.product ? 'bg-[#C5A059]' : 'bg-[#3B5998]'}`} />
                      <div>
                        <p className="text-sm font-medium text-white">{item.client_name}</p>
                        <p className="text-xs text-[#8A9BB5]">
                          {item.advisor_name} • {item.product ? 'Assurance' : 'Placement'}
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-medium text-[#C5A059]">
                      {formatCurrency(item.product ? (item.commission_amount || 0) : (item.initial_amount || 0))}
                    </span>
                  </div>
                ))}
              {insurance.length === 0 && investments.length === 0 && (
                <p className="text-center text-[#8A9BB5] py-8 text-sm">Aucune activité pour l'instant</p>
              )}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="monthly" className="mt-0 space-y-8">
          <MonthlyDetailedStats insurance={insurance} investments={investments} />
        </TabsContent>
      </Tabs>
    </div>
  );
}