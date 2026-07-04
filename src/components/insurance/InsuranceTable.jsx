import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const statusConfig = {
  en_cours: { label: 'En cours', className: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
  paye: { label: 'Payé', className: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  refuse: { label: 'Refusé', className: 'bg-red-500/10 text-red-400 border-red-500/20' },
};

export default function InsuranceTable({ deals, onEdit }) {
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.InsuranceDeal.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['insurance'] }),
  });

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(val || 0);
  };

  if (!deals || deals.length === 0) {
    return (
      <div className="text-center py-16 text-[#8A9BB5]">
        <p className="text-lg font-heading text-white">Aucun dossier d'assurance</p>
        <p className="text-sm mt-1">Ajoutez votre premier dossier pour commencer.</p>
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
            <TableHead className="text-[#8A9BB5]">Produit</TableHead>
            <TableHead className="text-right text-[#8A9BB5]">CPA</TableHead>
            <TableHead className="text-right text-[#8A9BB5]">Commission totale</TableHead>
            <TableHead className="text-right text-[#8A9BB5]">Part (⅓)</TableHead>
            <TableHead className="text-[#8A9BB5]">Statut</TableHead>
            <TableHead className="text-right text-[#8A9BB5]">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {deals.map((deal) => {
            const status = statusConfig[deal.status] || statusConfig.en_cours;
            return (
              <TableRow key={deal.id} className="border-[#1A2A45] hover:bg-[#122544] transition-colors">
                <TableCell className="text-sm text-[#8A9BB5]">
                  {deal.created_date ? format(new Date(deal.created_date), 'd MMM yyyy', { locale: fr }) : '-'}
                </TableCell>
                <TableCell className="text-sm font-medium">{deal.closed_month || '-'}</TableCell>
                <TableCell className="text-sm font-medium">{deal.paid_month || '-'}</TableCell>
                <TableCell className="font-medium text-white">{deal.advisor_name}</TableCell>
                <TableCell className="text-white">{deal.client_name}</TableCell>
                <TableCell className="text-white">{deal.product}</TableCell>
                <TableCell className="text-right font-medium text-white">{formatCurrency(deal.cpa_amount)}</TableCell>
                <TableCell className="text-right font-medium text-white">{formatCurrency(deal.commission_amount)}</TableCell>
                <TableCell className="text-right font-medium text-primary">{formatCurrency((deal.commission_amount || 0) / 3)}</TableCell>
                <TableCell>
                  <Badge variant="outline" className={status.className}>{status.label}</Badge>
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
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}