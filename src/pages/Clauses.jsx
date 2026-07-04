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
import { Textarea } from '@/components/ui/textarea';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Plus, Pencil, Trash2, CheckCircle, XCircle, Clock, User, DollarSign, TrendingUp } from 'lucide-react';

const MONTHS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 5 }, (_, i) => CURRENT_YEAR - 2 + i);

const ADVISORS = [
  { key: 'Thomas Simard', label: 'Thomas Simard', color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20', iconBg: 'bg-blue-500/10', iconBorder: 'border-blue-500/20', kpiColor: 'blue' },
  { key: 'Mickael Léveillé', label: 'Mickael Léveillé', color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', iconBg: 'bg-emerald-500/10', iconBorder: 'border-emerald-500/20', kpiColor: 'emerald' },
  { key: 'Zachary Beauchemin', label: 'Zachary Beauchemin', color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/20', iconBg: 'bg-purple-500/10', iconBorder: 'border-purple-500/20', kpiColor: 'purple' },
];

const TYPE_BADGE = { label: 'Personnelle', color: 'text-sky-400', bg: 'bg-sky-500/10', border: 'border-sky-500/20', icon: User };

const STATUS_CONFIG = {
  en_cours: { label: 'En cours', color: 'text-amber-400', bg: 'bg-amber-500/10', icon: Clock },
  close: { label: 'Close', color: 'text-emerald-400', bg: 'bg-emerald-500/10', icon: CheckCircle },
  refuse: { label: 'Refusé', color: 'text-red-400', bg: 'bg-red-500/10', icon: XCircle },
};

const emptyForm = () => ({
  advisor_name: 'Thomas Simard',
  type: 'personnelle',
  category: 'assurance',
  client_name: '',
  status: 'en_cours',
  month: `${MONTHS[new Date().getMonth()]} ${CURRENT_YEAR}`,
  amount: '',
  commission: '',
  commission_amount: '',
  cpa_amount: '',
  product: '',
  investment_type: 'fonds_distincts',
  initial_amount: '',
  recurring_amount: '',
  recurring_frequency: 'mensuel',
  fund_product: 'FAI',
  fund_commission: '',
  notes: '',
});

export default function Closes() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const [activeTab, setActiveTab] = useState('Thomas Simard');
  const queryClient = useQueryClient();

  const { data: clauses = [] } = useQuery({
    queryKey: ['clauses'],
    queryFn: () => base44.entities.Clause.list(),
  });

  useEffect(() => {
    const unsub = base44.entities.Clause.subscribe(() => queryClient.invalidateQueries({ queryKey: ['clauses'] }));
    return () => unsub();
  }, []);

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Clause.create(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['clauses'] }); setDialogOpen(false); resetForm(); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Clause.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['clauses'] }); setDialogOpen(false); resetForm(); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Clause.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['clauses'] }); setDeleteTarget(null); },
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
      category: item.category || 'assurance',
      client_name: item.client_name || '',
      status: item.status || 'en_cours',
      month: item.month || `${MONTHS[new Date().getMonth()]} ${CURRENT_YEAR}`,
      amount: item.amount?.toString() || '',
      commission: item.commission?.toString() || '',
      commission_amount: item.commission_amount?.toString() || '',
      cpa_amount: item.cpa_amount?.toString() || '',
      product: item.product || '',
      investment_type: item.investment_type || 'fonds_distincts',
      initial_amount: item.initial_amount?.toString() || '',
      recurring_amount: item.recurring_amount?.toString() || '',
      recurring_frequency: item.recurring_frequency || 'mensuel',
      fund_product: item.fund_product || 'FAI',
      fund_commission: item.fund_commission?.toString() || '',
      notes: item.notes || '',
    });
    setDialogOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const isAssurance = form.category === 'assurance';
    const data = {
      advisor_name: form.advisor_name,
      type: 'personnelle',
      category: form.category,
      client_name: form.client_name,
      status: form.status,
      month: form.month,
      amount: isAssurance ? (parseFloat(form.cpa_amount) || 0) : (parseFloat(form.initial_amount) || 0),
      commission: isAssurance ? (parseFloat(form.commission_amount) || 0) : (parseFloat(form.fund_commission) || 0),
      commission_split: '100%',
      notes: form.notes,
      product: isAssurance ? (form.product || '') : undefined,
      cpa_amount: isAssurance ? (parseFloat(form.cpa_amount) || 0) : undefined,
      commission_amount: isAssurance ? (parseFloat(form.commission_amount) || 0) : undefined,
      investment_type: !isAssurance ? (form.investment_type || 'fonds_distincts') : undefined,
      initial_amount: !isAssurance ? (parseFloat(form.initial_amount) || 0) : undefined,
      recurring_amount: !isAssurance ? (parseFloat(form.recurring_amount) || 0) : undefined,
      recurring_frequency: !isAssurance ? (form.recurring_frequency || 'mensuel') : undefined,
      fund_product: !isAssurance ? (form.fund_product || 'FAI') : undefined,
      fund_commission: !isAssurance ? (parseFloat(form.fund_commission) || 0) : undefined,
    };

    if (editItem) {
      updateMutation.mutate({ id: editItem.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const setField = (field, value) => setForm({ ...form, [field]: value });

  const formatCurrency = (val) =>
    new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(val || 0);

  const getClausesForAdvisor = (name) => clauses.filter(c => c.advisor_name === name);

  const getAdvisorStats = (name) => {
    const advisorClauses = getClausesForAdvisor(name);
    const closes = advisorClauses.filter(c => c.status === 'close');
    const totalSales = closes.reduce((s, c) => s + (c.amount || 0), 0);
    const totalCommission = closes.reduce((s, c) => s + (c.commission || 0), 0);
    const enCours = advisorClauses.filter(c => c.status === 'en_cours').length;
    return { totalSales, totalCommission, closesCount: closes.length, enCours };
  };

  const renderAdvisorDashboard = (adv) => {
    const stats = getAdvisorStats(adv.key);
    const kpiClass = adv.kpiColor;
    return (
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-4">
        <Card className="p-4 bg-[#0A1628] border-[#1A2A45]">
          <div className="flex items-center gap-2 mb-1">
            <div className={`w-8 h-8 rounded-lg ${adv.iconBg} flex items-center justify-center border ${adv.iconBorder}`}>
              <DollarSign className={`w-4 h-4 ${adv.color}`} />
            </div>
            <p className="text-xs text-[#8A9BB5]">Ventes totales</p>
          </div>
          <p className="text-xl font-bold text-white">{formatCurrency(stats.totalSales)}</p>
        </Card>
        <Card className="p-4 bg-[#0A1628] border-[#1A2A45]">
          <div className="flex items-center gap-2 mb-1">
            <div className={`w-8 h-8 rounded-lg ${adv.iconBg} flex items-center justify-center border ${adv.iconBorder}`}>
              <TrendingUp className={`w-4 h-4 ${adv.color}`} />
            </div>
            <p className="text-xs text-[#8A9BB5]">Commissions</p>
          </div>
          <p className="text-xl font-bold text-[#C5A059]">{formatCurrency(stats.totalCommission)}</p>
        </Card>
        <Card className="p-4 bg-[#0A1628] border-[#1A2A45]">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
              <CheckCircle className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-xs text-[#8A9BB5]">Dossiers clos</p>
          </div>
          <p className="text-xl font-bold text-emerald-400">{stats.closesCount}</p>
        </Card>
        <Card className="p-4 bg-[#0A1628] border-[#1A2A45]">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
              <Clock className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-xs text-[#8A9BB5]">En cours</p>
          </div>
          <p className="text-xl font-bold text-amber-400">{stats.enCours}</p>
        </Card>
      </div>
    );
  };

  const renderClauseList = (advisorClauses) => {
    if (advisorClauses.length === 0) {
      return (
        <div className="text-center py-10 text-[#8A9BB5]">
          <Clock className="w-10 h-10 mx-auto mb-2 opacity-30" />
          Aucune close pour ce conseiller.
        </div>
      );
    }

    const sorted = [...advisorClauses].sort((a, b) => {
      if (a.status === 'en_cours' && b.status !== 'en_cours') return -1;
      if (a.status !== 'en_cours' && b.status === 'en_cours') return 1;
      return 0;
    });

    return (
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-[#0D1F38] border-[#1A2A45]">
              <TableHead className="text-[#8A9BB5]">Client</TableHead>
              <TableHead className="text-[#8A9BB5]">Type</TableHead>
              <TableHead className="text-[#8A9BB5]">Catégorie</TableHead>
              <TableHead className="text-[#8A9BB5]">Statut</TableHead>
              <TableHead className="text-right text-[#8A9BB5]">Montant</TableHead>
              <TableHead className="text-right text-[#8A9BB5]">Commission</TableHead>
              <TableHead className="text-[#8A9BB5]">Mois</TableHead>
              <TableHead className="text-right text-[#8A9BB5]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((clause) => {
             const statusCfg = STATUS_CONFIG[clause.status] || STATUS_CONFIG.en_cours;
             const StatusIcon = statusCfg.icon;
             const displayCommission = clause.commission || 0;

             return (
               <TableRow key={clause.id} className={`border-[#1A2A45] hover:bg-[#122544] ${clause.status === 'refuse' ? 'opacity-50' : ''}`}>
                 <TableCell className="font-medium text-white">{clause.client_name}</TableCell>
                 <TableCell>
                   <Badge className={`${TYPE_BADGE.bg} ${TYPE_BADGE.color} border ${TYPE_BADGE.border} flex items-center gap-1 w-fit`}>
                     <User className="w-3 h-3" /> {TYPE_BADGE.label}
                   </Badge>
                 </TableCell>
                  <TableCell>
                    <span className={`text-xs font-medium ${clause.category === 'assurance' ? 'text-[#C5A059]' : 'text-sky-400'}`}>
                      {clause.category === 'assurance' ? 'Assurance' : 'Placement'}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge className={`${statusCfg.bg} ${statusCfg.color} border-transparent flex items-center gap-1 w-fit`}>
                      <StatusIcon className="w-3 h-3" /> {statusCfg.label}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right text-white font-medium">{formatCurrency(clause.amount)}</TableCell>
                  <TableCell className="text-right">
                    <span className="text-[#C5A059] font-medium">{formatCurrency(displayCommission)}</span>
                  </TableCell>
                  <TableCell className="text-[#8A9BB5] text-sm">{clause.month}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => handleOpenEdit(clause)} className="h-8 w-8 text-[#8A9BB5] hover:text-white">
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(clause)} className="h-8 w-8 text-red-400/50 hover:text-red-400">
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
        <h1 className="text-3xl font-heading font-bold text-foreground">Closes</h1>
        <p className="text-muted-foreground mt-1">Suivi des dossiers personnels par conseiller</p>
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

        {ADVISORS.map(adv => (
          <TabsContent key={adv.key} value={adv.key} className="mt-4 space-y-4">
            {/* Personal Advisor Dashboard */}
            {renderAdvisorDashboard(adv)}

            {/* Clause list header */}
            <div className="flex items-center justify-between">
              <p className={`text-sm ${adv.color}`}>
                {getClausesForAdvisor(adv.key).length} close(s)
              </p>
              <Button onClick={() => handleOpenCreate(adv.key)} size="sm" className="bg-[#C5A059] hover:bg-[#C5A059]/80 text-[#0A1628] font-semibold">
                <Plus className="w-4 h-4 mr-1" /> Ajouter une close
              </Button>
            </div>
            <Card className="bg-[#0A1628] border-[#1A2A45] overflow-hidden">
              {renderClauseList(getClausesForAdvisor(adv.key))}
            </Card>
          </TabsContent>
        ))}
      </Tabs>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-[#0A1628] border-[#1A2A45] text-white max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white text-lg">
              {editItem ? 'Modifier la close' : 'Nouvelle close'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            {/* Advisor + Category */}
            <div className="grid grid-cols-2 gap-3">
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
              <div>
                <Label className="text-[#8A9BB5] text-xs">Catégorie</Label>
                <Select value={form.category} onValueChange={v => setField('category', v)}>
                  <SelectTrigger className="bg-[#0D1F38] border-[#1A2A45] text-white mt-1 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0D1F38] border-[#1A2A45]">
                    <SelectItem value="assurance">Assurance</SelectItem>
                    <SelectItem value="placement">Placement</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Client + Month */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-[#8A9BB5] text-xs">Client</Label>
                <Input value={form.client_name} onChange={e => setField('client_name', e.target.value)}
                  className="bg-[#0D1F38] border-[#1A2A45] text-white mt-1" placeholder="Nom du client" required />
              </div>
              <div className="flex gap-2">
                <div className="flex-1">
                  <Label className="text-[#8A9BB5] text-xs">Mois</Label>
                  <Select value={form.month.split(' ')[0] || MONTHS[0]} onValueChange={v => setField('month', `${v} ${form.month.split(' ')[1] || CURRENT_YEAR}`)}>
                    <SelectTrigger className="bg-[#0D1F38] border-[#1A2A45] text-white mt-1 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#0D1F38] border-[#1A2A45]">
                      {MONTHS.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="w-20">
                  <Label className="text-[#8A9BB5] text-xs">&nbsp;</Label>
                  <Select value={form.month.split(' ')[1] || String(CURRENT_YEAR)} onValueChange={v => setField('month', `${form.month.split(' ')[0] || MONTHS[0]} ${v}`)}>
                    <SelectTrigger className="bg-[#0D1F38] border-[#1A2A45] text-white mt-1 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#0D1F38] border-[#1A2A45]">
                      {YEARS.map(y => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Status */}
            <div>
              <Label className="text-[#8A9BB5] text-xs">Statut</Label>
              <Select value={form.status} onValueChange={v => setField('status', v)}>
                <SelectTrigger className="bg-[#0D1F38] border-[#1A2A45] text-white mt-1 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#0D1F38] border-[#1A2A45]">
                  <SelectItem value="en_cours">En cours</SelectItem>
                  <SelectItem value="close">Close</SelectItem>
                  <SelectItem value="refuse">Refusé</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Assurance fields */}
            {form.category === 'assurance' && (
              <div className="bg-[#0D1F38] border border-[#1A2A45] rounded-lg p-3 space-y-3">
                <p className="text-xs text-[#C5A059] uppercase tracking-wider font-medium">Détails assurance</p>
                <div>
                  <Label className="text-[#8A9BB5] text-xs">Produit</Label>
                  <Input value={form.product || ''} onChange={e => setField('product', e.target.value)}
                    className="bg-[#0A1628] border-[#1A2A45] text-white mt-1" placeholder="Produit d'assurance" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-[#8A9BB5] text-xs">CPA ($)</Label>
                    <Input type="number" min="0" value={form.cpa_amount || ''} onChange={e => setField('cpa_amount', e.target.value)}
                      className="bg-[#0A1628] border-[#1A2A45] text-white mt-1" placeholder="0" />
                  </div>
                  <div>
                    <Label className="text-[#8A9BB5] text-xs">Commission ($)</Label>
                    <Input type="number" min="0" value={form.commission_amount || ''} onChange={e => setField('commission_amount', e.target.value)}
                      className="bg-[#0A1628] border-[#1A2A45] text-white mt-1" placeholder="0" />
                  </div>
                </div>
              </div>
            )}

            {/* Placement fields */}
            {form.category === 'placement' && (
              <div className="bg-[#0D1F38] border border-[#1A2A45] rounded-lg p-3 space-y-3">
                <p className="text-xs text-[#C5A059] uppercase tracking-wider font-medium">Détails placement</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-[#8A9BB5] text-xs">Type</Label>
                    <Select value={form.investment_type || 'fonds_distincts'} onValueChange={v => setField('investment_type', v)}>
                      <SelectTrigger className="bg-[#0A1628] border-[#1A2A45] text-white mt-1 text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-[#0D1F38] border-[#1A2A45]">
                        <SelectItem value="fonds_distincts">Fonds distincts</SelectItem>
                        <SelectItem value="fonds_communs">Fonds communs</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-[#8A9BB5] text-xs">Produit</Label>
                    <Select value={form.fund_product || 'FAI'} onValueChange={v => setField('fund_product', v)}>
                      <SelectTrigger className="bg-[#0A1628] border-[#1A2A45] text-white mt-1 text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-[#0D1F38] border-[#1A2A45]">
                        <SelectItem value="FAI">FAI</SelectItem>
                        <SelectItem value="CB2">CB2</SelectItem>
                        <SelectItem value="CB3">CB3</SelectItem>
                        <SelectItem value="CB5">CB5</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label className="text-[#8A9BB5] text-xs">Montant initial ($)</Label>
                  <Input type="number" min="0" value={form.initial_amount || ''} onChange={e => setField('initial_amount', e.target.value)}
                    className="bg-[#0A1628] border-[#1A2A45] text-white mt-1" placeholder="0" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-[#8A9BB5] text-xs">Montant récurrent ($)</Label>
                    <Input type="number" min="0" value={form.recurring_amount || ''} onChange={e => setField('recurring_amount', e.target.value)}
                      className="bg-[#0A1628] border-[#1A2A45] text-white mt-1" placeholder="0" />
                  </div>
                  <div>
                    <Label className="text-[#8A9BB5] text-xs">Fréquence</Label>
                    <Select value={form.recurring_frequency || 'mensuel'} onValueChange={v => setField('recurring_frequency', v)}>
                      <SelectTrigger className="bg-[#0A1628] border-[#1A2A45] text-white mt-1 text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-[#0D1F38] border-[#1A2A45]">
                        <SelectItem value="hebdomadaire">Hebdomadaire</SelectItem>
                        <SelectItem value="aux_deux_semaines">Aux 2 sem.</SelectItem>
                        <SelectItem value="mensuel">Mensuel</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label className="text-[#8A9BB5] text-xs">Commission fonds ($)</Label>
                  <Input type="number" min="0" value={form.fund_commission || ''} onChange={e => setField('fund_commission', e.target.value)}
                    className="bg-[#0A1628] border-[#1A2A45] text-white mt-1" placeholder="0" />
                </div>
              </div>
            )}

            {/* Notes */}
            <div>
              <Label className="text-[#8A9BB5] text-xs">Notes</Label>
              <Textarea value={form.notes} onChange={e => setField('notes', e.target.value)}
                className="bg-[#0D1F38] border-[#1A2A45] text-white mt-1 h-20" placeholder="Notes additionnelles..." />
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
            <AlertDialogTitle className="text-white">Supprimer cette close ?</AlertDialogTitle>
            <AlertDialogDescription className="text-[#8A9BB5]">
              La close de {deleteTarget?.client_name} sera supprimée définitivement.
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