'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from 'sonner';
import { Loader2, Save } from 'lucide-react';

export default function SettingsPage() {
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [settings, setSettings] = useState({
    siteName: '',
    contactNumber: '',
    email: '',
    address: '',
    deliveryChargeInsideDhaka: 0,
    deliveryChargeOutsideDhaka: 0,
  });

  useEffect(() => {
    fetch('/api/v1/settings')
      .then(res => res.json())
      .then(json => {
        if (json.success) setSettings(json.data);
        setFetching(false);
      });
  }, []);

  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/v1/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      if (res.ok) toast.success("Settings updated successfully");
    } catch (error) {
      toast.error("Failed to update settings");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div className="flex justify-center py-20"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
        <p className="text-muted-foreground">Manage your store configurations and business info.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Business Information</CardTitle>
          <CardDescription>This information will be displayed on the website and invoices.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Store Name</Label>
              <Input value={settings.siteName} onChange={e => setSettings({...settings, siteName: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Contact Number</Label>
              <Input value={settings.contactNumber} onChange={e => setSettings({...settings, contactNumber: e.target.value})} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Business Email</Label>
            <Input value={settings.email} onChange={e => setSettings({...settings, email: e.target.value})} />
          </div>
          <div className="space-y-2">
            <Label>Office Address</Label>
            <Input value={settings.address} onChange={e => setSettings({...settings, address: e.target.value})} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Delivery Charges</CardTitle>
          <CardDescription>Set the shipping costs for your orders.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Inside Dhaka (৳)</Label>
            <Input type="number" value={settings.deliveryChargeInsideDhaka} onChange={e => setSettings({...settings, deliveryChargeInsideDhaka: Number(e.target.value)})} />
          </div>
          <div className="space-y-2">
            <Label>Outside Dhaka (৳)</Label>
            <Input type="number" value={settings.deliveryChargeOutsideDhaka} onChange={e => setSettings({...settings, deliveryChargeOutsideDhaka: Number(e.target.value)})} />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={loading} className="bg-emerald-600 hover:bg-emerald-700">
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Save Changes
        </Button>
      </div>
    </div>
  );
}