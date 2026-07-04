import React, { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';

const ADVISORS = ['Thomas Simard', 'Mickael Léveillé', 'Zachary Beauchemin'];

const MONTHS = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
];

const YEARS = Array.from({ length: 2050 - 2026 + 1 }, (_, i) => String(2026 + i));

function parseMonthYear(value) {
  if (!value) return { month: '', year: '' };
  const parts = value.split(' ');
  if (parts.length === 2) return { month: parts[0], year: parts[1] };
  return { month: '', year: '' };
}

function MonthYearSelect({ label, value, onChange }) {
  const { month, year } = parseMonthYear(value);

  const handleMonthChange = (m) => {
    const y = year || '2026';
    onChange(`${m} ${y}`);
  };

  const handleYearChange = (y) => {
    const m = month || 'Janvier';
    onChange(`${m} ${y}`);
  };

  return (
    <div>
      <Label>{label}</Label>
      <div className="grid grid-cols-2 gap-2">
        <Select value={month} onValueChange={handleMonthChange}>
          <SelectTrigger><SelectValue placeholder="Mois" /></SelectTrigger>
          <SelectContent className="max-h-60">
            {MONTHS.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={year} onValueChange={handleYearChange}>
          <SelectTrigger><SelectValue placeholder="Année" /></SelectTrigger>
          <SelectContent className="max-h-60">
            {YEARS.map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

export default function InvestmentForm({ open, onClose, editingDeal }) {
  const [form, setForm] = useState(editingDeal || {
    advisor_name: '',
    client_name: '',
    investment_type: 'fonds_distincts',
    initial_amount: '',
    recurring_amount: '',
    recurring_frequency: 'mensuel',
    fund_product: '',
    fund_commission: '',
    closed_month: '',
    paid_month: '',
    notes: '',
  });

  const isFondsDistincts = form.investment_type === 'fonds_distincts';
  const formatCurrency = (val) => new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(val || 0);

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (data) => {
      const payload = {
        ...data,
        initial_amount: parseFloat(data.initial_amount) || 0,
        recurring_amount: parseFloat(data.recurring_amount) || 0,
        fund_commission: parseFloat(data.fund_commission) || 0,
      };
      if (editingDeal) {
        return base44.entities.InvestmentDeal.update(editingDeal.id, payload);
      }
      return base44.entities.InvestmentDeal.create(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['investments'] });
      onClose();
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    mutation.mutate(form);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl">
            {editingDeal ? 'Modifier le placement' : 'Nouveau placement'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Conseiller</Label>
            <Select value={form.advisor_name} onValueChange={(v) => setForm({...form, advisor_name: v})}>
              <SelectTrigger><SelectValue placeholder="Choisir un conseiller" /></SelectTrigger>
              <SelectContent>
                {ADVISORS.map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Nom du client</Label>
            <Input value={form.client_name} onChange={(e) => setForm({...form, client_name: e.target.value})} placeholder="Ex: Marie Tremblay" />
          </div>
          <div>
            <Label>Type de placement</Label>
            <Select
              value={form.investment_type}
              onValueChange={(v) => setForm({
                ...form,
                investment_type: v,
                fund_product: v === 'fonds_communs' ? '' : form.fund_product,
                fund_commission: v === 'fonds_communs' ? '' : form.fund_commission,
              })}
            >
              <SelectTrigger><SelectValue placeholder="Choisir le type" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="fonds_distincts">Fonds distincts</SelectItem>
                <SelectItem value="fonds_communs">Fonds communs</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Montant initial ($)</Label>
            <Input type="number" step="0.01" value={form.initial_amount} onChange={(e) => setForm({...form, initial_amount: e.target.value})} placeholder="0.00" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Cotisation récurrente ($)</Label>
              <Input type="number" step="0.01" value={form.recurring_amount} onChange={(e) => setForm({...form, recurring_amount: e.target.value})} placeholder="0.00" />
            </div>
            <div>
              <Label>Fréquence</Label>
              <Select value={form.recurring_frequency} onValueChange={(v) => setForm({...form, recurring_frequency: v})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="hebdomadaire">Hebdomadaire</SelectItem>
                  <SelectItem value="aux_deux_semaines">Aux 2 semaines</SelectItem>
                  <SelectItem value="mensuel">Mensuel</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          {isFondsDistincts && (
            <>
            <div className="grid grid-cols-2 gap-3 p-4 rounded-lg bg-[#C5A059]/5 border border-[#C5A059]/15">
              <div>
                <Label>Produit fonds distincts</Label>
                <Select value={form.fund_product} onValueChange={(v) => setForm({...form, fund_product: v})}>
                  <SelectTrigger><SelectValue placeholder="Choisir" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="FAI">FAI</SelectItem>
                    <SelectItem value="CB2">CB2</SelectItem>
                    <SelectItem value="CB3">CB3</SelectItem>
                    <SelectItem value="CB5">CB5</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Commission totale ($)</Label>
                <Input type="number" step="0.01" value={form.fund_commission} onChange={(e) => setForm({...form, fund_commission: e.target.value})} placeholder="0.00" />
              </div>
            </div>
            {form.fund_commission ? (
              <div className="bg-primary/5 border border-primary/20 rounded-lg p-3">
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Part par conseiller (÷3)</span>
                  <span className="font-semibold text-primary">{formatCurrency((parseFloat(form.fund_commission) || 0) / 3)}</span>
                </div>
              </div>
            ) : null}
            </>
          )}

          <div className="grid grid-cols-2 gap-3">
            <MonthYearSelect label="Mois de clôture" value={form.closed_month} onChange={(v) => setForm({...form, closed_month: v})} />
            <MonthYearSelect label="Mois payé" value={form.paid_month} onChange={(v) => setForm({...form, paid_month: v})} />
          </div>
          <div>
            <Label>Notes</Label>
            <Input value={form.notes} onChange={(e) => setForm({...form, notes: e.target.value})} placeholder="Notes optionnelles..." />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>Annuler</Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Enregistrement...' : editingDeal ? 'Modifier' : 'Ajouter'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}