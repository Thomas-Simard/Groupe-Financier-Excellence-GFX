import React, { useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { CalendarCheck, CheckCircle, TrendingUp, Wallet } from 'lucide-react';

const MONTHS_ORDER = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
];

export default function MonthlyStats({ insurance, investments }) {
  const formatCurrency = (val) =>
    new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(val);

  const monthlyData = useMemo(() => {
    const data = {};

    // Process insurance deals
    insurance.forEach((deal) => {
      // Closed month
      if (deal.closed_month) {
        if (!data[deal.closed_month]) {
          data[deal.closed_month] = { closed_count: 0, closed_cpa: 0, closed_commission: 0, closed_placement: 0, paid_count: 0, paid_cpa: 0, paid_commission: 0, paid_placement: 0 };
        }
        data[deal.closed_month].closed_count += 1;
        data[deal.closed_month].closed_cpa += deal.cpa_amount || 0;
        data[deal.closed_month].closed_commission += deal.commission_amount || 0;
      }
      // Paid month
      if (deal.paid_month) {
        if (!data[deal.paid_month]) {
          data[deal.paid_month] = { closed_count: 0, closed_cpa: 0, closed_commission: 0, closed_placement: 0, paid_count: 0, paid_cpa: 0, paid_commission: 0, paid_placement: 0 };
        }
        data[deal.paid_month].paid_count += 1;
        data[deal.paid_month].paid_cpa += deal.cpa_amount || 0;
        data[deal.paid_month].paid_commission += deal.commission_amount || 0;
      }
    });

    // Process investment deals
    investments.forEach((deal) => {
      if (deal.closed_month) {
        if (!data[deal.closed_month]) {
          data[deal.closed_month] = { closed_count: 0, closed_cpa: 0, closed_commission: 0, closed_placement: 0, paid_count: 0, paid_cpa: 0, paid_commission: 0, paid_placement: 0 };
        }
        data[deal.closed_month].closed_count += 1;
        data[deal.closed_month].closed_placement += deal.initial_amount || 0;
      }
      if (deal.paid_month) {
        if (!data[deal.paid_month]) {
          data[deal.paid_month] = { closed_count: 0, closed_cpa: 0, closed_commission: 0, closed_placement: 0, paid_count: 0, paid_cpa: 0, paid_commission: 0, paid_placement: 0 };
        }
        data[deal.paid_month].paid_count += 1;
        data[deal.paid_month].paid_placement += deal.initial_amount || 0;
      }
    });

    // Sort by month (descending)
    const sorted = Object.entries(data).sort((a, b) => {
      const [aMonth, aYear] = a[0].split(' ');
      const [bMonth, bYear] = b[0].split(' ');
      const yearDiff = parseInt(bYear) - parseInt(aYear);
      if (yearDiff !== 0) return yearDiff;
      return MONTHS_ORDER.indexOf(bMonth) - MONTHS_ORDER.indexOf(aMonth);
    });

    return sorted;
  }, [insurance, investments]);

  if (monthlyData.length === 0) {
    return (
      <Card className="p-6 bg-[#0A1628] border-[#1A2A45]">
        <h2 className="text-lg font-heading font-semibold mb-4 flex items-center gap-2 text-white">
          <CalendarCheck className="w-5 h-5 text-[#C5A059]" />
          Statistiques mensuelles
        </h2>
        <p className="text-center text-[#8A9BB5] py-8 text-sm">
          Ajoutez des dossiers avec un mois de clôture ou un mois payé pour voir les statistiques.
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-6 bg-[#0A1628] border-[#1A2A45]">
      <h2 className="text-lg font-heading font-semibold mb-4 flex items-center gap-2 text-white">
        <CalendarCheck className="w-5 h-5 text-[#C5A059]" />
        Statistiques mensuelles
      </h2>

      <Tabs defaultValue="closed">
        <TabsList className="mb-4 bg-[#0D1F38] border border-[#1A2A45]">
          <TabsTrigger value="closed" className="flex items-center gap-2 data-[state=active]:bg-[#C5A059]/10 data-[state=active]:text-[#C5A059] text-[#8A9BB5]">
            <TrendingUp className="w-4 h-4" /> Dossiers clos
          </TabsTrigger>
          <TabsTrigger value="paid" className="flex items-center gap-2 data-[state=active]:bg-[#C5A059]/10 data-[state=active]:text-[#C5A059] text-[#8A9BB5]">
            <CheckCircle className="w-4 h-4" /> Dossiers payés
          </TabsTrigger>
        </TabsList>

        <TabsContent value="closed">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-[#0D1F38] border-[#1A2A45]">
                  <TableHead className="text-[#8A9BB5]">Mois</TableHead>
                  <TableHead className="text-right text-[#8A9BB5]">Nb dossiers</TableHead>
                  <TableHead className="text-right text-[#8A9BB5]">CPA total</TableHead>
                  <TableHead className="text-right text-[#8A9BB5]">Commissions</TableHead>
                  <TableHead className="text-right text-[#8A9BB5]">Placements</TableHead>
                  <TableHead className="text-right text-[#8A9BB5]">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {monthlyData.map(([month, stats]) => {
                  const total = stats.closed_commission;
                  if (stats.closed_count === 0) return null;
                  return (
                    <TableRow key={`closed-${month}`} className="border-[#1A2A45] hover:bg-[#122544]">
                      <TableCell className="font-medium text-white">{month}</TableCell>
                      <TableCell className="text-right">
                        <Badge variant="outline" className="bg-[#C5A059]/10 border-[#C5A059]/20 text-[#C5A059]">{stats.closed_count}</Badge>
                      </TableCell>
                      <TableCell className="text-right text-white">{formatCurrency(stats.closed_cpa)}</TableCell>
                      <TableCell className="text-right text-white">{formatCurrency(stats.closed_commission)}</TableCell>
                      <TableCell className="text-right text-white">{formatCurrency(stats.closed_placement)}</TableCell>
                      <TableCell className="text-right font-bold text-[#C5A059]">{formatCurrency(total)}</TableCell>
                    </TableRow>
                  );
                })}
                {monthlyData.every(([, s]) => s.closed_count === 0) && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-[#8A9BB5] py-6">
                      Aucun dossier avec mois de clôture
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="paid">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-[#0D1F38] border-[#1A2A45]">
                  <TableHead className="text-[#8A9BB5]">Mois</TableHead>
                  <TableHead className="text-right text-[#8A9BB5]">Nb dossiers</TableHead>
                  <TableHead className="text-right text-[#8A9BB5]">CPA payé</TableHead>
                  <TableHead className="text-right text-[#8A9BB5]">Commissions</TableHead>
                  <TableHead className="text-right text-[#8A9BB5]">Placements</TableHead>
                  <TableHead className="text-right text-[#8A9BB5]">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {monthlyData.map(([month, stats]) => {
                  const total = stats.paid_commission;
                  if (stats.paid_count === 0) return null;
                  return (
                    <TableRow key={`paid-${month}`} className="border-[#1A2A45] hover:bg-[#122544]">
                      <TableCell className="font-medium text-white">{month}</TableCell>
                      <TableCell className="text-right">
                        <Badge variant="outline" className="bg-emerald-500/10 border-emerald-500/20 text-emerald-400">{stats.paid_count}</Badge>
                      </TableCell>
                      <TableCell className="text-right text-white">{formatCurrency(stats.paid_cpa)}</TableCell>
                      <TableCell className="text-right text-white">{formatCurrency(stats.paid_commission)}</TableCell>
                      <TableCell className="text-right text-white">{formatCurrency(stats.paid_placement)}</TableCell>
                      <TableCell className="text-right font-bold text-[#C5A059]">{formatCurrency(total)}</TableCell>
                    </TableRow>
                  );
                })}
                {monthlyData.every(([, s]) => s.paid_count === 0) && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-[#8A9BB5] py-6">
                      Aucun dossier avec mois payé
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
    </Card>
  );
}