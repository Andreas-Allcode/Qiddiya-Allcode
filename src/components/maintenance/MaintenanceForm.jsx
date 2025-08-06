import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, Save } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { useTranslations } from "@/components/translations";
import { Room } from "@/api/entities";

export default function MaintenanceForm({ request, onSubmit, onCancel, userRole }) {
  const { language } = useLanguage();
  const { t } = useTranslations(language);
  const [rooms, setRooms] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(true);

  const [formData, setFormData] = useState({
    request_title: request?.request_title || "",
    description: request?.description || "",
    category: request?.category || "general",
    priority: request?.priority || "medium",
    location: request?.location || "",
    status: request?.status || "submitted"
  });

  useEffect(() => {
    const loadRooms = async () => {
      try {
        const roomData = await Room.list();
        setRooms(roomData);
      } catch (error) {
        console.error('Error loading rooms:', error);
      } finally {
        setLoadingRooms(false);
      }
    };
    loadRooms();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.request_title.trim()) {
      alert("Request title is required.");
      return;
    }
    
    if (!formData.description.trim()) {
      alert("Description is required.");
      return;
    }
    
    if (!formData.location.trim()) {
      alert("Location/Room is required for maintenance requests.");
      return;
    }
    
    const submissionData = {
      ...formData
    };
    // Don't include submitted_by here; it will be handled on the parent page
    onSubmit(submissionData);
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const categories = ["laundry", "food", "security", "cleaning", "electrical", "plumbing", "air_conditioning", "furniture", "general"];
  const priorities = ["low", "medium", "high", "urgent"];
  const statuses = ["submitted", "acknowledged", "in_progress", "completed", "escalated", "cancelled"];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto"
      >
        <Card className="bg-white border-0 shadow-2xl">
          <CardHeader className="flex flex-row items-center justify-between p-6 border-b">
            <CardTitle className="text-xl font-bold text-slate-900">
              {request ? t('editMaintenanceRequest') : t('createNewMaintenanceRequest')}
            </CardTitle>
            <Button variant="ghost" size="icon" onClick={onCancel}>
              <X className="w-4 h-4" />
            </Button>
          </CardHeader>
          
          <form onSubmit={handleSubmit}>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-2">
                <Label htmlFor="request_title">{t('requestTitle')}</Label>
                <Input
                  id="request_title"
                  value={formData.request_title}
                  onChange={(e) => handleInputChange("request_title", e.target.value)}
                  placeholder="e.g., AC not cooling in Room A101"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">{t('description')}</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange("description", e.target.value)}
                  placeholder={t('enterDescription')}
                  required
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">{t('category')}</Label>
                  <Select value={formData.category} onValueChange={(v) => handleInputChange("category", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder={t('selectCategory')} />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(cat => (
                        <SelectItem key={cat} value={cat}>
                          {t(cat)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="priority">{t('priority')}</Label>
                  <Select value={formData.priority} onValueChange={(v) => handleInputChange("priority", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder={t('selectPriority')} />
                    </SelectTrigger>
                    <SelectContent>
                      {priorities.map(p => (
                        <SelectItem key={p} value={p}>
                          {t(p)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="space-y-2">
                  <Label htmlFor="location">{t('room')} *</Label>
                  <Select value={formData.location} onValueChange={(v) => handleInputChange("location", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder={loadingRooms ? "Loading rooms..." : "Select a room"} />
                    </SelectTrigger>
                    <SelectContent>
                      {rooms.map(room => (
                        <SelectItem key={room.id} value={`${room.room_number} - ${room.block}`}>
                          {room.room_number} - {room.block} (Floor {room.floor})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {userRole === 'administrator' && (
                  <div className="space-y-2">
                    <Label htmlFor="status">{t('status')}</Label>
                    <Select value={formData.status} onValueChange={(v) => handleInputChange("status", v)}>
                      <SelectTrigger>
                        <SelectValue placeholder={t('selectStatus')} />
                      </SelectTrigger>
                      <SelectContent>
                        {statuses.map(s => (
                          <SelectItem key={s} value={s}>
                            {t(s)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>

            </CardContent>

            <div className="flex justify-end gap-3 p-6 border-t">
              <Button type="button" variant="outline" onClick={onCancel}>
                {t('cancel')}
              </Button>
              <Button type="submit" className="bg-gradient-to-r from-orange-500 to-red-500 text-white">
                <Save className="w-4 h-4 mr-2" />
                {request ? t('update') : t('create')}
              </Button>
            </div>
          </form>
        </Card>
      </motion.div>
    </motion.div>
  );
}