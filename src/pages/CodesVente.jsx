import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Plus, Pencil, Trash2, User, CheckCircle, AlertTriangle, Clock, XCircle, IdCard } from 'lucide-react';

const ADVISORS = [
  { key: 'Thomas Simard', label: 'Thomas Simard', color: 'text-blue-400', bg: 'bg-blue-500/10' },
  { key: 'Mickael Léveillé', label: 'Mickael Léveillé', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  { key: 'Zachary Beauchemin', label: 'Zachary Beauchemin', color: 'text-purple-400', bg: 'bg-purple-500/10' },
];

const STATUS_CONFIG = {
  'Actif': { label: 'Actif', color: 'text-emerald-400', bg: 'bg-emerald-500/10', icon: CheckCircle },
  'Refusé': { label: 'Refusé', color: 'text-red-400', bg: 'bg-red-500/10', icon: AlertTriangle },
  'En attente': { label: 'En attente', color: 'text-amber-400', bg: 'bg-amber-500/10', icon: Clock },
  'Annulé': { label: 'Annulé', color: 'text-slate-400', bg: 'bg-slate-500/10', icon: XCircle },
};

const emptyForm = () => ({
  advisor_name: 'Thomas Simard',
  contract_id: '',
  sales_code: '',
  company_name: '',
  status: 'Actif',
  notes: '',
});

export default function CodesVente() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const [activeTab, setActiveTab] = useState('Thomas Simard');
  const queryClient = useQueryClient();

  const { data: salesCodes = [] } = useQuery({
    queryKey: ['salesCodes'],
    queryFn: () => base44.entities.SalesCode.list(),
  });

  useEffect(() => {
    const unsub = base44.entities.SalesCode.subscribe(() => queryClient.invalidateQueries({ queryKey: ['salesCodes'] }));
    return () => unsub();
  }, []);

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.SalesCode.create(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['salesCodes'] }); setDialogOpen(false); resetForm(); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.SalesCode.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['salesCodes'] }); setDialogOpen(false); resetForm(); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.SalesCode.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['salesCodes'] }); setDeleteTarget(null); },
  });

  const resetForm = () => { setForm(emptyForm()); setEditItem(null); };

  const handleOpenCreate = (advisor) => {
    resetForm();
    setForm(prev => ({ ...prev, advisor_name: advisor }));
    setDialogOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditItem(item);
    setForm({
      advisor_name: item.advisor_name || 'Thomas Simard',
      contract_id: item.contract_id || '',
      sales_code: item.sales_code || '',
      company_name: item.company_name || '',
      status: item.status || 'Actif',
      notes: item.notes || '',
    });
    setDialogOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = {
      advisor_name: form.advisor_name,
      contract_id: form.contract_id,
      sales_code: form.sales_code,
      company_name: form.company_name,
      status: form.status,
      notes: form.notes,
    };

    if (editItem) {
      updateMutation.mutate({ id: editItem.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const setField = (field, value) => setForm({ ...form, [field]: value });

  const getCodesForAdvisor = (name) => salesCodes.filter(c => c.advisor_name === name);

  const getAdvisorStats = (name) => {
    const codes = getCodesForAdvisor(name);
    const actifs = codes.filter(c => c.status === 'Actif').length;
    return { total: codes.length, actifs };
  };

  const renderCodeList = (advisorCodes) => {
    if (advisorCodes.length === 0) {
      return (
        <div className="text-center py-10 text-[#8A9BB5]">
          <IdCard className="w-10 h-10 mx-auto mb-2 opacity-30" />
          Aucun code de vente pour ce conseiller.
        </div>
      );
    }

    const sorted = [...advisorCodes].sort((a, b) => {
      const order = { 'En attente': 0, 'Actif': 1, 'Refusé': 2 };
      return (order[a.status] || 1) - (order[b.status] || 1);
    });

    return (
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-[#0D1F38] border-[#1A2A45]">
              <TableHead className="text-[#8A9BB5]">ID contrat</TableHead>
              <TableHead className="text-[#8A9BB5]">Code de vente</TableHead>
              <TableHead className="text-[#8A9BB5]">Compagnie</TableHead>
              <TableHead className="text-[#8A9BB5]">Statut</TableHead>
              <TableHead className="text-right text-[#8A9BB5]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((code) => {
              const statusCfg = STATUS_CONFIG[code.status] || STATUS_CONFIG['Actif'];
              const StatusIcon = statusCfg.icon;

              return (
                <TableRow key={code.id} className="border-[#1A2A45] hover:bg-[#122544]">
                  <TableCell className="font-medium text-blue-400">{code.contract_id || '—'}</TableCell>
                  <TableCell className="text-white">{code.sales_code || '—'}</TableCell>
                  <TableCell className="text-white text-sm">{code.company_name}</TableCell>
                  <TableCell>
                    <Badge className={`${statusCfg.bg} ${statusCfg.color} border-transparent flex items-center gap-1 w-fit`}>
                      <StatusIcon className="w-3 h-3" /> {statusCfg.label}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => handleOpenEdit(code)} className="h-8 w-8 text-[#8A9BB5] hover:text-white">
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(code)} className="h-8 w-8 text-red-400/50 hover:text-red-400">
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
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-bold text-foreground">Codes de vente</h1>
        <p className="text-muted-foreground mt-1">Gestion des codes de vente par compagnie d'assurance</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="bg-[#0D1F38] border border-[#1A2A45] w-full justify-start gap-0 p-1">
          {ADVISORS.map(adv => (
            <TabsTrigger
              key={adv.key}
              value={adv.key}
              className={`flex items-center gap-2 data-[state=active]:${adv.bg} data-[state=active]:${adv.color} text-[#8A9BB5] flex-1`}
            >
              <User className="w-4 h-4" /> {adv.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {ADVISORS.map(adv => {
          const stats = getAdvisorStats(adv.key);
          return (
            <TabsContent key={adv.key} value={adv.key} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                <Card className="p-4 bg-[#0A1628] border-[#1A2A45]">
                  <p className="text-xs text-[#8A9BB5] mb-1">Total codes</p>
                  <p className="text-2xl font-bold text-white">{stats.total}</p>
                </Card>
                <Card className="p-4 bg-[#0A1628] border-[#1A2A45]">
                  <p className="text-xs text-[#8A9BB5] mb-1">Codes actifs</p>
                  <p className="text-2xl font-bold text-emerald-400">{stats.actifs}</p>
                </Card>
              </div>

              <div className="flex items-center justify-between">
                <p className={`text-sm ${adv.color}`}>
                  {getCodesForAdvisor(adv.key).length} code(s)
                </p>
                <Button onClick={() => handleOpenCreate(adv.key)} size="sm" className="bg-[#C5A059] hover:bg-[#C5A059]/80 text-[#0A1628] font-semibold">
                  <Plus className="w-4 h-4 mr-1" /> Ajouter un code
                </Button>
              </div>
              <Card className="bg-[#0A1628] border-[#1A2A45] overflow-hidden">
                {renderCodeList(getCodesForAdvisor(adv.key))}
              </Card>
            </TabsContent>
          );
        })}
      </Tabs>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-[#0A1628] border-[#1A2A45] text-white max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white text-lg">
              {editItem ? 'Modifier le code' : 'Nouveau code de vente'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            <div>
              <Label className="text-[#8A9BB5] text-xs">Conseiller</Label>
              <Select value={form.advisor_name} onValueChange={v => setField('advisor_name', v)}>
                <SelectTrigger className="bg-[#0D1F38] border-[#1A2A45] text-white mt-1 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#0D1F38] border-[#1A2A45]">
                  {ADVISORS.map(a => <SelectItem key={a.key} value={a.key}>{a.label.split(' ')[0]}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-[#8A9BB5] text-xs">ID contrat</Label>
                <Input value={form.contract_id} onChange={e => setField('contract_id', e.target.value)}
                  className="bg-[#0D1F38] border-[#1A2A45] text-white mt-1" placeholder="Ex: 2375815" />
              </div>
              <div>
                <Label className="text-[#8A9BB5] text-xs">Code de vente</Label>
                <Input value={form.sales_code} onChange={e => setField('sales_code', e.target.value)}
                  className="bg-[#0D1F38] border-[#1A2A45] text-white mt-1" placeholder="Ex: C000013799" />
              </div>
            </div>

            <div>
              <Label className="text-[#8A9BB5] text-xs">Compagnie</Label>
              <Input value={form.company_name} onChange={e => setField('company_name', e.target.value)}
                className="bg-[#0D1F38] border-[#1A2A45] text-white mt-1" placeholder="Nom de la compagnie" required />
            </div>

            <div>
              <Label className="text-[#8A9BB5] text-xs">Statut</Label>
              <Select value={form.status} onValueChange={v => setField('status', v)}>
                <SelectTrigger className="bg-[#0D1F38] border-[#1A2A45] text-white mt-1 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#0D1F38] border-[#1A2A45]">
                  <SelectItem value="Actif">Actif</SelectItem>
                  <SelectItem value="Refusé">Refusé</SelectItem>
                  <SelectItem value="En attente">En attente</SelectItem>
                  <SelectItem value="Annulé">Annulé</SelectItem>
                </SelectContent>
              </Select>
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

      <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <AlertDialogContent className="bg-[#0A1628] border-[#1A2A45] text-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Supprimer ce code ?</AlertDialogTitle>
            <AlertDialogDescription className="text-[#8A9BB5]">
              Le code de {deleteTarget?.company_name} sera supprimé définitivement.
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