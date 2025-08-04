
import React, { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge"; // Import Badge
import { X, Save, Calendar } from "lucide-react"; // Import Calendar
import { format } from "date-fns"; // Import format

export default function RoomForm({ room, allRooms, onSubmit, onCancel, occupants = [] }) {
  const [formData, setFormData] = useState({
    room_number: room?.room_number || "",
    room_type: room?.room_type || "single",
    block: room?.block || "",
    floor: room?.floor || 1,
    capacity: room?.capacity || 1,
    // monthly_cost is no longer directly stored in formData, as it will be derived based on room_quality
    gender_restriction: room?.gender_restriction || "male",
    room_quality: room?.room_quality || 2, // Added room_quality field
    amenities: room?.amenities || [],
    status: room?.status || "available",
    notes: room?.notes || ""
  });
  const [newAmenity, setNewAmenity] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    // Prevent creating a room with a duplicate number
    // This check is skipped if 'room' exists (i.e., we are editing an existing room)
    if (!room && allRooms.some(r => r.room_number.trim().toLowerCase() === formData.room_number.trim().toLowerCase())) {
      alert("A room with this number already exists. Please choose a different room number.");
      return;
    }

    // When submitting, calculate monthly_cost based on current room_quality
    // The consumer of this form (onSubmit) is expected to handle the derivation of monthly_cost
    // or it's handled by the backend after receiving room_quality.
    // If the cost needs to be sent from the form, it would require re-introducing it to formData state
    // and deriving it, or making it a read-only display.
    // Based on the outline, the input is removed and it's not in the formData initial state anymore.
    onSubmit(formData);
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const addAmenity = () => {
    if (newAmenity.trim() && !formData.amenities.includes(newAmenity.trim())) {
      setFormData(prev => ({ ...prev, amenities: [...prev.amenities, newAmenity.trim()] }));
      setNewAmenity("");
    }
  };

  // The removeAmenity function is kept but no longer exposed via the UI
  // as per the requirement to disable deletion functionality on this page.
  const removeAmenity = (amenity) => {
    setFormData(prev => ({ ...prev, amenities: prev.amenities.filter(a => a !== amenity) }));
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
              {room ? 'Edit Room' : 'Add New Room'}
            </CardTitle>
            <Button variant="ghost" size="icon" onClick={onCancel}>
              <X className="w-4 h-4" />
            </Button>
          </CardHeader>
          
          <form onSubmit={handleSubmit}>
            <CardContent className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="room_number">Room Number</Label>
                  <Input id="room_number" value={formData.room_number} onChange={(e) => handleInputChange("room_number", e.target.value)} placeholder="e.g., A101" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="block">Block</Label>
                  <Input id="block" value={formData.block} onChange={(e) => handleInputChange("block", e.target.value)} placeholder="e.g., Block A" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="room_type">Room Type</Label>
                  <Select value={formData.room_type} onValueChange={(value) => handleInputChange("room_type", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="single">Single</SelectItem>
                      <SelectItem value="double">Double</SelectItem>
                      <SelectItem value="triple">Triple</SelectItem>
                      <SelectItem value="quad">Quad</SelectItem>
                      <SelectItem value="suite">Suite</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="floor">Floor</Label>
                  <Input id="floor" type="number" min="1" value={formData.floor} onChange={(e) => handleInputChange("floor", parseInt(e.target.value))} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="capacity">Capacity</Label>
                  <Input id="capacity" type="number" min="1" max="8" value={formData.capacity} onChange={(e) => handleInputChange("capacity", parseInt(e.target.value))} required />
                </div>
                {/* Monthly Cost input field removed as it will be set based on Room Quality */}
                <div className="space-y-2">
                  <Label htmlFor="gender_restriction">Gender Restriction</Label>
                  <Select value={formData.gender_restriction} onValueChange={(value) => handleInputChange("gender_restriction", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="mixed">Mixed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {/* New Room Quality field */}
                <div className="space-y-2">
                  <Label htmlFor="room_quality">Room Quality</Label>
                  <Select value={formData.room_quality.toString()} onValueChange={(value) => handleInputChange("room_quality", parseInt(value))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select quality" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">Quality 1 (Basic)</SelectItem>
                      <SelectItem value="2">Quality 2 (Standard)</SelectItem>
                      <SelectItem value="3">Quality 3 (Premium)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select value={formData.status} onValueChange={(value) => handleInputChange("status", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="available">Available</SelectItem>
                      <SelectItem value="occupied">Occupied</SelectItem>
                      <SelectItem value="maintenance">Maintenance</SelectItem>
                      <SelectItem value="reserved">Reserved</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              {/* Occupants List */}
              {occupants.length > 0 && (
                <div className="space-y-3 pt-4 border-t">
                  <div className="flex justify-between items-center">
                    <Label className="font-semibold text-slate-800">Current Occupants ({occupants.length})</Label>
                    {occupants.length > formData.capacity && (
                      <Badge variant="destructive" className="animate-pulse">Over Capacity</Badge>
                    )}
                  </div>
                  <div className="space-y-2 max-h-48 overflow-y-auto p-2 bg-slate-50/80 rounded-lg">
                    {occupants.map(occupant => (
                      <div key={occupant.id} className="flex items-center justify-between p-2 bg-white rounded-md shadow-sm">
                        <div>
                          <p className="font-semibold text-slate-800">{occupant.full_name}</p>
                          <p className="text-sm text-slate-500">ID: {occupant.employee_id}</p>
                        </div>
                        {occupant.move_in_date && (
                          <div className="text-right">
                             <p className="text-xs text-slate-400 flex items-center gap-1"><Calendar className="w-3 h-3"/> Moved In</p>
                             <p className="text-sm font-medium text-slate-600">{format(new Date(occupant.move_in_date.replace(/-/g, '/')), 'dd MMM yyyy')}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label>Amenities</Label>
                <div className="flex gap-2">
                  <Input placeholder="Add amenity and press Enter" value={newAmenity} onChange={(e) => setNewAmenity(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addAmenity())} />
                  <Button type="button" onClick={addAmenity}>Add</Button>
                </div>
                {formData.amenities.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.amenities.map((amenity, index) => (
                      <div key={index} className="flex items-center gap-1 bg-blue-100 text-blue-800 px-2 py-1 rounded-md text-sm">
                        {amenity}
                        {/* Removed the delete button for amenities as per the requirement to disable deletion */}
                        {/* <Button type="button" variant="ghost" size="sm" onClick={() => removeAmenity(amenity)} className="h-4 w-4 p-0 hover:bg-blue-200">
                          <X className="w-3 h-3" />
                        </Button> */}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea id="notes" value={formData.notes} onChange={(e) => handleInputChange("notes", e.target.value)} placeholder="Enter any relevant notes for this room" rows={3} />
              </div>
            </CardContent>
            <div className="flex justify-end gap-3 p-6 border-t">
              <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
              <Button type="submit" className="bg-gradient-to-r from-green-500 to-green-600">
                <Save className="w-4 h-4 me-2" />
                {room ? 'Update Room' : 'Create Room'}
              </Button>
            </div>
          </form>
        </Card>
      </motion.div>
    </motion.div>
  );
}
