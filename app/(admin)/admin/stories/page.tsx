// app/(admin)/admin/stories/page.tsx
'use client';

import React, { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import Image from 'next/image';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardTitle, CardHeader } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PlusCircle, Edit, Trash2, Loader2, ImageIcon, UploadCloud, X } from 'lucide-react';
import { cn } from '@/app/lib/utils';

interface Story {
  _id: string;
  name: string;
  href: string;
  imageUrl: string;
  imagePublicId: string;
  isActive: boolean;
}

export default function StoriesPage() {
  const { data: session } = useSession();
  const [stories, setStories] = useState<Story[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Form States
  const [name, setName] = useState("");
  const [href, setHref] = useState("/category/");
  const [isActive, setIsActive] = useState(true);
  const [newFile, setNewFile] = useState<File | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const [editingStory, setEditingStory] = useState<Story | null>(null);

  // Fetch Stories
  useEffect(() => {
    const fetchStories = async () => {
      try {
        const res = await fetch('/api/v1/stories');
        const json = await res.json();
        if (json.success) {
          setStories(json.data);
        }
      } catch (error) {
        console.error("Failed to fetch stories", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStories();
  }, []);

  const resetForm = () => {
    setName("");
    setHref("/category/");
    setIsActive(true);
    setNewFile(null);
    if (previewImage) URL.revokeObjectURL(previewImage);
    setPreviewImage(null);
    setSubmitError(null);
    setEditingStory(null);
  };

  const handleDialogOpenChange = (open: boolean) => {
    if (!open) resetForm();
    setIsDialogOpen(open);
  };

  const handleEditClick = (story: Story) => {
    setEditingStory(story);
    setName(story.name || "");
    setHref(story.href || "/category/");
    setIsActive(story.isActive);
    setPreviewImage(story.imageUrl || null);
    setIsDialogOpen(true);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setNewFile(file);
      if (previewImage) URL.revokeObjectURL(previewImage);
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  const removeSelectedImage = () => {
    setNewFile(null);
    if (previewImage) URL.revokeObjectURL(previewImage);
    setPreviewImage(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const token = (session as any)?.accessToken;

    if (!token) {
      setSubmitError('Authentication failed. Please log in again.');
      return;
    }

    if (!editingStory && !newFile) {
      setSubmitError('Story image is required.');
      return;
    }

    if (!name || !href) {
      setSubmitError('Story Name and Link are required.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    const formData = new FormData();
    formData.append('name', name);
    formData.append('href', href);
    formData.append('isActive', String(isActive));
    if (newFile) {
      formData.append('image', newFile);
    }

    try {
      const url = editingStory ? `/api/v1/stories/${editingStory._id}` : '/api/v1/stories';
      const method = editingStory ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method: method,
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || 'Operation failed.');

      if (editingStory) {
        setStories(prev => prev.map(s => s._id === editingStory._id ? data.data : s));
        alert("Story updated successfully!");
      } else {
        setStories(prev => [data.data, ...prev]);
        alert("Story created successfully!");
      }

      handleDialogOpenChange(false);
    } catch (error: any) {
      setSubmitError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteStory = async (id: string) => {
    if (!confirm("Are you sure you want to delete this story?")) return;

    const token = (session as any)?.accessToken;
    if (!token) {
      alert('Authentication failed.');
      return;
    }

    try {
      const res = await fetch(`/api/v1/stories/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Delete failed');

      setStories(prev => prev.filter(s => s._id !== id));
      alert("Story deleted successfully!");
    } catch (error: any) {
      alert(error.message);
    }
  };

  return (
    <div className="flex flex-col gap-6 p-4 md:p-8 bg-zinc-50 min-h-screen">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-zinc-900 tracking-tight">Manage Stories</h2>
          <p className="text-sm text-zinc-500 mt-1">Upload and manage homepage story highlights.</p>
        </div>
        
        <Button 
          onClick={() => handleDialogOpenChange(true)} 
          className="bg-zinc-900 hover:bg-zinc-800 text-white flex items-center gap-2 px-5 py-6 rounded-md shadow-lg transition-all"
        >
          <PlusCircle className="h-5 w-5" />
          <span className="font-semibold uppercase tracking-wider text-xs">Add New Story</span>
        </Button>
      </div>

      <Card className="border-none shadow-sm overflow-hidden">
        <CardHeader className="bg-white border-b border-zinc-100">
          <CardTitle className="text-lg font-semibold text-zinc-800">Story List ({stories.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0 bg-white">
          {isLoading ? (
            <div className="flex justify-center p-20">
              <Loader2 className="h-10 w-10 animate-spin text-zinc-400" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-zinc-50">
                  <TableRow>
                    <TableHead className="w-[120px] py-4 uppercase text-[10px] tracking-widest font-bold text-center">Preview</TableHead>
                    <TableHead className="uppercase text-[10px] tracking-widest font-bold">Details</TableHead>
                    <TableHead className="uppercase text-[10px] tracking-widest font-bold">Status</TableHead>
                    <TableHead className="text-right py-4 uppercase text-[10px] tracking-widest font-bold">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stories.length > 0 ? (
                    stories.map((story) => (
                      <TableRow key={story._id} className="hover:bg-zinc-50/50 transition-colors">
                        <TableCell className="py-4">
                          {/* 🟢 স্টোরির মতো 9:16 রেশিও */}
                          <div className="relative h-24 w-14 mx-auto rounded-md border border-zinc-200 overflow-hidden bg-zinc-100 group shadow-sm">
                            {story.imageUrl ? (
                              <Image src={story.imageUrl} alt="Story" fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                            ) : (
                              <ImageIcon className="h-6 w-6 text-zinc-300 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            <span className="font-bold text-zinc-800">{story.name}</span>
                            <span className="text-xs text-zinc-400 font-medium">Link: {story.href}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className={cn(
                            "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm",
                            story.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                          )}>
                            {story.isActive ? 'Live' : 'Hidden'}
                          </span>
                        </TableCell>
                        <TableCell className="text-right py-4">
                          <div className="flex justify-end gap-3">
                            <Button variant="outline" size="icon" className="h-9 w-9 border-zinc-200 hover:bg-zinc-100 hover:text-zinc-900" onClick={() => handleEditClick(story)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="outline" size="icon" className="h-9 w-9 border-zinc-200 text-rose-500 hover:bg-rose-50 hover:border-rose-200" onClick={() => handleDeleteStory(story._id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center h-40 text-zinc-400 text-sm italic font-light">
                        No stories found. Create one to display on the homepage.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={handleDialogOpenChange}>
        <DialogContent className="sm:max-w-[450px] rounded-none border-none">
          <DialogHeader className="border-b border-zinc-100 pb-4">
            <DialogTitle className="text-xl font-bold uppercase tracking-widest text-zinc-900">
              {editingStory ? 'Update Story' : 'New Story Highlight'}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="pt-4">
            <div className="grid gap-6">
              <div className="space-y-3 flex flex-col items-center">
                <Label className="text-xs font-bold uppercase tracking-wider text-zinc-500 w-full text-left">Story Image (Vertical)</Label>
                {previewImage ? (
                  <div className="relative w-32 h-56 border border-zinc-200 rounded-md overflow-hidden shadow-inner bg-zinc-50">
                    <Image src={previewImage} alt="Preview" fill style={{ objectFit: 'cover' }} />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute top-2 right-2 h-7 w-7 rounded-full shadow-lg"
                      onClick={removeSelectedImage}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <Label
                    htmlFor="story-upload"
                    className="flex flex-col items-center justify-center w-32 h-56 border-2 border-dashed border-zinc-300 rounded-md cursor-pointer hover:bg-zinc-50 hover:border-zinc-500 transition-all duration-300"
                  >
                    <div className="flex flex-col items-center justify-center p-4 text-center">
                      <UploadCloud className="h-8 w-8 text-zinc-300 mb-2" />
                      <p className="text-xs text-zinc-500 font-medium leading-tight">Upload Image</p>
                      <p className="text-[9px] text-zinc-400 uppercase tracking-widest mt-2">9:16 Aspect Ratio</p>
                    </div>
                    <Input id="story-upload" type="file" className="hidden" onChange={handleFileChange} accept="image/*" />
                  </Label>
                )}
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-xs font-bold uppercase tracking-wider text-zinc-500">Story Title</Label>
                  <Input id="name" placeholder="e.g. Premium Abayas" value={name} onChange={(e) => setName(e.target.value)} required className="rounded-none bg-zinc-50 border-zinc-200 focus:ring-zinc-900" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="href" className="text-xs font-bold uppercase tracking-wider text-zinc-500">Redirect Link</Label>
                  <Input id="href" placeholder="e.g. /category/abaya" value={href} onChange={(e) => setHref(e.target.value)} required className="rounded-none bg-zinc-50 border-zinc-200 focus:ring-zinc-900" />
                </div>
              </div>

              <div className="flex items-center space-x-2 bg-zinc-50 p-4 border border-zinc-100">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900"
                />
                <Label htmlFor="isActive" className="text-sm font-semibold text-zinc-700">Display this story on the homepage</Label>
              </div>
            </div>

            {submitError && (
              <Alert variant="destructive" className="mt-6 rounded-none">
                <AlertDescription className="text-xs font-medium">{submitError}</AlertDescription>
              </Alert>
            )}

            <DialogFooter className="mt-8 pt-6 border-t border-zinc-100">
              <Button type="button" variant="ghost" onClick={() => handleDialogOpenChange(false)} className="uppercase tracking-widest text-[10px] font-bold">
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting} className="bg-zinc-900 hover:bg-zinc-800 text-white rounded-none px-8 py-6 shadow-md uppercase tracking-widest text-[10px] font-bold">
                {isSubmitting ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Uploading...</>
                ) : (
                  editingStory ? "Save Changes" : "Publish Story"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}