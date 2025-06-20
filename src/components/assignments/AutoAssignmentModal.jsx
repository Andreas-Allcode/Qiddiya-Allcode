import React, { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Assignment } from "@/api/entities";
import { X, Zap, CheckCircle, AlertCircle } from "lucide-react";

export default function AutoAssignmentModal({ employees, rooms, onClose, onComplete }) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState(null);

  const performAutoAssignment = async () => {
    setIsProcessing(true);
    
    try {
      // Get pending employees (need housing)
      const pendingEmployees = employees.filter(emp => emp.housing_status === 'pending');
      
      // Get available rooms
      const availableRooms = rooms.filter(room => 
        room.status === 'available' && room.current_occupancy < room.capacity
      );

      const assignments = [];
      const failed = [];

      for (const employee of pendingEmployees) {
        // Find suitable room based on gender restriction and capacity
        const suitableRoom = availableRooms.find(room => 
          (room.gender_restriction === 'mixed' || room.gender_restriction === employee.gender) &&
          room.current_occupancy < room.capacity
        );

        if (suitableRoom) {
          try {
            const assignmentData = {
              employee_id: employee.employee_id,
              room_id: suitableRoom.room_number,
              assignment_date: new Date().toISOString().split('T')[0],
              monthly_deduction: suitableRoom.monthly_cost,
              assignment_type: "automatic",
              status: "pending",
              assigned_by: "Auto Assignment System"
            };

            await Assignment.create(assignmentData);
            assignments.push({ employee, room: suitableRoom });
            
            // Update room occupancy (simulate)
            suitableRoom.current_occupancy += 1;
            if (suitableRoom.current_occupancy >= suitableRoom.capacity) {
              const roomIndex = availableRooms.indexOf(suitableRoom);
              availableRooms.splice(roomIndex, 1);
            }
          } catch (error) {
            failed.push({ employee, reason: "Assignment creation failed" });
          }
        } else {
          failed.push({ employee, reason: "No suitable room available" });
        }
      }

      setResults({ assignments, failed });
    } catch (error) {
      console.error('Auto assignment error:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleComplete = () => {
    onComplete();
    onClose();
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
            <CardTitle className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Zap className="w-5 h-5 text-purple-500" />
              Auto Assignment System
            </CardTitle>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </CardHeader>
          
          <CardContent className="p-6">
            {!results && !isProcessing && (
              <div className="text-center space-y-6">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center mx-auto">
                  <Zap className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">
                    Smart Room Assignment
                  </h3>
                  <p className="text-slate-600 mb-6">
                    Automatically assign rooms to pending employees based on gender restrictions, 
                    room capacity, and availability.
                  </p>
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-blue-50 p-4 rounded-lg text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {employees.filter(e => e.housing_status === 'pending').length}
                      </div>
                      <div className="text-sm text-blue-600">Pending Employees</div>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {rooms.filter(r => r.status === 'available').length}
                      </div>
                      <div className="text-sm text-green-600">Available Rooms</div>
                    </div>
                  </div>
                </div>
                <Button 
                  onClick={performAutoAssignment}
                  className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700"
                  size="lg"
                >
                  <Zap className="w-4 h-4 mr-2" />
                  Start Auto Assignment
                </Button>
              </div>
            )}

            {isProcessing && (
              <div className="text-center space-y-4">
                <div className="w-12 h-12 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mx-auto"></div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">Processing Assignments...</h3>
                  <p className="text-slate-600">Finding optimal room matches for employees</p>
                </div>
              </div>
            )}

            {results && (
              <div className="space-y-6">
                <div className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">
                    Assignment Complete!
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-green-50 p-4 rounded-lg text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {results.assignments.length}
                    </div>
                    <div className="text-sm text-green-600">Successful Assignments</div>
                  </div>
                  <div className="bg-orange-50 p-4 rounded-lg text-center">
                    <div className="text-2xl font-bold text-orange-600">
                      {results.failed.length}
                    </div>
                    <div className="text-sm text-orange-600">Failed Assignments</div>
                  </div>
                </div>

                {results.assignments.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      Successful Assignments
                    </h4>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {results.assignments.map(({ employee, room }, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                          <div>
                            <div className="font-medium text-sm">{employee.full_name}</div>
                            <div className="text-xs text-slate-600">{employee.employee_id}</div>
                          </div>
                          <Badge className="bg-green-100 text-green-700">
                            Room {room.room_number}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {results.failed.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-orange-500" />
                      Failed Assignments
                    </h4>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {results.failed.map(({ employee, reason }, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                          <div>
                            <div className="font-medium text-sm">{employee.full_name}</div>
                            <div className="text-xs text-slate-600">{reason}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-3">
                  <Button variant="outline" onClick={onClose}>
                    Close
                  </Button>
                  <Button onClick={handleComplete} className="bg-gradient-to-r from-blue-500 to-blue-600">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Complete & Refresh
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}