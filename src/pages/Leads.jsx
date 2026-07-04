import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, TrendingUp, Target, Percent, UserCheck, Trash2, Pencil } from 'lucide-react';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const MONTHS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 5 }, (_, i) => CURRENT_YEAR - 2 + i);

const ADVISORS = [
  { key: 'thomas', label: 'Thomas Simard' },
  { key: 'mickael', label: 'Mickael Léveillé' },
  { key: 'zachary', label: 'Zachary Beauchemin' },
];

const emptyForm = () => ({
  month: `${MONTHS[new Date().getMonth()]} ${CURRENT_YEAR}`,
  leads_recus_total: '',
  leads_recus_thomas: '',
  leads_recus_mickael: '',
  leads_recus_zachary: '',
  leads_closes_total: '',
  leads_closes_thomas: '',
  leads_closes_mickael: '',
  leads_closes_zachary: '',
});

export default function Leads() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const queryClient = useQueryClient();

  const { data: leads = [] } = useQuery({
    queryKey: ['leads'],
    queryFn: () => base44.entities.Lead.list(),
  });

  useEffect(() => {
    const unsub = base44.entities.Lead.subscribe(() => queryClient.invalidateQueries({ queryKey: ['leads'] }));
    return () => unsub();
  }, []);

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Lead.create(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['leads'] }); setDialogOpen(false); resetForm(); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Lead.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['leads'] }); setDialogOpen(false); resetForm(); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Lead.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['leads'] }); setDeleteTarget(null); },
  });

  const resetForm = () => { setForm(emptyForm()); setEditItem(null); };

  const handleOpenCreate = () => { resetForm(); setDialogOpen(true); };

  const handleOpenEdit = (item) => {
    setEditItem(item);
    setForm({
      month: item.month || '',
      leads_recus_total: item.leads_recus_total?.toString() || '',
      leads_recus_thomas: item.leads_recus_thomas?.toString() || '',
      leads_recus_mickael: item.leads_recus_mickael?.toString() || '',
      leads_recus_zachary: item.leads_recus_zachary?.toString() || '',
      leads_closes_total: item.leads_closes_total?.toString() || '',
      leads_closes_thomas: item.leads_closes_thomas?.toString() || '',
      leads_closes_mickael: item.leads_closes_mickael?.toString() || '',
      leads_closes_zachary: item.leads_closes_zachary?.toString() || '',
    });
    setDialogOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = {
      month: form.month,
      leads_recus_total: parseFloat(form.leads_recus_total) || 0,
      leads_recus_thomas: parseFloat(form.leads_recus_thomas) || 0,
      leads_recus_mickael: parseFloat(form.leads_recus_mickael) || 0,
      leads_recus_zachary: parseFloat(form.leads_recus_zachary) || 0,
      leads_closes_total: parseFloat(form.leads_closes_total) || 0,
      leads_closes_thomas: parseFloat(form.leads_closes_thomas) || 0,
      leads_closes_mickael: parseFloat(form.leads_closes_mickael) || 0,
      leads_closes_zachary: parseFloat(form.leads_closes_zachary) || 0,
    };
    if (editItem) {
      updateMutation.mutate({ id: editItem.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const setField = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const totalLeadsRecus = leads.reduce((s, l) => s + (l.leads_recus_total || 0), 0);
  const totalLeadsCloses = leads.reduce((s, l) => s + (l.leads_closes_total || 0), 0);
  const tauxGlobal = totalLeadsRecus > 0 ? ((totalLeadsCloses / totalLeadsRecus) * 100).toFixed(1) : '0';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Suivi des Leads</h1>
          <p className="text-muted-foreground mt-1">Suivi mensuel des leads reçus et closés</p>
        </div>
        <Button onClick={handleOpenCreate} className="bg-[#C5A059] hover:bg-[#C5A059]/80 text-[#0A1628] font-semibold">
          <Plus className="w-4 h-4 mr-2" /> Nouveau mois
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5 bg-[#0A1628] border-[#1A2A45]">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
              <Target className="w-5 h-5 text-blue-400" />
            </div>
            <p className="text-sm text-[#8A9BB5]">Leads reçus (total)</p>
          </div>
          <p className="text-3xl font-bold text-white">{totalLeadsRecus}</p>
        </Card>
        <Card className="p-5 bg-[#0A1628] border-[#1A2A45]">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
              <UserCheck className="w-5 h-5 text-emerald-400" />
            </div>
            <p className="text-sm text-[#8A9BB5]">Leads closés (total)</p>
          </div>
          <p className="text-3xl font-bold text-white">{totalLeadsCloses}</p>
        </Card>
        <Card className="p-5 bg-[#0A1628] border-[#1A2A45]">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-[#C5A059]/10 flex items-center justify-center border border-[#C5A059]/20">
              <Percent className="w-5 h-5 text-[#C5A059]" />
            </div>
            <p className="text-sm text-[#8A9BB5]">Taux de clôture global</p>
          </div>
          <p className="text-3xl font-bold text-[#C5A059]">{tauxGlobal}%</p>
        </Card>
      </div>

      {/* Table */}
      <Card className="bg-[#0A1628] border-[#1A2A45] overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-[#0D1F38] border-[#1A2A45]">
                <TableHead className="text-[#8A9BB5]">Mois</TableHead>
                <TableHead className="text-center text-[#8A9BB5]">Reçus</TableHead>
                <TableHead className="text-center text-[#8A9BB5]">Closés</TableHead>
                <TableHead className="text-center text-[#8A9BB5]">Taux</TableHead>
                <TableHead className="text-center text-[#8A9BB5]">Reçus (T)</TableHead>
                <TableHead className="text-center text-[#8A9BB5]">Closés (T)</TableHead>
                <TableHead className="text-center text-[#8A9BB5]">Reçus (M)</TableHead>
                <TableHead className="text-center text-[#8A9BB5]">Closés (M)</TableHead>
                <TableHead className="text-center text-[#8A9BB5]">Reçus (Z)</TableHead>
                <TableHead className="text-center text-[#8A9BB5]">Closés (Z)</TableHead>
                <TableHead className="text-right text-[#8A9BB5]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leads.map((lead) => {
                const taux = lead.leads_recus_total > 0 ? ((lead.leads_closes_total / lead.leads_recus_total) * 100).toFixed(1) : '0';
                return (
                  <TableRow key={lead.id} className="border-[#1A2A45] hover:bg-[#122544]">
                    <TableCell className="font-medium text-white">{lead.month}</TableCell>
                    <TableCell className="text-center text-white">{lead.leads_recus_total}</TableCell>
                    <TableCell className="text-center text-emerald-400 font-medium">{lead.leads_closes_total}</TableCell>
                    <TableCell className="text-center">
                      <span className="text-[#C5A059] font-semibold">{taux}%</span>
                    </TableCell>
                    <TableCell className="text-center text-[#8A9BB5]">{lead.leads_recus_thomas || '-'}</TableCell>
                    <TableCell className="text-center text-[#8A9BB5]">{lead.leads_closes_thomas || '-'}</TableCell>
                    <TableCell className="text-center text-[#8A9BB5]">{lead.leads_recus_mickael || '-'}</TableCell>
                    <TableCell className="text-center text-[#8A9BB5]">{lead.leads_closes_mickael || '-'}</TableCell>
                    <TableCell className="text-center text-[#8A9BB5]">{lead.leads_recus_zachary || '-'}</TableCell>
                    <TableCell className="text-center text-[#8A9BB5]">{lead.leads_closes_zachary || '-'}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => handleOpenEdit(lead)} className="h-8 w-8 text-[#8A9BB5] hover:text-white">
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(lead)} className="h-8 w-8 text-red-400/60 hover:text-red-400">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
              {leads.length === 0 && (
                <TableRow>
                  <TableCell colSpan={11} className="text-center text-[#8A9BB5] py-12">
                    <TrendingUp className="w-10 h-10 mx-auto mb-2 opacity-30" />
                    Aucune donnée de leads. Cliquez sur "Nouveau mois" pour commencer.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-[#0A1628] border-[#1A2A45] text-white max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white text-lg">
              {editItem ? 'Modifier les leads' : 'Ajouter un mois de leads'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-5 mt-2">
            {/* Month/Year selector */}
            <div className="flex gap-3">
              <div className="flex-1">
                <Label className="text-[#8A9BB5] text-xs">Mois</Label>
                <Select value={form.month.split(' ')[0] || MONTHS[0]} onValueChange={(v) => setField('month', `${v} ${form.month.split(' ')[1] || CURRENT_YEAR}`)}>
                  <SelectTrigger className="bg-[#0D1F38] border-[#1A2A45] text-white mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0D1F38] border-[#1A2A45]">
                    {MONTHS.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="w-32">
                <Label className="text-[#8A9BB5] text-xs">Année</Label>
                <Select value={form.month.split(' ')[1] || String(CURRENT_YEAR)} onValueChange={(v) => setField('month', `${form.month.split(' ')[0] || MONTHS[0]} ${v}`)}>
                  <SelectTrigger className="bg-[#0D1F38] border-[#1A2A45] text-white mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0D1F38] border-[#1A2A45]">
                    {YEARS.map(y => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Totals */}
            <div className="bg-[#0D1F38] border border-[#1A2A45] rounded-lg p-4 space-y-3">
              <p className="text-xs text-[#C5A059] uppercase tracking-wider font-medium">Totaux</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-[#8A9BB5] text-xs">Leads reçus (total)</Label>
                  <Input type="number" min="0" value={form.leads_recus_total} onChange={e => setField('leads_recus_total', e.target.value)}
                    className="bg-[#0A1628] border-[#1A2A45] text-white mt-1" placeholder="0" required />
                </div>
                <div>
                  <Label className="text-[#8A9BB5] text-xs">Leads closés (total)</Label>
                  <Input type="number" min="0" value={form.leads_closes_total} onChange={e => setField('leads_closes_total', e.target.value)}
                    className="bg-[#0A1628] border-[#1A2A45] text-white mt-1" placeholder="0" required />
                </div>
              </div>
            </div>

            {/* Per Advisor */}
            <div className="bg-[#0D1F38] border border-[#1A2A45] rounded-lg p-4 space-y-3">
              <p className="text-xs text-[#C5A059] uppercase tracking-wider font-medium">Par conseiller</p>
              {ADVISORS.map(adv => (
                <div key={adv.key} className="grid grid-cols-2 gap-3 border-b border-[#1A2A45]/30 last:border-0 pb-3 last:pb-0">
                  <div>
                    <Label className="text-[#8A9BB5] text-xs">Reçus - {adv.label}</Label>
                    <Input type="number" min="0" value={form[`leads_recus_${adv.key}`]} onChange={e => setField(`leads_recus_${adv.key}`, e.target.value)}
                      className="bg-[#0A1628] border-[#1A2A45] text-white mt-1" placeholder="0" />
                  </div>
                  <div>
                    <Label className="text-[#8A9BB5] text-xs">Closés - {adv.label}</Label>
                    <Input type="number" min="0" value={form[`leads_closes_${adv.key}`]} onChange={e => setField(`leads_closes_${adv.key}`, e.target.value)}
                      className="bg-[#0A1628] border-[#1A2A45] text-white mt-1" placeholder="0" />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => { setDialogOpen(false); resetForm(); }}>
                Annuler
              </Button>
              <Button type="submit" className="bg-[#C5A059] hover:bg-[#C5A059]/80 text-[#0A1628] font-semibold">
                {editItem ? 'Modifier' : 'Ajouter'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <AlertDialogContent className="bg-[#0A1628] border-[#1A2A45] text-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Supprimer cette entrée ?</AlertDialogTitle>
            <AlertDialogDescription className="text-[#8A9BB5]">
              Les données de leads pour {deleteTarget?.month} seront supprimées définitivement.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-transparent border-[#1A2A45] text-white">Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteMutation.mutate(deleteTarget?.id)} className="bg-red-600 hover:bg-red-700">
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}