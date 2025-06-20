import React, { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, Save } from "lucide-react";

export default function AssignmentForm({ assignment, employees, rooms, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    employee_id: assignment?.employee_id || "",
    room_id: assignment?.room_id || "",
    assignment_date: assignment?.assignment_date || new Date().toISOString().split('T')[0],
    move_in_date: assignment?.move_in_date || "",
    monthly_deduction: assignment?.monthly_deduction || 0,
    assignment_type: assignment?.assignment_type || "manual",
    status: assignment?.status || "pending",
    assigned_by: assignment?.assigned_by || "Administrator",
    notes: assignment?.notes || ""
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Find the selected room to get its monthly cost
    const selectedRoom = rooms.find(r => r.room_number === formData.room_id);
    if (selectedRoom && formData.monthly_deduction === 0) {
      formData.monthly_deduction = selectedRoom.monthly_cost;
    }
    
    onSubmit(formData);
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Filter available rooms (available status and matching gender)
  const getAvailableRooms = () => {
    const selectedEmployee = employees.find(e => e.employee_id === formData.employee_id);
    if (!selectedEmployee) return rooms.filter(r => r.status === 'available');
    
    return rooms.filter(room => 
      room.status === 'available' && 
      (room.gender_restriction === 'mixed' || room.gender_restriction === selectedEmployee.gender)
    );
  };

  const availableRooms = getAvailableRooms();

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
              {assignment ? "Edit Assignment" : "New Room Assignment"}
            </CardTitle>
            <Button variant="ghost" size="icon" onClick={onCancel}>
              <X className="w-4 h-4" />
            </Button>
          </CardHeader>
          
          <form onSubmit={handleSubmit}>
            <CardContent className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="employee_id">Employee</Label>
                  <Select
                    value={formData.employee_id}
                    onValueChange={(value) => handleInputChange("employee_id", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select employee" />
                    </SelectTrigger>
                    <SelectContent>
                      {employees
                        .filter(emp => emp.housing_status === 'pending')
                        .map(employee => (
                        <SelectItem key={employee.employee_id} value={employee.employee_id}>
                          {employee.full_name} ({employee.employee_id})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="room_id">Room</Label>
                  <Select
                    value={formData.room_id}
                    onValueChange={(value) => handleInputChange("room_id", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select room" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableRooms.map(room => (
                        <SelectItem key={room.room_number} value={room.room_number}>
                          {room.room_number} - {room.block} ({room.room_type}, {room.monthly_cost} SAR/month)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="assignment_date">Assignment Date</Label>
                  <Input
                    id="assignment_date"
                    type="date"
                    value={formData.assignment_date}
                    onChange={(e) => handleInputChange("assignment_date", e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="move_in_date">Move-in Date (Optional)</Label>
                  <Input
                    id="move_in_date"
                    type="date"
                    value={formData.move_in_date}
                    onChange={(e) => handleInputChange("move_in_date", e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="monthly_deduction">Monthly Deduction (SAR)</Label>
                  <Input
                    id="monthly_deduction"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.monthly_deduction}
                    onChange={(e) => handleInputChange("monthly_deduction", parseFloat(e.target.value) || 0)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="assignment_type">Assignment Type</Label>
                  <Select
                    value={formData.assignment_type}
                    onValueChange={(value) => handleInputChange("assignment_type", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="manual">Manual</SelectItem>
                      <SelectItem value="automatic">Automatic</SelectItem>
                      <SelectItem value="reassignment">Reassignment</SelectItem>
                    </SelectContent>
                  </Select>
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
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="assigned_by">Assigned By</Label>
                  <Input
                    id="assigned_by"
                    value={formData.assigned_by}
                    onChange={(e) => handleInputChange("assigned_by", e.target.value)}
                    placeholder="Administrator name"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => handleInputChange("notes", e.target.value)}
                  placeholder="Additional assignment notes..."
                  rows={3}
                />
              </div>
            </CardContent>

            <div className="flex justify-end gap-3 p-6 border-t">
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
              <Button type="submit" className="bg-gradient-to-r from-blue-500 to-blue-600">
                <Save className="w-4 h-4 mr-2" />
                {assignment ? "Update Assignment" : "Create Assignment"}
              </Button>
            </div>
          </form>
        </Card>
      </motion.div>
    </motion.div>
  );
}