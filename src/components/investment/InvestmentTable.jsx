import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const frequencyLabels = {
  hebdomadaire: 'Hebdo.',
  aux_deux_semaines: 'Bi-mensuel',
  mensuel: 'Mensuel',
};

export default function InvestmentTable({ deals, onEdit }) {
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.InvestmentDeal.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['investments'] }),
  });

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(val || 0);
  };

  if (!deals || deals.length === 0) {
    return (
      <div className="text-center py-16 text-[#8A9BB5]">
        <p className="text-lg font-heading text-white">Aucun placement</p>
        <p className="text-sm mt-1">Ajoutez votre premier placement pour commencer.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow className="bg-[#0D1F38] border-[#1A2A45]">
            <TableHead className="text-[#8A9BB5]">Date</TableHead>
            <TableHead className="text-[#8A9BB5]">Mois clos</TableHead>
            <TableHead className="text-[#8A9BB5]">Mois payé</TableHead>
            <TableHead className="text-[#8A9BB5]">Conseiller</TableHead>
            <TableHead className="text-[#8A9BB5]">Client</TableHead>
            <TableHead className="text-[#8A9BB5]">Type</TableHead>
            <TableHead className="text-right text-[#8A9BB5]">Commission</TableHead>
            <TableHead className="text-right text-[#8A9BB5]">Part (÷3)</TableHead>
            <TableHead className="text-right text-[#8A9BB5]">Montant initial</TableHead>
            <TableHead className="text-right text-[#8A9BB5]">Cotisation</TableHead>
            <TableHead className="text-[#8A9BB5]">Fréquence</TableHead>
            <TableHead className="text-right text-[#8A9BB5]">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {deals.map((deal) => (
            <TableRow key={deal.id} className="border-[#1A2A45] hover:bg-[#122544] transition-colors">
              <TableCell className="text-sm text-[#8A9BB5]">
                {deal.created_date ? format(new Date(deal.created_date), 'd MMM yyyy', { locale: fr }) : '-'}
              </TableCell>
              <TableCell className="text-sm font-medium">{deal.closed_month || '-'}</TableCell>
              <TableCell className="text-sm font-medium">{deal.paid_month || '-'}</TableCell>
              <TableCell className="font-medium text-white">{deal.advisor_name}</TableCell>
              <TableCell className="text-white">{deal.client_name}</TableCell>
              <TableCell>
                {deal.investment_type === 'fonds_distincts' ? (
                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs text-[#8A9BB5]">Fonds distincts</span>
                    {deal.fund_product && (
                      <Badge variant="outline" className="bg-[#C5A059]/10 text-[#C5A059] border-[#C5A059]/20 text-xs w-fit">
                        {deal.fund_product}
                      </Badge>
                    )}
                  </div>
                ) : deal.investment_type === 'fonds_communs' ? (
                  <span className="text-xs text-[#8A9BB5]">Fonds communs</span>
                ) : (
                  <span className="text-xs text-[#8A9BB5]">-</span>
                )}
              </TableCell>
              <TableCell className="text-right font-medium">
                {deal.investment_type === 'fonds_distincts' && deal.fund_product && deal.fund_product !== 'FAI' && deal.fund_commission > 0 ? (
                  <span className="text-emerald-400">{formatCurrency(deal.fund_commission)}</span>
                ) : (
                  <span className="text-[#8A9BB5]">-</span>
                )}
              </TableCell>
              <TableCell className="text-right font-medium">
                {deal.investment_type === 'fonds_distincts' && deal.fund_product && deal.fund_product !== 'FAI' && deal.fund_commission > 0 ? (
                  <span className="text-primary">{formatCurrency(deal.fund_commission / 3)}</span>
                ) : (
                  <span className="text-[#8A9BB5]">-</span>
                )}
              </TableCell>
              <TableCell className="text-right font-medium text-white">{formatCurrency(deal.initial_amount)}</TableCell>
              <TableCell className="text-right font-medium text-white">{formatCurrency(deal.recurring_amount)}</TableCell>
              <TableCell>
                <Badge variant="outline" className="bg-[#C5A059]/10 text-[#C5A059] border-[#C5A059]/20">
                  {frequencyLabels[deal.recurring_frequency] || deal.recurring_frequency}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onEdit(deal)}>
                    <Pencil className="w-3.5 h-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => deleteMutation.mutate(deal.id)}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}