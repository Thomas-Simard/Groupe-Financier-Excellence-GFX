import React, { useMemo, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Shield, TrendingUp, ChevronDown, ChevronRight } from 'lucide-react';

const MONTHS_ORDER = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
];

const ADVISORS = ['Thomas Simard', 'Mickael Léveillé', 'Zachary Beauchemin'];

export default function MonthlyDetailedStats({ insurance, investments }) {
  const [expandedMonth, setExpandedMonth] = useState(null);
  const [viewMode, setViewMode] = useState('closed');

  const formatCurrency = (val) =>
    new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(val);

  const monthlyData = useMemo(() => {
    const data = {};

    insurance.forEach((deal) => {
      const monthKey = viewMode === 'closed' ? deal.closed_month : deal.paid_month;
      if (!monthKey) return;

      if (!data[monthKey]) {
        data[monthKey] = {
          insurance_cpa: 0, insurance_commission: 0, insurance_count: 0,
          insurance_paid_count: 0, insurance_paid_cpa: 0, insurance_paid_commission: 0,
          investment_amount: 0, investment_count: 0, investment_commission: 0,
          advisors: {}
        };
      }

      data[monthKey].insurance_cpa += deal.cpa_amount || 0;
      data[monthKey].insurance_commission += deal.commission_amount || 0;
      data[monthKey].insurance_count += 1;

      if (deal.status === 'paye') {
        data[monthKey].insurance_paid_count += 1;
        data[monthKey].insurance_paid_cpa += deal.cpa_amount || 0;
        data[monthKey].insurance_paid_commission += deal.commission_amount || 0;
      }

      if (deal.advisor_name) {
        if (!data[monthKey].advisors[deal.advisor_name]) {
          data[monthKey].advisors[deal.advisor_name] = { insurance: 0, insurance_count: 0, placements: 0, placements_count: 0, commission: 0, insurance_commission: 0 };
        }
        data[monthKey].advisors[deal.advisor_name].insurance += deal.cpa_amount || 0;
        data[monthKey].advisors[deal.advisor_name].insurance_count += 1;
        data[monthKey].advisors[deal.advisor_name].insurance_commission += deal.commission_amount || 0;
      }
    });

    investments.forEach((deal) => {
      const monthKey = viewMode === 'closed' ? deal.closed_month : deal.paid_month;
      if (!monthKey) return;

      if (!data[monthKey]) {
        data[monthKey] = {
          insurance_cpa: 0, insurance_commission: 0, insurance_count: 0,
          insurance_paid_count: 0, insurance_paid_cpa: 0, insurance_paid_commission: 0,
          investment_amount: 0, investment_count: 0, investment_commission: 0,
          advisors: {}
        };
      }

      data[monthKey].investment_amount += deal.initial_amount || 0;
      data[monthKey].investment_count += 1;
      data[monthKey].investment_commission += deal.fund_commission || 0;

      if (deal.advisor_name) {
        if (!data[monthKey].advisors[deal.advisor_name]) {
          data[monthKey].advisors[deal.advisor_name] = { insurance: 0, insurance_count: 0, placements: 0, placements_count: 0, commission: 0, insurance_commission: 0 };
        }
        data[monthKey].advisors[deal.advisor_name].placements += deal.initial_amount || 0;
        data[monthKey].advisors[deal.advisor_name].placements_count += 1;
        data[monthKey].advisors[deal.advisor_name].commission += deal.fund_commission || 0;
      }
    });

    const sorted = Object.entries(data).sort((a, b) => {
      const [aMonth, aYear] = a[0].split(' ');
      const [bMonth, bYear] = b[0].split(' ');
      const yearDiff = parseInt(bYear) - parseInt(aYear);
      if (yearDiff !== 0) return yearDiff;
      return MONTHS_ORDER.indexOf(bMonth) - MONTHS_ORDER.indexOf(aMonth);
    });

    return sorted;
  }, [insurance, investments, viewMode]);

  if (monthlyData.length === 0) {
    return (
      <Card className="p-6 bg-[#0A1628] border-[#1A2A45]">
        <p className="text-center text-[#8A9BB5] py-8 text-sm">
          Ajoutez des dossiers avec un mois de clôture ou un mois payé pour voir les statistiques.
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-6 bg-[#0A1628] border-[#1A2A45]">
      {/* View mode toggle */}
      <div className="flex items-center gap-2 mb-5">
        <Button
          variant={viewMode === 'closed' ? 'default' : 'outline'}
          size="sm"
          onClick={() => { setViewMode('closed'); setExpandedMonth(null); }}
          className={viewMode === 'closed' ? 'bg-[#C5A059] hover:bg-[#C5A059]/80' : ''}
        >
          Dossiers clos
        </Button>
        <Button
          variant={viewMode === 'paid' ? 'default' : 'outline'}
          size="sm"
          onClick={() => { setViewMode('paid'); setExpandedMonth(null); }}
          className={viewMode === 'paid' ? 'bg-[#C5A059] hover:bg-[#C5A059]/80' : ''}
        >
          Dossiers payés
        </Button>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-[#0D1F38] border-[#1A2A45]">
              <TableHead className="text-[#8A9BB5] w-10"></TableHead>
              <TableHead className="text-[#8A9BB5]">Mois</TableHead>
              <TableHead className="text-right text-[#8A9BB5]">CPA ass.</TableHead>
              <TableHead className="text-right text-[#8A9BB5]">Comm. ass.</TableHead>
              <TableHead className="text-right text-[#8A9BB5]">Ass. payé</TableHead>
              <TableHead className="text-right text-[#8A9BB5]">Placements</TableHead>
              <TableHead className="text-right text-[#8A9BB5]">Comm. plac.</TableHead>
              <TableHead className="text-right text-[#8A9BB5]">Moy. comm./client</TableHead>
              <TableHead className="text-right text-[#8A9BB5]">Moy. plac./client</TableHead>
              <TableHead className="text-right text-[#8A9BB5]">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {monthlyData.map(([month, stats]) => {
              const total = stats.insurance_commission + stats.investment_commission;
              const totalClients = stats.insurance_count + stats.investment_count;
              const totalAllCommissions = stats.insurance_commission + stats.investment_commission;
              const avgCommissionPerClient = totalClients > 0 ? totalAllCommissions / totalClients : 0;
              const avgPlacementPerClient = stats.investment_count > 0 ? stats.investment_amount / stats.investment_count : 0;
              const isExpanded = expandedMonth === month;

              return (
                <React.Fragment key={month}>
                  <TableRow
                    className="border-[#1A2A45] hover:bg-[#122544] cursor-pointer"
                    onClick={() => setExpandedMonth(isExpanded ? null : month)}
                  >
                    <TableCell className="text-[#8A9BB5]">
                      {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </TableCell>
                    <TableCell className="font-medium text-white">{month}</TableCell>
                    <TableCell className="text-right text-white">{formatCurrency(stats.insurance_cpa)}</TableCell>
                    <TableCell className="text-right text-white">{formatCurrency(stats.insurance_commission)}</TableCell>
                    <TableCell className="text-right">
                      {stats.insurance_paid_count > 0 ? (
                        <span className="text-emerald-400">{formatCurrency(stats.insurance_paid_cpa + stats.insurance_paid_commission)}</span>
                      ) : (
                        <span className="text-[#8A9BB5]">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right text-white">{formatCurrency(stats.investment_amount)}</TableCell>
                    <TableCell className="text-right text-emerald-400">{stats.investment_commission > 0 ? formatCurrency(stats.investment_commission) : '-'}</TableCell>
                    <TableCell className="text-right text-[#8A9BB5]">{avgCommissionPerClient > 0 ? formatCurrency(avgCommissionPerClient) : '-'}</TableCell>
                    <TableCell className="text-right text-[#8A9BB5]">{avgPlacementPerClient > 0 ? formatCurrency(avgPlacementPerClient) : '-'}</TableCell>
                    <TableCell className="text-right font-bold text-[#C5A059]">{formatCurrency(total)}</TableCell>
                  </TableRow>

                  {/* Expanded advisor breakdown */}
                  {isExpanded && (
                    <TableRow className="border-0">
                      <TableCell colSpan={10} className="p-0">
                        <div className="bg-[#0D1F38] border-t border-[#1A2A45] px-6 py-4">
                          <p className="text-xs text-[#8A9BB5] uppercase tracking-wider mb-3 font-medium">
                            Détail par conseiller
                          </p>
                          <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                              <thead>
                                <tr className="border-b border-[#1A2A45]">
                                  <th className="text-left py-1.5 text-[#8A9BB5] font-medium text-xs">Conseiller</th>
                                  <th className="text-right py-1.5 text-[#8A9BB5] font-medium text-xs">CPA assurance</th>
                                  <th className="text-right py-1.5 text-[#8A9BB5] font-medium text-xs">Comm. assurance</th>
                                  <th className="text-right py-1.5 text-[#8A9BB5] font-medium text-xs">Placements</th>
                                  <th className="text-right py-1.5 text-[#8A9BB5] font-medium text-xs">Comm. placements</th>
                                  <th className="text-right py-1.5 text-[#8A9BB5] font-medium text-xs">Moy. comm./cl.</th>
                                  <th className="text-right py-1.5 text-[#8A9BB5] font-medium text-xs">Moy. plac./cl.</th>
                                  <th className="text-right py-1.5 text-[#8A9BB5] font-medium text-xs">Total</th>
                                </tr>
                              </thead>
                              <tbody>
                                {ADVISORS.map((name) => {
                                  const adv = stats.advisors[name] || { insurance: 0, insurance_count: 0, placements: 0, placements_count: 0, commission: 0, insurance_commission: 0 };
                                  const advTotal = adv.insurance_commission + adv.commission;
                                  const advTotalClients = adv.insurance_count + adv.placements_count;
                                  const advAvgCommission = advTotalClients > 0 ? (adv.insurance_commission + adv.commission) / advTotalClients : 0;
                                  const advAvgPlacement = adv.placements_count > 0 ? adv.placements / adv.placements_count : 0;
                                  const hasActivity = advTotal > 0;

                                  return (
                                    <tr key={name} className="border-b border-[#1A2A45]/30 last:border-0">
                                      <td className="py-2">
                                        <div className="flex items-center gap-2">
                                          <div className={`w-1.5 h-1.5 rounded-full ${hasActivity ? 'bg-[#C5A059]' : 'bg-[#3A4A6A]'}`} />
                                          <span className={`${hasActivity ? 'text-white font-medium' : 'text-[#5A6A85]'}`}>
                                            {name}
                                          </span>
                                        </div>
                                      </td>
                                      <td className="text-right py-2 text-white">{formatCurrency(adv.insurance)}</td>
                                      <td className="text-right py-2 text-white">{formatCurrency(adv.insurance_commission)}</td>
                                      <td className="text-right py-2 text-white">{formatCurrency(adv.placements)}</td>
                                      <td className="text-right py-2 text-emerald-400">{adv.commission > 0 ? formatCurrency(adv.commission) : '-'}</td>
                                      <td className="text-right py-2 text-[#8A9BB5]">{advAvgCommission > 0 ? formatCurrency(advAvgCommission) : '-'}</td>
                                      <td className="text-right py-2 text-[#8A9BB5]">{advAvgPlacement > 0 ? formatCurrency(advAvgPlacement) : '-'}</td>
                                      <td className="text-right py-2 font-semibold text-[#C5A059]">{formatCurrency(advTotal)}</td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}