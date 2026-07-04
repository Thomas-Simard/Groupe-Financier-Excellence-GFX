import React from 'react';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Target, TrendingUp } from 'lucide-react';

const COMMISSION_GOAL = 27000;
const PLACEMENT_GOAL = 500000;

export default function MonthlyObjectives({ insurance, investments }) {
  const now = new Date();
  const MONTHS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
  const currentMonthKey = `${MONTHS[now.getMonth()]} ${now.getFullYear()}`;

  const monthInsurance = insurance.filter(d => d.closed_month === currentMonthKey);
  const monthInvestments = investments.filter(d => d.closed_month === currentMonthKey);

  const monthCommission =
    monthInsurance.reduce((sum, d) => sum + (d.commission_amount || 0), 0) +
    monthInvestments.reduce((sum, d) => sum + (d.fund_commission || 0), 0);

  const monthPlacement = monthInvestments.reduce((sum, d) => sum + (d.initial_amount || 0), 0);

  const formatCurrency = (val) =>
    new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(val);

  const commissionPct = Math.min((monthCommission / COMMISSION_GOAL) * 100, 100);
  const placementPct = Math.min((monthPlacement / PLACEMENT_GOAL) * 100, 100);

  return (
    <Card className="p-6 bg-[#0A1628] border-[#1A2A45]">
      <div className="flex items-center gap-2 mb-5">
        <Target className="w-5 h-5 text-[#C5A059]" />
        <h2 className="text-lg font-heading font-semibold text-white">Objectifs — {currentMonthKey}</h2>
      </div>

      <div className="space-y-6">
        {/* Commission objective */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">Commission totale</p>
                <p className="text-xs text-[#8A9BB5]">Objectif {formatCurrency(COMMISSION_GOAL)}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold text-white">{formatCurrency(monthCommission)}</p>
              <p className="text-xs text-emerald-400">{commissionPct.toFixed(1)}%</p>
            </div>
          </div>
          <Progress value={commissionPct} className="h-2.5 bg-[#0D1F38]" />
        </div>

        {/* Placement objective */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#2A4A7F]/20 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-[#6B9FFF]" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">Total placements</p>
                <p className="text-xs text-[#8A9BB5]">Objectif {formatCurrency(PLACEMENT_GOAL)}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold text-white">{formatCurrency(monthPlacement)}</p>
              <p className="text-xs text-[#6B9FFF]">{placementPct.toFixed(1)}%</p>
            </div>
          </div>
          <Progress value={placementPct} className="h-2.5 bg-[#0D1F38]" />
        </div>
      </div>
    </Card>
  );
}