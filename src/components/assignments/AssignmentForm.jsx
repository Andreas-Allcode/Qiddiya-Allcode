
import React, { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, Save } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { useDarkMode } from "@/components/DarkModeProvider";
import { useTranslations } from "@/components/translations";
import { format } from "date-fns"; // Import format from date-fns

export default function AssignmentForm({ assignment, employees, rooms, assignments, onSubmit, onCancel }) {
  const { language } = useLanguage();
  const { t } = useTranslations(language);
  const { isDarkMode } = useDarkMode();

  const [formData, setFormData] = useState({
    employee_id: assignment ? employees.find(e => e.id === assignment.employee_id)?.employee_id || "" : "",
    room_id: assignment ? rooms.find(r => r.id === assignment.room_id)?.room_number || "" : "",
    assignment_date: assignment?.assignment_date || new Date().toISOString().split('T')[0],
    move_in_date: assignment?.move_in_date || "",
    move_out_date: assignment?.move_out_date || "",
    monthly_deduction: assignment?.monthly_deduction || 800,
    assignment_type: assignment?.assignment_type || "manual",
    status: assignment?.status || "pending",
    notes: assignment?.notes || ""
  });

  // Update assignment and move-in dates when employee changes
  useEffect(() => {
    if (formData.employee_id) {
      const selectedEmployee = employees.find(e => e.employee_id === formData.employee_id);
      if (selectedEmployee?.check_in_date) {
        // Only update if the dates are different to avoid unnecessary re-renders
        // or re-setting if they were already correctly set
        if (formData.assignment_date !== selectedEmployee.check_in_date ||
            formData.move_in_date !== selectedEmployee.check_in_date) {
          setFormData(prev => ({
            ...prev,
            assignment_date: selectedEmployee.check_in_date,
            move_in_date: selectedEmployee.check_in_date
          }));
        }
      }
    }
  }, [formData.employee_id, employees, formData.assignment_date, formData.move_in_date]); // Added formData dates to dependencies for completeness, though with readOnly inputs, their values won't change independently.

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Calculate monthly deduction based on selected room quality
    const selectedRoom = rooms.find(r => r.room_number === formData.room_id);
    let calculatedDeduction = 800; // Default
    if (selectedRoom) {
      if (selectedRoom.room_quality === 2) calculatedDeduction = 1200;
      if (selectedRoom.room_quality === 3) calculatedDeduction = 1800;
    }
    
    // Find the employee and room UUIDs
    const selectedEmployee = employees.find(e => e.employee_id === formData.employee_id);
    const targetRoom = rooms.find(r => r.room_number === formData.room_id);
    
    // Validate that employee and room exist
    if (!selectedEmployee) {
      alert(t('employeeNotFound'));
      return;
    }
    
    if (!targetRoom) {
      alert(t('roomNotFound'));
      return;
    }
    
    onSubmit({
      ...formData,
      employee_id: selectedEmployee.id, // Use UUID instead of employee_id string
      room_id: targetRoom.id, // Use UUID instead of room_number string
      monthly_deduction: calculatedDeduction,
      assigned_by: "Administrator"
    });
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };
  
  const availableEmployees = useMemo(() => {
    // Get IDs of all employees with an active assignment
    const activeEmployeeIds = new Set(
        assignments
            .filter(a => a.status === 'active')
            .map(a => a.employee_id)
    );

    // An employee is available if they are NOT in the active set,
    // OR if they are the employee of the current assignment being edited
    return employees.filter(emp => {
        if (assignment && emp.id === assignment.employee_id) {
            return true; // Always include the employee being edited
        }
        return !activeEmployeeIds.has(emp.id); // Only include employees not actively assigned
    });
  }, [employees, assignments, assignment]);
  
  const availableRooms = useMemo(() => {
    // Get IDs of all rooms with an active assignment
    const occupiedRoomIds = new Set(
        assignments
            .filter(a => a.status === 'active')
            .map(a => a.room_id)
    );

    // A room is available if it's not occupied OR if it's the room being edited
    return rooms.filter(room => {
        if (assignment && room.id === assignment.room_id) {
            return true; // Always include the room being edited
        }
        return room.status === 'available' && !occupiedRoomIds.has(room.id);
    });
  }, [rooms, assignments, assignment]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
      onClick={(e) => e.target === e.currentTarget && onCancel()}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        <Card className={`${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white'} border-0 shadow-2xl`}>
          <CardHeader className={`flex flex-row items-center justify-between p-6 ${isDarkMode ? 'border-slate-700' : 'border-gray-200'} border-b`}>
            <CardTitle className={`text-xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
              {assignment ? t('editAssignment') : t('createNewAssignment')}
            </CardTitle>
            <Button variant="ghost" size="icon" onClick={onCancel}>
              <X className="w-4 h-4" />
            </Button>
          </CardHeader>
          
          <form onSubmit={handleSubmit}>
            <CardContent className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="employee_id" className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>
                    {t('selectEmployee')}
                  </Label>
                  <Select 
                    value={formData.employee_id} 
                    onValueChange={(value) => handleInputChange("employee_id", value)}
                  >
                    <SelectTrigger className={isDarkMode ? 'bg-slate-700 border-slate-600 text-slate-200' : 'bg-white border-gray-300'}>
                      <SelectValue placeholder={t('selectEmployee')} />
                    </SelectTrigger>
                    <SelectContent className={isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white'}>
                      {availableEmployees.map((emp) => (
                        <SelectItem key={emp.employee_id} value={emp.employee_id}>
                          {emp.full_name} ({emp.employee_id})
                          {emp.check_in_date && (
                            <span className="text-sm text-slate-500 ml-2">
                              • Check-in: {format(new Date(emp.check_in_date), 'dd/MM/yyyy')}
                            </span>
                          )}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="room_id" className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>
                    {t('selectRoom')}
                  </Label>
                  <Select 
                    value={formData.room_id} 
                    onValueChange={(value) => handleInputChange("room_id", value)}
                  >
                    <SelectTrigger className={isDarkMode ? 'bg-slate-700 border-slate-600 text-slate-200' : 'bg-white border-gray-300'}>
                      <SelectValue placeholder={t('selectRoom')} />
                    </SelectTrigger>
                    <SelectContent className={isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white'}>
                      {availableRooms.map((room) => (
                        <SelectItem key={room.room_number} value={room.room_number}>
                          {room.room_number} - {room.block} (Quality {room.room_quality})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="assignment_date" className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>
                    {t('assignmentDate')} (Auto-filled from check-in)
                  </Label>
                  <Input
                    id="assignment_date"
                    type="date"
                    value={formData.assignment_date}
                    onChange={(e) => handleInputChange("assignment_date", e.target.value)}
                    className={`${isDarkMode ? 'bg-slate-700 border-slate-600 text-slate-200' : 'bg-white border-gray-300'} ${formData.employee_id ? 'bg-slate-100 cursor-not-allowed' : ''}`}
                    readOnly={!!formData.employee_id}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="move_in_date" className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>
                    {t('moveInDate')} (Auto-filled from check-in)
                  </Label>
                  <Input
                    id="move_in_date"
                    type="date"
                    value={formData.move_in_date}
                    onChange={(e) => handleInputChange("move_in_date", e.target.value)}
                    className={`${isDarkMode ? 'bg-slate-700 border-slate-600 text-slate-200' : 'bg-white border-gray-300'} ${formData.employee_id ? 'bg-slate-100 cursor-not-allowed' : ''}`}
                    readOnly={!!formData.employee_id}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="move_out_date" className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>
                    {t('moveOutDate')}
                  </Label>
                  <Input
                    id="move_out_date"
                    type="date"
                    value={formData.move_out_date}
                    onChange={(e) => handleInputChange("move_out_date", e.target.value)}
                    className={isDarkMode ? 'bg-slate-700 border-slate-600 text-slate-200' : 'bg-white border-gray-300'}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status" className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>
                    {t('status')}
                  </Label>
                  <Select 
                    value={formData.status} 
                    onValueChange={(value) => handleInputChange("status", value)}
                  >
                    <SelectTrigger className={isDarkMode ? 'bg-slate-700 border-slate-600 text-slate-200' : 'bg-white border-gray-300'}>
                      <SelectValue placeholder={t('selectStatus')} />
                    </SelectTrigger>
                    <SelectContent className={isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white'}>
                      <SelectItem value="pending">{t('pending')}</SelectItem>
                      <SelectItem value="active">{t('active')}</SelectItem>
                      <SelectItem value="completed">{t('completed')}</SelectItem>
                      <SelectItem value="cancelled">{t('cancelled')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes" className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>
                  {t('notes')}
                </Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => handleInputChange("notes", e.target.value)}
                  placeholder={t('enterNotes')}
                  className={`h-20 ${isDarkMode ? 'bg-slate-700 border-slate-600 text-slate-200' : 'bg-white border-gray-300'}`}
                />
              </div>
            </CardContent>

            <div className={`flex justify-end gap-3 p-6 ${isDarkMode ? 'border-slate-700' : 'border-gray-200'} border-t`}>
              <Button type="button" variant="outline" onClick={onCancel}>
                {t('cancel')}
              </Button>
              <Button type="submit" className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700">
                <Save className="w-4 h-4 mr-2" />
                {assignment ? t('update') : t('create')}
              </Button>
            </div>
          </form>
        </Card>
      </motion.div>
    </motion.div>
  );
}
