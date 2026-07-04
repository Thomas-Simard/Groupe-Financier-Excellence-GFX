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

export default function InsuranceForm({ open, onClose, editingDeal }) {
  const [form, setForm] = useState(editingDeal || {
    advisor_name: '',
    client_name: '',
    product: '',
    cpa_amount: '',
    status: 'en_cours',
    closed_month: '',
    paid_month: '',
    notes: '',
  });

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (data) => {
      const cpa = parseFloat(data.cpa_amount) || 0;
      const payload = {
        ...data,
        cpa_amount: cpa,
        commission_amount: Math.round(cpa * 2.7 * 100) / 100,
      };
      if (editingDeal) {
        return base44.entities.InsuranceDeal.update(editingDeal.id, payload);
      }
      return base44.entities.InsuranceDeal.create(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['insurance'] });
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
            {editingDeal ? 'Modifier le dossier' : 'Nouveau dossier d\'assurance'}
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
            <Input value={form.client_name} onChange={(e) => setForm({...form, client_name: e.target.value})} placeholder="Ex: Jean Dupont" />
          </div>
          <div>
            <Label>Produit</Label>
            <Input value={form.product} onChange={(e) => setForm({...form, product: e.target.value})} placeholder="Ex: Vie entière" />
          </div>
          <div>
            <Label>CPA ($)</Label>
            <Input type="number" step="0.01" value={form.cpa_amount} onChange={(e) => setForm({...form, cpa_amount: e.target.value})} placeholder="0.00" />
          </div>
          {form.cpa_amount ? (
            <div className="bg-primary/5 border border-primary/20 rounded-lg p-3 space-y-1 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Commission totale (CPA × 2,7)</span>
                <span className="font-semibold text-white">{new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format((parseFloat(form.cpa_amount) || 0) * 2.7)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Votre part (÷ 3)</span>
                <span className="font-semibold text-primary">{new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format((parseFloat(form.cpa_amount) || 0) * 2.7 / 3)}</span>
              </div>
            </div>
          ) : null}
          <div className="grid grid-cols-2 gap-3">
            <MonthYearSelect label="Mois de clôture" value={form.closed_month} onChange={(v) => setForm({...form, closed_month: v})} />
            <MonthYearSelect label="Mois payé" value={form.paid_month} onChange={(v) => setForm({...form, paid_month: v})} />
          </div>
          <div>
            <Label>Statut</Label>
            <Select value={form.status} onValueChange={(v) => setForm({...form, status: v})}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="en_cours">En cours</SelectItem>
                <SelectItem value="paye">Payé</SelectItem>
                <SelectItem value="refuse">Refusé</SelectItem>
              </SelectContent>
            </Select>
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