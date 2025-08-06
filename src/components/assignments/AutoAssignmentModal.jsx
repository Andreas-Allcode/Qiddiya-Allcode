
import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X, Zap, CheckCircle, XCircle } from "lucide-react";
import { Assignment, Employee } from "@/api/entities";
import { useLanguage } from "@/components/LanguageProvider";
import { useDarkMode } from "@/components/DarkModeProvider";
import { useTranslations } from "@/components/translations";

export default function AutoAssignmentModal({ employees, rooms, assignments, onClose, onComplete }) {
  const { language } = useLanguage();
  const { t } = useTranslations(language);
  const { isDarkMode } = useDarkMode();

  const [isAssigning, setIsAssigning] = useState(false);
  const [results, setResults] = useState(null);

  // Filter employees to only include those who need housing and don't have active assignments
  const pendingEmployees = useMemo(() => {
    const activeEmployeeIds = new Set(
      assignments
        .filter(a => a.status === 'active')
        .map(a => a.employee_id)
    );

    return employees.filter(emp => 
      emp.housing_status === 'pending' && 
      !activeEmployeeIds.has(emp.employee_id)
    );
  }, [employees, assignments]);

  const availableRooms = rooms.filter(room => 
    room.status === 'available' && 
    room.capacity > 0
  );

  const runAssignment = async () => {
    setIsAssigning(true);
    const assignmentResults = [];

    try {
      // Sort employees by priority score (highest first)
      const sortedEmployees = [...pendingEmployees].sort((a, b) => 
        (b.priority_score || 0) - (a.priority_score || 0)
      );

      // Track room availability during assignment
      const roomAvailability = new Map();
      availableRooms.forEach(room => {
        const currentOccupancy = assignments.filter(a => 
          a.room_id === room.room_number && a.status === 'active'
        ).length;
        roomAvailability.set(room.room_number, room.capacity - currentOccupancy);
      });

      for (const employee of sortedEmployees) {
        // Find suitable rooms for this employee
        const suitableRooms = availableRooms.filter(room => {
          const availableSpots = roomAvailability.get(room.room_number) || 0;
          const genderMatch = room.gender_restriction === 'mixed' || 
                            room.gender_restriction === employee.gender;
          
          return availableSpots > 0 && genderMatch;
        });

        if (suitableRooms.length > 0) {
          // Sort by room quality preference and availability
          const bestRoom = suitableRooms.sort((a, b) => {
            // Prefer higher quality rooms for higher grade employees
            const gradeNumber = parseInt(employee.job_grade?.replace('grade_', '') || '1');
            const preferredQuality = Math.min(Math.ceil(gradeNumber / 3), 3);
            
            const qualityScoreA = Math.abs(a.room_quality - preferredQuality);
            const qualityScoreB = Math.abs(b.room_quality - preferredQuality);
            
            return qualityScoreA - qualityScoreB;
          })[0];

          // Calculate deduction based on room quality
          let monthlyDeduction = 800;
          if (bestRoom.room_quality === 2) monthlyDeduction = 1200;
          if (bestRoom.room_quality === 3) monthlyDeduction = 1800;

          // Use employee's check-in date if available, otherwise use today
          const assignmentDate = employee.check_in_date || new Date().toISOString().split('T')[0];

          // Validate employee and room exist
          if (!employee.id || !bestRoom.id) {
            assignmentResults.push({
              employee,
              room: bestRoom,
              status: 'failed',
              error: 'Invalid employee or room ID'
            });
            continue;
          }

          try {
            await Assignment.create({
              employee_id: employee.id,
              room_id: bestRoom.id,
              assignment_date: assignmentDate,
              move_in_date: assignmentDate,
              assignment_type: 'automatic',
              status: 'active',
              assigned_by: 'Auto Assignment System',
              monthly_deduction: monthlyDeduction
            });

            // Update employee status
            await Employee.update(employee.id, { housing_status: 'assigned' });

            // Update room availability
            roomAvailability.set(bestRoom.room_number, 
              (roomAvailability.get(bestRoom.room_number) || 0) - 1
            );

            assignmentResults.push({
              employee,
              room: bestRoom,
              status: 'success',
              monthlyDeduction
            });

          } catch (error) {
            console.error('Error creating assignment:', error);
            assignmentResults.push({
              employee,
              room: bestRoom,
              status: 'failed',
              error: error.message
            });
          }
        } else {
          assignmentResults.push({
            employee,
            room: null,
            status: 'failed',
            error: t('noSuitableRoom')
          });
        }
      }

      setResults(assignmentResults);
    } catch (error) {
      console.error('Error in auto assignment:', error);
    } finally {
      setIsAssigning(false);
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
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto"
      >
        <Card className={`${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white'} border-0 shadow-2xl`}>
          <CardHeader className={`flex flex-row items-center justify-between p-6 ${isDarkMode ? 'border-slate-700' : 'border-gray-200'} border-b`}>
            <div>
              <CardTitle className={`text-xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
                {t('autoAssignmentModalTitle')}
              </CardTitle>
              <p className={`text-sm mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                {t('autoAssignmentDescription')}
              </p>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </CardHeader>
          
          <CardContent className="p-6">
            {!results ? (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-slate-700' : 'bg-blue-50'}`}>
                    <h3 className={`font-semibold mb-2 ${isDarkMode ? 'text-slate-200' : 'text-blue-900'}`}>
                      {t('pendingEmployeesCount')}
                    </h3>
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-blue-700'}`}>
                      {pendingEmployees.length}
                    </p>
                  </div>
                  
                  <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-slate-700' : 'bg-green-50'}`}>
                    <h3 className={`font-semibold mb-2 ${isDarkMode ? 'text-slate-200' : 'text-green-900'}`}>
                      {t('availableRoomsCount')}
                    </h3>
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-green-700'}`}>
                      {availableRooms.length}
                    </p>
                  </div>
                </div>

                {pendingEmployees.length === 0 ? (
                  <div className="text-center py-8">
                    <p className={`text-lg ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                      {t('noPendingEmployees')}
                    </p>
                  </div>
                ) : availableRooms.length === 0 ? (
                  <div className="text-center py-8">
                    <p className={`text-lg ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                      {t('noAvailableRooms')}
                    </p>
                  </div>
                ) : (
                  <div className="flex justify-center">
                    <Button
                      onClick={runAssignment}
                      disabled={isAssigning}
                      className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700"
                    >
                      <Zap className="w-4 h-4 mr-2" />
                      {isAssigning ? t('assigning') : t('runAlgorithm')}
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className={`text-lg font-semibold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
                    {t('assignmentResults')}
                  </h3>
                  <div className="flex gap-4">
                    <Badge className="bg-green-100 text-green-700">
                      {t('success')}: {results.filter(r => r.status === 'success').length}
                    </Badge>
                    <Badge className="bg-red-100 text-red-700">
                      {t('failed')}: {results.filter(r => r.status === 'failed').length}
                    </Badge>
                  </div>
                </div>

                <div className="max-h-96 overflow-y-auto space-y-3">
                  {results.map((result, index) => (
                    <div
                      key={index}
                      className={`p-4 rounded-lg border ${
                        result.status === 'success'
                          ? (isDarkMode ? 'bg-green-900/20 border-green-700' : 'bg-green-50 border-green-200')
                          : (isDarkMode ? 'bg-red-900/20 border-red-700' : 'bg-red-50 border-red-200')
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {result.status === 'success' ? (
                            <CheckCircle className="w-5 h-5 text-green-600" />
                          ) : (
                            <XCircle className="w-5 h-5 text-red-600" />
                          )}
                          <div>
                            <p className={`font-medium ${isDarkMode ? 'text-slate-200' : 'text-slate-900'}`}>
                              {result.employee.full_name} ({result.employee.employee_id})
                            </p>
                            {result.status === 'success' ? (
                              <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                                {t('assignedOn')} {t('room')} {result.room.room_number} - {result.monthlyDeduction} {t('sar')}/month
                              </p>
                            ) : (
                              <p className={`text-sm ${isDarkMode ? 'text-red-400' : 'text-red-600'}`}>
                                {result.error}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end">
                  <Button onClick={handleComplete} className="bg-green-600 hover:bg-green-700">
                    {t('completed')}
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
