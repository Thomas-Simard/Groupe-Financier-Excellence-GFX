import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Link } from 'react-router-dom';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await base44.auth.resetPasswordRequest(email);
    } catch {}
    setSent(true);
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm p-8">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-4">
            <span className="font-heading font-bold text-lg text-primary-foreground">GFX</span>
          </div>
          <h1 className="text-2xl font-heading font-bold">Mot de passe oublié</h1>
        </div>

        {sent ? (
          <div className="text-center space-y-4">
            <p className="text-sm text-muted-foreground">
              Si un compte existe avec ce courriel, un lien de réinitialisation a été envoyé.
            </p>
            <Link to="/login" className="text-primary hover:underline text-sm">Retour à la connexion</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Courriel</Label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="votre@courriel.com" />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Envoi...' : 'Envoyer le lien'}
            </Button>
            <p className="text-sm text-center">
              <Link to="/login" className="text-primary hover:underline">Retour à la connexion</Link>
            </p>
          </form>
        )}
      </Card>
    </div>
  );
}