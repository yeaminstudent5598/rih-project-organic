// app/(user)/profile/info/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { User, Mail, Phone, MapPin, Edit3, Save, X, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface ProfileData {
  name: string;
  email: string;
  phone: string;
  address: string;
}

export default function ProfileInfoPage() {
  const { data: session } = useSession();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [profile, setProfile] = useState<ProfileData>({
    name: '', email: '', phone: '', address: ''
  });
  const [formData, setFormData] = useState<ProfileData>({
    name: '', email: '', phone: '', address: ''
  });

  // Fetch profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch('/api/v1/users/profile');
        const json = await res.json();
        if (json.success && json.data) {
          setProfile(json.data);
          setFormData(json.data);
        }
      } catch {
        toast.error('Failed to load profile');
      } finally {
        setIsLoading(false);
      }
    };
    if (session) fetchProfile();
  }, [session]);

  const handleEdit = () => {
    setFormData(profile);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setFormData(profile);
    setIsEditing(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetch('/api/v1/users/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: formData.name, phone: formData.phone, address: formData.address }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      setProfile(json.data);
      setIsEditing(false);
      toast.success('Profile updated successfully!');
    } catch (err: any) {
      toast.error(err.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-zinc-400" size={28} />
      </div>
    );
  }

  const fields = [
    {
      id: 'name',
      label: 'Full Name',
      icon: User,
      value: formData.name,
      type: 'text',
      placeholder: 'Enter your full name',
      editable: true,
    },
    {
      id: 'email',
      label: 'Email Address',
      icon: Mail,
      value: profile.email,
      type: 'email',
      placeholder: 'your@email.com',
      editable: false,
    },
    {
      id: 'phone',
      label: 'Phone Number',
      icon: Phone,
      value: formData.phone,
      type: 'tel',
      placeholder: '+880 1X XX XXX XXX',
      editable: true,
    },
    {
      id: 'address',
      label: 'Delivery Address',
      icon: MapPin,
      value: formData.address,
      type: 'text',
      placeholder: 'House, Road, Area, City',
      editable: true,
    },
  ] as const;

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8 pb-5 border-b border-zinc-100">
        <div>
          <h2 className="text-lg font-bold text-zinc-900">Personal Information</h2>
          <p className="text-xs text-zinc-400 mt-0.5">Manage your personal details</p>
        </div>
        {!isEditing ? (
          <Button
            variant="outline"
            size="sm"
            onClick={handleEdit}
            className="border-zinc-200 text-zinc-600 hover:text-zinc-900 hover:border-zinc-400 text-xs gap-2"
          >
            <Edit3 size={14} />
            Edit Profile
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCancel}
            className="text-zinc-400 hover:text-zinc-700 text-xs gap-2"
          >
            <X size={14} />
            Cancel
          </Button>
        )}
      </div>

      {/* Form */}
      <form onSubmit={handleSave} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {fields.map((field) => (
            <div key={field.id} className={field.id === 'address' ? 'sm:col-span-2' : ''}>
              <Label
                htmlFor={field.id}
                className="text-xs font-semibold text-zinc-500 uppercase tracking-widest mb-2 flex items-center gap-1.5"
              >
                <field.icon size={12} />
                {field.label}
              </Label>
              <div className="relative">
                <Input
                  id={field.id}
                  type={field.type}
                  value={field.value}
                  onChange={(e) =>
                    field.editable &&
                    setFormData((prev) => ({ ...prev, [field.id]: e.target.value }))
                  }
                  disabled={!isEditing || !field.editable}
                  placeholder={field.placeholder}
                  className={
                    !isEditing || !field.editable
                      ? 'bg-zinc-50 text-zinc-500 border-zinc-100 cursor-default'
                      : 'border-zinc-300 focus:border-zinc-600 focus-visible:ring-0 focus-visible:ring-offset-0'
                  }
                />
                {!field.editable && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] bg-zinc-100 text-zinc-400 px-2 py-0.5 rounded-full">
                    Read-only
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {isEditing && (
          <div className="pt-2">
            <Button
              type="submit"
              disabled={isSaving}
              className="bg-zinc-900 hover:bg-zinc-800 text-white text-sm gap-2"
            >
              {isSaving ? (
                <><Loader2 size={15} className="animate-spin" /> Saving...</>
              ) : (
                <><Save size={15} /> Save Changes</>
              )}
            </Button>
          </div>
        )}
      </form>

      {/* Meta Info */}
      {!isEditing && (
        <div className="mt-8 pt-5 border-t border-zinc-100">
          <p className="text-xs text-zinc-300 uppercase tracking-widest font-semibold mb-3">Account Info</p>
          <div className="flex flex-wrap gap-4 text-xs text-zinc-400">
            <span>
              Role:{' '}
              <span className="font-semibold text-zinc-600 capitalize">
                {(session?.user as any)?.role ?? 'Customer'}
              </span>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}