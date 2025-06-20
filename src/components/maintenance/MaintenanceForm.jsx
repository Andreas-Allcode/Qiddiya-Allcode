import React, { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, Save } from "lucide-react";

export default function MaintenanceForm({ request, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    request_title: request?.request_title || "",
    description: request?.description || "",
    category: request?.category || "general",
    priority: request?.priority || "medium",
    room_id: request?.room_id || "",
    location: request?.location || "",
    submitted_by: request?.submitted_by || "Employee",
    status: request?.status || "submitted",
    assigned_to: request?.assigned_to || "",
    estimated_completion: request?.estimated_completion || "",
    actual_completion: request?.actual_completion || "",
    cost: request?.cost || "",
    admin_notes: request?.admin_notes || "",
    escalation_reason: request?.escalation_reason || ""
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const submitData = { ...formData };
    
    // Convert empty strings to undefined for optional numeric fields
    if (submitData.cost === "") submitData.cost = undefined;
    
    onSubmit(submitData);
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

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
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        <Card className="bg-white border-0 shadow-2xl">
          <CardHeader className="flex flex-row items-center justify-between p-6 border-b">
            <CardTitle className="text-xl font-bold text-slate-900">
              {request ? "Edit Maintenance Request" : "New Maintenance Request"}
            </CardTitle>
            <Button variant="ghost" size="icon" onClick={onCancel}>
              <X className="w-4 h-4" />
            </Button>
          </CardHeader>
          
          <form onSubmit={handleSubmit}>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-2">
                <Label htmlFor="request_title">Request Title</Label>
                <Input
                  id="request_title"
                  value={formData.request_title}
                  onChange={(e) => handleInputChange("request_title", e.target.value)}
                  placeholder="Brief description of the issue"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange("description", e.target.value)}
                  placeholder="Detailed description of the maintenance issue..."
                  rows={4}
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => handleInputChange("category", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="laundry">Laundry</SelectItem>
                      <SelectItem value="food">Food Service</SelectItem>
                      <SelectItem value="security">Security</SelectItem>
                      <SelectItem value="cleaning">Cleaning</SelectItem>
                      <SelectItem value="electrical">Electrical</SelectItem>
                      <SelectItem value="plumbing">Plumbing</SelectItem>
                      <SelectItem value="air_conditioning">Air Conditioning</SelectItem>
                      <SelectItem value="furniture">Furniture</SelectItem>
                      <SelectItem value="general">General</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="priority">Priority</Label>
                  <Select
                    value={formData.priority}
                    onValueChange={(value) => handleInputChange("priority", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="room_id">Room Number (Optional)</Label>
                  <Input
                    id="room_id"
                    value={formData.room_id}
                    onChange={(e) => handleInputChange("room_id", e.target.value)}
                    placeholder="e.g., A101"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => handleInputChange("location", e.target.value)}
                    placeholder="e.g., Block A, 2nd Floor"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="submitted_by">Submitted By</Label>
                  <Input
                    id="submitted_by"
                    value={formData.submitted_by}
                    onChange={(e) => handleInputChange("submitted_by", e.target.value)}
                    placeholder="Employee name or ID"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) => handleInputChange("status", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="submitted">Submitted</SelectItem>
                      <SelectItem value="acknowledged">Acknowledged</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="escalated">Escalated</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="assigned_to">Assigned To</Label>
                  <Input
                    id="assigned_to"
                    value={formData.assigned_to}
                    onChange={(e) => handleInputChange("assigned_to", e.target.value)}
                    placeholder="Maintenance staff name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="estimated_completion">Estimated Completion</Label>
                  <Input
                    id="estimated_completion"
                    type="date"
                    value={formData.estimated_completion}
                    onChange={(e) => handleInputChange("estimated_completion", e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="actual_completion">Actual Completion</Label>
                  <Input
                    id="actual_completion"
                    type="date"
                    value={formData.actual_completion}
                    onChange={(e) => handleInputChange("actual_completion", e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cost">Cost (SAR)</Label>
                  <Input
                    id="cost"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.cost}
                    onChange={(e) => handleInputChange("cost", e.target.value)}
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="admin_notes">Admin Notes</Label>
                <Textarea
                  id="admin_notes"
                  value={formData.admin_notes}
                  onChange={(e) => handleInputChange("admin_notes", e.target.value)}
                  placeholder="Internal notes for administrative use..."
                  rows={3}
                />
              </div>

              {formData.status === 'escalated' && (
                <div className="space-y-2">
                  <Label htmlFor="escalation_reason">Escalation Reason</Label>
                  <Textarea
                    id="escalation_reason"
                    value={formData.escalation_reason}
                    onChange={(e) => handleInputChange("escalation_reason", e.target.value)}
                    placeholder="Reason for escalating this request..."
                    rows={2}
                  />
                </div>
              )}
            </CardContent>

            <div className="flex justify-end gap-3 p-6 border-t">
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
              <Button type="submit" className="bg-gradient-to-r from-orange-500 to-orange-600">
                <Save className="w-4 h-4 mr-2" />
                {request ? "Update Request" : "Submit Request"}
              </Button>
            </div>
          </form>
        </Card>
      </motion.div>
    </motion.div>
  );
}