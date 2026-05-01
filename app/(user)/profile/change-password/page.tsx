// app/(user)/profile/change-password/page.tsx
'use client';

import React, { useState } from 'react';
import { Eye, EyeOff, Lock, ShieldCheck, Loader2, CheckCircle2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { cn } from '@/app/lib/utils';

const strengthLevels = [
  { label: 'Weak',    min: 1, color: 'bg-red-400' },
  { label: 'Fair',    min: 3, color: 'bg-yellow-400' },
  { label: 'Good',    min: 5, color: 'bg-blue-400' },
  { label: 'Strong',  min: 7, color: 'bg-emerald-500' },
];

function getStrength(password: string) {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  if (password.length >= 16) score++;
  return score;
}

interface FieldState {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export default function ChangePasswordPage() {
  const [fields, setFields] = useState<FieldState>({
    currentPassword: '', newPassword: '', confirmPassword: ''
  });
  const [show, setShow] = useState({ current: false, new: false, confirm: false });
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const newStrength = getStrength(fields.newPassword);
  const strengthLevel = strengthLevels.reduce((acc, l) => newStrength >= l.min ? l : acc, strengthLevels[0]);
  const strengthBars = Math.ceil((newStrength / 7) * 4);

  const passwordsMatch = fields.newPassword && fields.confirmPassword && fields.newPassword === fields.confirmPassword;
  const passwordMismatch = fields.confirmPassword && fields.newPassword !== fields.confirmPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fields.newPassword !== fields.confirmPassword) {
      toast.error("Passwords don't match");
      return;
    }
    if (fields.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/v1/users/change-password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: fields.currentPassword,
          newPassword: fields.newPassword,
        }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);

      setSuccess(true);
      setFields({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password changed successfully!');
      setTimeout(() => setSuccess(false), 4000);
    } catch (err: any) {
      toast.error(err.message || 'Failed to change password');
    } finally {
      setIsLoading(false);
    }
  };

  const ToggleBtn = ({
    field, value, onChange,
  }: {
    field: keyof typeof show;
    value: string;
    onChange: (v: string) => void;
  }) => (
    <div className="relative">
      <Input
        type={show[field] ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          'pr-10 focus-visible:ring-0 focus-visible:ring-offset-0',
          field === 'confirm' && passwordMismatch && 'border-red-300 focus:border-red-400',
          field === 'confirm' && passwordsMatch   && 'border-emerald-300'
        )}
      />
      <button
        type="button"
        onClick={() => setShow((p) => ({ ...p, [field]: !p[field] }))}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 transition-colors"
        tabIndex={-1}
      >
        {show[field] ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );

  return (
    <div>
      {/* Header */}
      <div className="mb-8 pb-5 border-b border-zinc-100">
        <h2 className="text-lg font-bold text-zinc-900 flex items-center gap-2">
          <ShieldCheck size={20} className="text-zinc-400" />
          Change Password
        </h2>
        <p className="text-xs text-zinc-400 mt-0.5">
          Keep your account secure with a strong password
        </p>
      </div>

      {success && (
        <div className="mb-6 flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-sm">
          <CheckCircle2 size={18} />
          Password changed successfully! Please sign in with your new password if needed.
        </div>
      )}

      <form onSubmit={handleSubmit} className="max-w-md space-y-5">
        {/* Current Password */}
        <div>
          <Label className="text-xs font-semibold uppercase tracking-widest text-zinc-500 mb-2 flex items-center gap-1.5">
            <Lock size={11} /> Current Password
          </Label>
          <ToggleBtn
            field="current"
            value={fields.currentPassword}
            onChange={(v) => setFields((p) => ({ ...p, currentPassword: v }))}
          />
        </div>

        <div className="border-t border-zinc-100 pt-5 space-y-5">
          {/* New Password */}
          <div>
            <Label className="text-xs font-semibold uppercase tracking-widest text-zinc-500 mb-2 flex items-center gap-1.5">
              <Lock size={11} /> New Password
            </Label>
            <ToggleBtn
              field="new"
              value={fields.newPassword}
              onChange={(v) => setFields((p) => ({ ...p, newPassword: v }))}
            />

            {/* Strength indicator */}
            {fields.newPassword.length > 0 && (
              <div className="mt-2 space-y-1.5">
                <div className="flex gap-1">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className={cn(
                        'h-1 flex-1 rounded-full transition-colors duration-300',
                        i <= strengthBars ? strengthLevel.color : 'bg-zinc-100'
                      )}
                    />
                  ))}
                </div>
                <p className="text-[11px] text-zinc-400">
                  Strength:{' '}
                  <span className="font-semibold text-zinc-600">{strengthLevel.label}</span>
                </p>
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <Label className="text-xs font-semibold uppercase tracking-widest text-zinc-500 mb-2 flex items-center gap-1.5">
              <Lock size={11} /> Confirm New Password
            </Label>
            <ToggleBtn
              field="confirm"
              value={fields.confirmPassword}
              onChange={(v) => setFields((p) => ({ ...p, confirmPassword: v }))}
            />
            {passwordMismatch && (
              <p className="text-xs text-red-500 mt-1.5">Passwords do not match</p>
            )}
            {passwordsMatch && (
              <p className="text-xs text-emerald-600 mt-1.5 flex items-center gap-1">
                <CheckCircle2 size={11} /> Passwords match
              </p>
            )}
          </div>
        </div>

        <Button
          type="submit"
          disabled={isLoading || !fields.currentPassword || !passwordsMatch}
          className="bg-zinc-900 hover:bg-zinc-800 text-white text-sm gap-2 mt-2"
        >
          {isLoading ? (
            <><Loader2 size={15} className="animate-spin" /> Updating...</>
          ) : (
            <><ShieldCheck size={15} /> Update Password</>
          )}
        </Button>
      </form>

      {/* Security Tips */}
      <div className="mt-10 pt-6 border-t border-zinc-100">
        <p className="text-xs font-semibold uppercase tracking-widest text-zinc-400 mb-3">
          Password Tips
        </p>
        <ul className="space-y-1.5 text-xs text-zinc-400">
          {[
            'Use at least 8 characters',
            'Mix uppercase, lowercase, numbers & symbols',
            "Don't reuse passwords from other sites",
            'Avoid personal info like birthdate or name',
          ].map((tip) => (
            <li key={tip} className="flex items-center gap-2">
              <div className="h-1 w-1 rounded-full bg-zinc-300 flex-shrink-0" />
              {tip}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}