import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Phone, MessageSquare, Clock, Calendar, FileText, CheckCircle,
  AlertCircle, ChevronDown, ChevronRight, BookOpen, Zap, Target
} from 'lucide-react';

const phases = [
  {
    id: 1,
    title: "Phase 1 – Connexion",
    subtitle: "Savoir pourquoi il cherche une assurance vie aujourd'hui",
    color: "blue",
    icon: "👋",
    intro: `Bonjour (prénom)!

Oui (Prénom), c'est (ton prénom) de Ma Protection Vie, je vous fais suite à votre demande d'information au sujet de l'assurance vie!

Je voulais commencer à travailler sur votre demande mais il me manque quelques informations afin que je puisse faire les recherches pour vous, avez-vous quelques minutes ? J'ai 4–5 questions assez rapides…

*(Attends sa réponse)*

(INTÉGRER TA PRÉSENTATION DE TON TITRE ET CIE)

*(Attends sa réponse)*`,
    questions: [
      "D'accord merci! Donc, je suis curieux, c'était quoi l'objectif de votre côté concernant l'assurance vie ? Était-ce pour couvrir les derniers frais, léguer un héritage ou couvrir des dettes, rembourser un prêt hypothécaire ?",
    ],
    clarifications: [
      "Qu'est-ce que vous entendez par là ?",
      "Pouvez-vous être un peu plus précis ? Donnez-moi un exemple…",
      "Puis-je vous demander ce qui vous a amené à prendre ce type de protection en premier lieu ?",
      "Pourquoi vous vous sentez concerné au sujet de (l'héritage, frais funéraires, dettes) ?",
      "Est-ce que vous pouvez m'en dire un peu plus par rapport à cela ?",
    ]
  },
  {
    id: 2,
    title: "Phase 2 – Situation actuelle",
    subtitle: "Savoir ce qu'il/elle a comme protection",
    color: "emerald",
    icon: "🛡️",
    options: [
      { label: "Option 1 – Sans assurance vie", text: "Parfait et actuellement, avez-vous quoi que ce soit comme protection pour vous permettre de (répète la raison du pourquoi il cherche) ?" },
      { label: "Option 2 – Incertain", text: "D'accord et avez-vous déjà une protection pour (objectif) ou ce serait à faire de 0 ?" },
      { label: "Option 3 – Déjà assuré", text: "J'ai vu que vous avez répondu que vous avez déjà une assurance vie, est-ce que l'objectif serait de la remplacer ou d'ajouter une protection en plus ?" },
    ],
    clarifications: [
      "Qu'est-ce que vous entendez par là ?",
      "Pouvez-vous être un peu plus précis ? Donnez-moi un exemple…",
      "Puis-je vous demander ce qui vous a amené à prendre cette décision en premier lieu ?",
      "Pourquoi vous vous sentez concerné au sujet de (l'héritage, frais funéraires, dettes) ?",
    ]
  },
  {
    id: 3,
    title: "Phase 3 – Conscience du problème",
    subtitle: "Identifier les gaps et motivations profondes",
    color: "amber",
    icon: "🧠",
    branches: [
      {
        label: "✅ S'il a déjà une protection",
        questions: ["SI POUR REMPLACER : En quoi ce que vous recherchez maintenant serait différent de ce que vous avez déjà ?"]
      },
      {
        label: "❌ S'il n'a pas de protection",
        questions: [
          "Parfait et en avez-vous déjà eu par le passé ?",
          "Connaissez-vous la différence entre l'assurance vie temporaire et permanente ?",
          "Qu'est-ce qui fait qu'aujourd'hui, c'est devenu une priorité de mettre en place une assurance vie ?",
        ]
      }
    ]
  },
  {
    id: 4,
    title: "Phase 4 – Santé",
    subtitle: "Évaluer l'admissibilité médicale",
    color: "rose",
    icon: "❤️",
    questions: [
      "D'accord et au niveau de la santé, sur une échelle de 1 à 10 — 10 étant vous êtes en parfaite condition et 1 étant que votre santé ne va pas bien du tout — vous diriez que vous vous situez à quel niveau ?",
      "Quand vous dites (8), cela signifie que vous ne prenez aucun médicament et que vous n'avez pas eu d'opérations majeures dans les dernières années ou diagnostiques ?",
      "Avez-vous des diagnostiques en attente ou opérations en attente ?",
      "(Si médicament) : Avez-vous changé votre prescription dans les 12 derniers mois (monté, baissé, changé de médicament) ?",
      "Et juste pour confirmer, votre date de naissance est bien le (AAAAMMJJ) ?",
    ],
    reminder: "⚠️ Valider fumeur / non-fumeur"
  },
  {
    id: 5,
    title: "Phase 5 – Transition vers le RDV",
    subtitle: "Fermer la prise de rendez-vous",
    color: "violet",
    icon: "📅",
    closing: `Super, Excellent (Prénom)! Alors selon les questions que je vous ai posé, vous aurez accès à possiblement 2 ou 3 de nos programmes d'assurance vie.

Afin qu'on puisse comparer ces deux-trois programmes ensemble pour s'assurer que la protection que vous aurez pourra vous suivre et (insère le pourquoi du pourquoi qu'il veut une assurance vie), pour une rencontre virtuelle, seriez-vous plus disponible en journée ou en soirée ?`,
    tip: "➡️ Finaliser la prise de RDV"
  }
];

const prospectionRules = [
  {
    num: 1,
    title: "Combien de fois appeler un même lead ?",
    icon: Phone,
    color: "blue",
    content: "Tant qu'il n'y a pas de réponse, suis la structure suivante :",
    schedule: ["Jour #1", "Jour #2", "Jour #3", "Jour #7", "Jour #14", "Jour #30", "Jour #90"]
  },
  {
    num: 2,
    title: "Téléphone 2x de suite",
    icon: Phone,
    color: "emerald",
    content: `Si ça ne répond pas la première fois, appelle une seconde fois de suite en envoyant un SMS juste avant :`,
    sms: `"Bonjour, c'est (ton prénom), je vous téléphone dans 2 minutes au sujet de votre demande de soumission d'assurance vie"`
  },
  {
    num: 3,
    title: "Meilleurs moments pour appeler",
    icon: Clock,
    color: "amber",
    bullets: [
      "Selon les statistiques, la réponse est dans les 5 minutes suite à la réception du lead",
      "En terme d'heures : entre 11h00 am et midi ou entre 16h00 et 18h00",
      "Les 2 meilleures journées : mercredi et jeudi",
    ]
  },
  {
    num: 4,
    title: "Message vocal ou SMS ?",
    icon: MessageSquare,
    color: "rose",
    content: "Les messages textes sont plus consultés et plus rapidement qu'un message vocal.",
    highlight: "Prioriser le message texte."
  },
  {
    num: 5,
    title: "Prise de note rigoureuse",
    icon: FileText,
    color: "violet",
    content: "Avoir une prise de note rigoureuse afin d'être capable de faire des suivis sur le long terme et avoir toujours un point de référence dans le temps et de connexion si tu rappelles tes leads dans le futur."
  },
  {
    num: 6,
    title: "Change de # de téléphone",
    icon: Phone,
    color: "orange",
    content: "Tu peux alterner ton numéro de téléphone en passant une partie des appels depuis le CRM directement et d'autres fois depuis ton cellulaire."
  },
];

const colorMap = {
  blue: { bg: 'bg-blue-500/10', border: 'border-blue-500/20', text: 'text-blue-400', badge: 'bg-blue-500/20 text-blue-300', num: 'text-blue-400 border-blue-500/30' },
  emerald: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', text: 'text-emerald-400', badge: 'bg-emerald-500/20 text-emerald-300', num: 'text-emerald-400 border-emerald-500/30' },
  amber: { bg: 'bg-amber-500/10', border: 'border-amber-500/20', text: 'text-amber-400', badge: 'bg-amber-500/20 text-amber-300', num: 'text-amber-400 border-amber-500/30' },
  rose: { bg: 'bg-rose-500/10', border: 'border-rose-500/20', text: 'text-rose-400', badge: 'bg-rose-500/20 text-rose-300', num: 'text-rose-400 border-rose-500/30' },
  violet: { bg: 'bg-violet-500/10', border: 'border-violet-500/20', text: 'text-violet-400', badge: 'bg-violet-500/20 text-violet-300', num: 'text-violet-400 border-violet-500/30' },
  orange: { bg: 'bg-orange-500/10', border: 'border-orange-500/20', text: 'text-orange-400', badge: 'bg-orange-500/20 text-orange-300', num: 'text-orange-400 border-orange-500/30' },
};

function PhaseCard({ phase }) {
  const [open, setOpen] = useState(false);
  const c = colorMap[phase.color];

  return (
    <Card className={`bg-[#0A1628] border-[#1A2A45] overflow-hidden`}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-4 p-5 text-left hover:bg-[#0D1F38] transition-colors"
      >
        <div className={`w-12 h-12 rounded-xl ${c.bg} border ${c.border} flex items-center justify-center text-2xl flex-shrink-0`}>
          {phase.icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className={`text-xs font-semibold uppercase tracking-wider ${c.text}`}>Phase {phase.id}</span>
          </div>
          <h3 className="text-white font-semibold text-base">{phase.title}</h3>
          <p className="text-[#8A9BB5] text-sm mt-0.5">{phase.subtitle}</p>
        </div>
        {open ? <ChevronDown className={`w-5 h-5 ${c.text} flex-shrink-0`} /> : <ChevronRight className={`w-5 h-5 text-[#8A9BB5] flex-shrink-0`} />}
      </button>

      {open && (
        <div className={`border-t border-[#1A2A45] p-5 space-y-4`}>
          {/* Intro text */}
          {phase.intro && (
            <div className={`${c.bg} border ${c.border} rounded-lg p-4`}>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8A9BB5] mb-2">🎙️ Ouverture</p>
              <p className="text-white/80 text-sm whitespace-pre-line leading-relaxed">{phase.intro}</p>
            </div>
          )}

          {/* Questions */}
          {phase.questions && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8A9BB5] mb-2">Questions clés</p>
              <ul className="space-y-2">
                {phase.questions.map((q, i) => (
                  <li key={i} className="flex gap-3 items-start">
                    <span className={`w-5 h-5 rounded-full ${c.bg} border ${c.border} ${c.text} text-xs flex items-center justify-center flex-shrink-0 mt-0.5 font-bold`}>→</span>
                    <p className="text-white/80 text-sm leading-relaxed">{q}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Options */}
          {phase.options && (
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8A9BB5]">Selon la situation du lead</p>
              {phase.options.map((opt, i) => (
                <div key={i} className="bg-[#0D1F38] border border-[#1A2A45] rounded-lg p-3">
                  <span className={`text-xs font-semibold ${c.text} block mb-1`}>{opt.label}</span>
                  <p className="text-white/80 text-sm leading-relaxed">{opt.text}</p>
                </div>
              ))}
            </div>
          )}

          {/* Branches */}
          {phase.branches && (
            <div className="space-y-3">
              {phase.branches.map((branch, i) => (
                <div key={i} className="bg-[#0D1F38] border border-[#1A2A45] rounded-lg p-3">
                  <p className={`text-sm font-semibold ${c.text} mb-2`}>{branch.label}</p>
                  <ul className="space-y-1.5">
                    {branch.questions.map((q, j) => (
                      <li key={j} className="flex gap-2 items-start">
                        <span className={`${c.text} text-xs mt-1`}>→</span>
                        <p className="text-white/80 text-sm leading-relaxed">{q}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {/* Clarifications */}
          {phase.clarifications && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8A9BB5] mb-2">💬 Questions de clarification (1–2 max)</p>
              <ul className="space-y-1.5">
                {phase.clarifications.map((q, i) => (
                  <li key={i} className="flex gap-2 items-start">
                    <span className="text-[#8A9BB5] text-xs mt-1.5">•</span>
                    <p className="text-[#8A9BB5] text-sm italic">{q}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Reminder */}
          {phase.reminder && (
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3">
              <p className="text-amber-400 text-sm font-semibold">{phase.reminder}</p>
            </div>
          )}

          {/* Closing */}
          {phase.closing && (
            <div className={`${c.bg} border ${c.border} rounded-lg p-4`}>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8A9BB5] mb-2">🎯 Script de fermeture</p>
              <p className="text-white/80 text-sm whitespace-pre-line leading-relaxed">{phase.closing}</p>
            </div>
          )}
          {phase.tip && (
            <div className="bg-[#C5A059]/10 border border-[#C5A059]/30 rounded-lg p-3">
              <p className="text-[#C5A059] text-sm font-semibold">{phase.tip}</p>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

function ProspectionCard({ rule }) {
  const c = colorMap[rule.color];
  const Icon = rule.icon;

  return (
    <Card className="bg-[#0A1628] border-[#1A2A45] p-5">
      <div className="flex items-start gap-4">
        <div className={`w-10 h-10 rounded-xl ${c.bg} border ${c.border} flex items-center justify-center flex-shrink-0`}>
          <span className={`font-bold text-lg ${c.text}`}>{rule.num}</span>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className={`font-semibold text-white mb-2`}>{rule.title}</h3>
          {rule.content && <p className="text-[#8A9BB5] text-sm mb-2">{rule.content}</p>}
          {rule.schedule && (
            <div className="flex flex-wrap gap-2 mt-2">
              {rule.schedule.map((d, i) => (
                <span key={i} className={`text-xs px-2 py-1 rounded-md ${c.bg} ${c.text} border ${c.border} font-medium`}>{d}</span>
              ))}
            </div>
          )}
          {rule.sms && (
            <div className="bg-[#0D1F38] border border-[#1A2A45] rounded-lg p-3 mt-2">
              <p className="text-emerald-300 text-sm italic">{rule.sms}</p>
            </div>
          )}
          {rule.bullets && (
            <ul className="space-y-1.5 mt-1">
              {rule.bullets.map((b, i) => (
                <li key={i} className="flex gap-2 items-start">
                  <span className={`${c.text} text-xs mt-1`}>•</span>
                  <p className="text-[#8A9BB5] text-sm">{b}</p>
                </li>
              ))}
            </ul>
          )}
          {rule.highlight && (
            <div className={`mt-2 ${c.bg} border ${c.border} rounded-lg p-2`}>
              <p className={`text-sm font-semibold ${c.text}`}>{rule.highlight}</p>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

export default function Scripts() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-bold text-foreground">Scripts & Processus de vente</h1>
        <p className="text-muted-foreground mt-1">Guide de prospection et script d'appel – Méthode RAW</p>
      </div>

      <Tabs defaultValue="script" className="w-full">
        <TabsList className="bg-[#0D1F38] border border-[#1A2A45] p-1">
          <TabsTrigger value="script" className="flex items-center gap-2 data-[state=active]:bg-[#C5A059]/20 data-[state=active]:text-[#C5A059]">
            <BookOpen className="w-4 h-4" /> Script d'appel
          </TabsTrigger>
          <TabsTrigger value="prospection" className="flex items-center gap-2 data-[state=active]:bg-[#C5A059]/20 data-[state=active]:text-[#C5A059]">
            <Target className="w-4 h-4" /> Structure prospection
          </TabsTrigger>
        </TabsList>

        {/* SCRIPT TAB */}
        <TabsContent value="script" className="mt-4 space-y-4">
          <div className="bg-[#0D1F38] border border-[#1A2A45] rounded-xl p-4 flex items-start gap-3">
            <Zap className="w-5 h-5 text-[#C5A059] flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-[#C5A059] font-semibold text-sm">Option #1 — Pré-qualifie</p>
              <p className="text-[#8A9BB5] text-sm mt-0.5">Clique sur chaque phase pour voir le script détaillé. Attends toujours la réponse du lead avant de passer à la phase suivante.</p>
            </div>
          </div>
          <div className="space-y-3">
            {phases.map(phase => (
              <PhaseCard key={phase.id} phase={phase} />
            ))}
          </div>
        </TabsContent>

        {/* PROSPECTION TAB */}
        <TabsContent value="prospection" className="mt-4 space-y-4">
          <div className="bg-[#0D1F38] border border-[#1A2A45] rounded-xl p-4 flex items-start gap-3">
            <Target className="w-5 h-5 text-[#C5A059] flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-[#C5A059] font-semibold text-sm">La Méthode RAW – Structure en prospection</p>
              <p className="text-[#8A9BB5] text-sm mt-0.5">Les 6 règles essentielles pour maximiser les prises de contact avec tes leads.</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {prospectionRules.map(rule => (
              <ProspectionCard key={rule.num} rule={rule} />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}