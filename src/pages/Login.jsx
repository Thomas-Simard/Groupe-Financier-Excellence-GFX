import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Link } from 'react-router-dom';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await base44.auth.loginViaEmailPassword(email, password);
      window.location.href = '/';
    } catch (err) {
      setError(err.message || 'Identifiants invalides');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm p-8">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-4">
            <span className="font-heading font-bold text-lg text-primary-foreground">GFX</span>
          </div>
          <h1 className="text-2xl font-heading font-bold">Connexion</h1>
          <p className="text-sm text-muted-foreground mt-1">Groupe Financier Excellence</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <p className="text-sm text-destructive text-center">{error}</p>}
          <div>
            <Label>Courriel</Label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="votre@courriel.com" />
          </div>
          <div>
            <Label>Mot de passe</Label>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Connexion...' : 'Se connecter'}
          </Button>
          <div className="flex justify-between text-sm">
            <Link to="/register" className="text-primary hover:underline">Créer un compte</Link>
            <Link to="/forgot-password" className="text-muted-foreground hover:underline">Mot de passe oublié?</Link>
          </div>
        </form>
        <div className="mt-6">
          <Button
            variant="outline"
            className="w-full"
            onClick={() => base44.auth.loginWithProvider('google', '/')}
          >
            Continuer avec Google
          </Button>
        </div>
      </Card>
    </div>
  );
}