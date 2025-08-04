
import React, { useState, useEffect } from "react";
import { Assignment, Employee, Room, User, Deduction } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  UserCheck,
  Plus,
  Search,
  Zap,
  Clock,
  CheckCircle,
  XCircle,
  Download,
  Upload // Add Upload import
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

import AssignmentGrid from "../components/assignments/AssignmentGrid";
import AssignmentForm from "../components/assignments/AssignmentForm";
import AutoAssignmentModal from "../components/assignments/AutoAssignmentModal";
import { useLanguage } from "@/components/LanguageProvider";
import { useDarkMode } from "@/components/DarkModeProvider";
import { useTranslations } from "@/components/translations";
import ExcelImporter from "../components/shared/ExcelImporter"; // Add ExcelImporter import

// Updated AssignmentFilters component (removed room_quality filter)
function AssignmentFilters({ filters, onFiltersChange }) {
  const { language } = useLanguage();
  const { t } = useTranslations(language);
  const { isDarkMode } = useDarkMode();

  const handleFilterChange = (key, value) => {
    onFiltersChange(prevFilters => ({
      ...prevFilters,
      [key]: value,
    }));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className={`grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-lg shadow-lg ${isDarkMode ? 'bg-slate-800/90 border border-slate-700' : 'bg-white/80 border-0'}`}
    >
      <div>
        <Label htmlFor="status-filter" className={`mb-1 block ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>{t('status')}</Label>
        <Select value={filters.status} onValueChange={(val) => handleFilterChange('status', val)}>
          <SelectTrigger className={`w-full ${isDarkMode ? 'bg-slate-700 border-slate-600 text-slate-200' : 'bg-white border-gray-300 text-gray-900'}`}>
            <SelectValue placeholder={t('filterByStatus')} />
          </SelectTrigger>
          <SelectContent className={isDarkMode ? 'bg-slate-800 text-slate-200 border-slate-700' : ''}>
            <SelectItem value="all">{t('all')}</SelectItem>
            <SelectItem value="active">{t('active')}</SelectItem>
            <SelectItem value="pending">{t('pending')}</SelectItem>
            <SelectItem value="completed">{t('completed')}</SelectItem>
            <SelectItem value="cancelled">{t('cancelled')}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="assignment-type-filter" className={`mb-1 block ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>{t('assignmentType')}</Label>
        <Select value={filters.assignment_type} onValueChange={(val) => handleFilterChange('assignment_type', val)}>
          <SelectTrigger className={`w-full ${isDarkMode ? 'bg-slate-700 border-slate-600 text-slate-200' : 'bg-white border-gray-300 text-gray-900'}`}>
            <SelectValue placeholder={t('filterByType')} />
          </SelectTrigger>
          <SelectContent className={isDarkMode ? 'bg-slate-800 text-slate-200 border-slate-700' : ''}>
            <SelectItem value="all">{t('all')}</SelectItem>
            <SelectItem value="permanent">{t('permanent')}</SelectItem>
            <SelectItem value="temporary">{t('temporary')}</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </motion.div>
  );
}

export default function Assignments() {
  const [assignments, setAssignments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [filteredAssignments, setFilteredAssignments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showAutoAssign, setShowAutoAssign] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [userRole, setUserRole] = useState(null);
  const [isExporting, setIsExporting] = useState(false);
  const [filters, setFilters] = useState({
    status: "all",
    assignment_type: "all"
  });
  const [showImporter, setShowImporter] = useState(false); // New state for importer

  const { language } = useLanguage();
  const { t } = useTranslations(language);
  const { isDarkMode } = useDarkMode();

  useEffect(() => {
    const checkRoleAndLoad = async () => {
      setIsLoading(true);
      try {
        const user = await User.me();
        setUserRole(user?.app_role || null);
        const [assignmentsData, employeesData, roomsData] = await Promise.all([
          Assignment.list('-created_date'),
          Employee.list(),
          Room.list()
        ]);
        setAssignments(assignmentsData);
        setEmployees(employeesData);
        setRooms(roomsData);
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    checkRoleAndLoad();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [assignments, searchTerm, employees, rooms, filters]);

  const loadData = async () => {
     try {
      const [assignmentsData, employeesData, roomsData] = await Promise.all([
        Assignment.list('-created_date'),
        Employee.list(),
        Room.list()
      ]);
      setAssignments(assignmentsData);
      setEmployees(employeesData);
      setRooms(roomsData);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const applyFilters = () => {
    let filtered = assignments;

    if (searchTerm) {
      filtered = filtered.filter(assignment => {
        const employee = employees.find(e => e.employee_id === assignment.employee_id);
        const room = rooms.find(r => r.room_number === assignment.room_id);
        return (
          employee?.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          employee?.employee_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
          room?.room_number.toLowerCase().includes(searchTerm.toLowerCase())
        );
      });
    }

    // Apply filters (removed room_quality filter logic)
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== "all") {
        filtered = filtered.filter(assignment => assignment[key] === value);
      }
    });

    setFilteredAssignments(filtered);
  };

  const handleSubmit = async (assignmentData) => {
    try {
      // STRICT CHECK: Prevent duplicate active assignments
      if (!editingAssignment) {
        // For new assignments, check if employee already has an active assignment
        const existingActiveAssignment = assignments.find(a => 
          a.employee_id === assignmentData.employee_id && 
          a.status === 'active'
        );
        
        if (existingActiveAssignment) {
          alert(`Error: Employee ${assignmentData.employee_id} already has an active room assignment (Room ${existingActiveAssignment.room_id}). Cannot create duplicate assignment.`);
          return; // Stop execution
        }
      } else {
        // For edits, check if changing employee to one who already has active assignment
        if (editingAssignment.employee_id !== assignmentData.employee_id) {
          const existingActiveAssignment = assignments.find(a => 
            a.employee_id === assignmentData.employee_id && 
            a.status === 'active' &&
            a.id !== editingAssignment.id // Exclude the current assignment being edited
          );
          
          if (existingActiveAssignment) {
            alert(`Error: Employee ${assignmentData.employee_id} already has an active room assignment (Room ${existingActiveAssignment.room_id}). Cannot reassign.`);
            return; // Stop execution
          }
        }
      }

      // Proceed with assignment creation/update
      if (editingAssignment) {
        await Assignment.update(editingAssignment.id, assignmentData);
      } else {
        await Assignment.create(assignmentData);
      }

      // Update employee housing status
      const employee = employees.find(e => e.employee_id === assignmentData.employee_id);
      if (employee) {
        const newStatus = (assignmentData.status === 'completed' || assignmentData.status === 'cancelled')
          ? 'pending'
          : 'assigned';
        
        if (employee.housing_status !== newStatus) {
            await Employee.update(employee.id, { housing_status: newStatus });
        }
      }

      // If employee was changed during an edit, reset the old one's status
      if (editingAssignment && editingAssignment.employee_id !== assignmentData.employee_id) {
          const oldEmployee = employees.find(e => e.employee_id === editingAssignment.employee_id);
          if (oldEmployee) {
              await Employee.update(oldEmployee.id, { housing_status: 'pending' });
          }
      }

      setShowForm(false);
      setEditingAssignment(null);
      loadData();
    } catch (error) {
      console.error('Error saving assignment:', error);
      alert('Error saving assignment. Please try again.');
    }
  };

  const handleEdit = (assignment) => {
    setEditingAssignment(assignment);
    setShowForm(true);
  };

  const handleDelete = async (assignment) => {
    if (window.confirm(`Are you sure you want to delete the assignment for employee ${assignment.employee_id}? This will also remove ALL associated housing deductions.`)) {
      try {
        // 1. Find and delete all deductions for this employee
        const deductionsToDelete = await Deduction.filter({ employee_id: assignment.employee_id, deduction_type: 'housing' });
        const deleteDeductionPromises = deductionsToDelete.map(d => Deduction.delete(d.id));
        await Promise.all(deleteDeductionPromises);

        // 2. Delete the assignment itself
        await Assignment.delete(assignment.id);
        
        // 3. Reset employee housing status to pending
        const employee = employees.find(e => e.employee_id === assignment.employee_id);
        if (employee) {
          await Employee.update(employee.id, { housing_status: 'pending' });
        }
        
        // 4. Reload all data
        loadData(); 
      } catch (error) {
        console.error('Error deleting assignment and deductions:', error);
        alert('Error deleting assignment and related deductions. Please try again.');
      }
    }
  };

  const getStats = () => {
    const totalAssignments = assignments.length;
    const activeAssignments = assignments.filter(a => a.status === 'active').length;
    const pendingAssignments = assignments.filter(a => a.status === 'pending').length;
    const completedAssignments = assignments.filter(a => a.status === 'completed').length;

    return { totalAssignments, activeAssignments, pendingAssignments, completedAssignments };
  };

  const handleExportToExcel = () => {
    setIsExporting(true);

    try {
      const exportData = assignments.map(assignment => {
        const employee = employees.find(e => e.employee_id === assignment.employee_id);
        const room = rooms.find(r => r.room_number === assignment.room_id);
        return {
          [t('employeeId')]: employee?.employee_id || assignment.employee_id,
          [t('fullName')]: employee?.full_name || 'N/A',
          [t('roomNumber')]: room?.room_number || assignment.room_id,
          [t('block')]: room?.block || 'N/A',
          [t('assignmentDate')]: assignment.assignment_date,
          [t('moveInDate')]: assignment.move_in_date || 'N/A',
          [t('moveOutDate')]: assignment.move_out_date || 'N/A',
          [t('monthlyDeduction')]: assignment.monthly_deduction,
          [t('assignmentType')]: t(assignment.assignment_type),
          [t('status')]: t(assignment.status),
          [t('notes')]: assignment.notes || ''
        };
      });

      // Convert to CSV format
      const headers = Object.keys(exportData[0] || {});
      const csvContent = [
        headers.join(','),
        ...exportData.map(row =>
          headers.map(header => {
            const value = row[header];
            const stringValue = String(value || '');
            return (stringValue.includes(',') || stringValue.includes('"'))
              ? `"${stringValue.replace(/"/g, '""')}"`
              : stringValue;
          }).join(',')
        )
      ].join('\n');

      // Create and download file
      const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' }); // Add BOM for Excel
      const link = document.createElement('a');

      if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `assignments_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (error) {
      console.error('Error exporting data:', error);
    } finally {
      setIsExporting(false);
    }
  };

  // Add function to update existing assignments with quality-based deductions
  const updateExistingAssignments = async () => {
    try {
      const assignmentsToUpdate = [];
      
      for (const assignment of assignments) {
        const room = rooms.find(r => r.room_number === assignment.room_id);
        if (room) {
          let newDeduction = 800; // Default for quality 1
          if (room.room_quality === 2) {
            newDeduction = 1200;
          } else if (room.room_quality >= 3) { // Covers quality 3, 4, 5
            newDeduction = 1800;
          }
          
          if (assignment.monthly_deduction !== newDeduction) {
            assignmentsToUpdate.push({
              id: assignment.id,
              monthly_deduction: newDeduction
            });
          }
        }
      }
      
      // Update assignments with new deductions
      for (const update of assignmentsToUpdate) {
        await Assignment.update(update.id, { monthly_deduction: update.monthly_deduction });
      }
      
      if (assignmentsToUpdate.length > 0) {
        loadData(); // Reload data to show updated deductions
      }
    } catch (error) {
      console.error('Error updating assignments:', error);
    }
  };

  // Run the update when component mounts and data is loaded
  useEffect(() => {
    // Only attempt to update if data has been loaded and is not empty
    if (!isLoading && assignments.length > 0 && rooms.length > 0) {
      updateExistingAssignments();
    }
  }, [isLoading, assignments.length, rooms.length]); // Dependencies to re-run when data is available

  const handleImportData = async (data) => {
    try {
      const createdAssignments = [];
      for (const assignmentData of data) {
        try {
          // Validate employee and room exist
          const employee = employees.find(e => e.employee_id === assignmentData.employee_id);
          const room = rooms.find(r => r.room_number === assignmentData.room_id);
          
          if (employee && room) {
            // Check for existing active assignment
            const existingAssignment = assignments.find(a => 
              a.employee_id === assignmentData.employee_id && a.status === 'active'
            );
            
            if (!existingAssignment) {
              const created = await Assignment.create(assignmentData);
              createdAssignments.push(created);
              
              // Update employee status
              await Employee.update(employee.id, { housing_status: 'assigned' });
            } else {
                console.warn(`Skipping import for employee ${assignmentData.employee_id}: already has an active assignment.`);
            }
          } else {
              console.warn(`Skipping import for assignment: Employee ${assignmentData.employee_id} or Room ${assignmentData.room_id} not found.`);
          }
        } catch (error) {
          console.error(`Error creating assignment for ${assignmentData.employee_id}:`, error);
        }
      }
      
      if (createdAssignments.length > 0) {
        await loadData();
        alert(`Successfully imported ${createdAssignments.length} assignments.`);
      } else {
        alert('No new assignments were imported.');
      }
    } catch (error) {
      console.error('Error importing assignments:', error);
      alert('Error importing assignments. Please try again.');
    }
  };

  const getAssignmentTemplate = () => [
    {
      employee_id: "EMP001",
      room_id: "A101",
      assignment_date: "2024-01-15",
      move_in_date: "2024-01-15",
      monthly_deduction: 1200,
      assignment_type: "manual",
      status: "active",
      assigned_by: "Administrator",
      notes: "Sample assignment"
    }
  ];

  const stats = getStats();

  return (
    <div className="p-4 md:p-6 w-full">
      <div className="max-w-7xl mx-auto space-y-8 w-full">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
        >
          <div>
            <h1 className={`text-3xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'} mb-2`}>{t('roomAssignments')}</h1>
            <p className={isDarkMode ? 'text-slate-400' : 'text-slate-600'}>{t('manageEmployeeRooms')}</p>
          </div>
          {userRole === 'administrator' && (
            <div className="flex gap-3">
              <Button
                onClick={() => setShowImporter(true)}
                variant="outline"
                className="border-green-300 text-green-700 hover:bg-green-50"
              >
                <Upload className="w-4 h-4 mr-2" />
                Import Excel
              </Button>
              <Button
                onClick={handleExportToExcel}
                disabled={isExporting}
                variant="outline"
                className="border-green-300 text-green-700 hover:bg-green-50"
              >
                <Download className="w-4 h-4 mr-2" />
                {isExporting ? t('exporting') : t('exportToExcel')}
              </Button>
              <Button
                onClick={() => setShowAutoAssign(true)}
                className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 shadow-lg"
              >
                <Zap className="w-4 h-4 mr-2" />
                {t('autoAssign')}
              </Button>
              <Button
                onClick={() => setShowForm(true)}
                className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 shadow-lg"
              >
                <Plus className="w-4 h-4 mr-2" />
                {t('manualAssignment')}
              </Button>
            </div>
          )}
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className={`${isDarkMode ? 'bg-slate-800/90 border border-slate-700' : 'bg-white/80 border-0'} backdrop-blur-sm shadow-xl`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 ${isDarkMode ? 'bg-slate-700' : 'bg-blue-100'} rounded-xl`}>
                    <UserCheck className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{stats.totalAssignments}</p>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{t('totalAssignments')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className={`${isDarkMode ? 'bg-slate-800/90 border border-slate-700' : 'bg-white/80 border-0'} backdrop-blur-sm shadow-xl`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 ${isDarkMode ? 'bg-slate-700' : 'bg-green-100'} rounded-xl`}>
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{stats.activeAssignments}</p>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{t('active')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card className={`${isDarkMode ? 'bg-slate-800/90 border border-slate-700' : 'bg-white/80 border-0'} backdrop-blur-sm shadow-xl`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 ${isDarkMode ? 'bg-slate-700' : 'bg-yellow-100'} rounded-xl`}>
                    <Clock className="w-6 h-6 text-yellow-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{stats.pendingAssignments}</p>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{t('pending')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <Card className={`${isDarkMode ? 'bg-slate-800/90 border border-slate-700' : 'bg-white/80 border-0'} backdrop-blur-sm shadow-xl`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 ${isDarkMode ? 'bg-slate-700' : 'bg-slate-100'} rounded-xl`}>
                    <XCircle className="w-6 h-6 text-slate-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{stats.completedAssignments}</p>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{t('completed')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Search */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col md:flex-row gap-4 items-center justify-between w-full"
        >
          <div className="flex-1 max-w-md w-full">
            <div className="relative">
              <Search className="absolute start-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <Input
                placeholder={t('searchAssignments')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`ps-10 backdrop-blur-sm shadow-lg w-full ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white/80 border-0'}`}
              />
            </div>
          </div>
        </motion.div>

        {/* Assignment Filters */}
        <AssignmentFilters filters={filters} onFiltersChange={setFilters} />

        {/* Assignment Form Modal */}
        <AnimatePresence>
          {showForm && userRole === 'administrator' && (
            <AssignmentForm
              assignment={editingAssignment}
              employees={employees}
              rooms={rooms}
              assignments={assignments}
              onSubmit={handleSubmit}
              onCancel={() => {
                setShowForm(false);
                setEditingAssignment(null);
              }}
            />
          )}
        </AnimatePresence>

        {/* Auto Assignment Modal */}
        <AnimatePresence>
          {showAutoAssign && userRole === 'administrator' && (
            <AutoAssignmentModal
              employees={employees}
              rooms={rooms}
              assignments={assignments}
              onClose={() => setShowAutoAssign(false)}
              onComplete={loadData}
            />
          )}
        </AnimatePresence>

        {/* Excel Importer Modal */}
        <ExcelImporter
          isOpen={showImporter}
          onClose={() => setShowImporter(false)}
          onImport={handleImportData}
          entityName="Assignment"
          jsonSchema={{
            type: "object",
            properties: {
              employee_id: { type: "string" },
              room_id: { type: "string" },
              assignment_date: { type: "string", format: "date" },
              move_in_date: { type: "string", format: "date" },
              move_out_date: { type: "string", format: "date" },
              monthly_deduction: { type: "number" },
              assignment_type: { type: "string", enum: ["automatic", "manual", "reassignment"] },
              status: { type: "string", enum: ["active", "pending", "completed", "cancelled"] },
              assigned_by: { type: "string" },
              notes: { type: "string" }
            },
            required: ["employee_id", "room_id", "assignment_date", "monthly_deduction", "assignment_type"]
          }}
          templateData={getAssignmentTemplate()}
        />

        {/* Assignments Display */}
        <AssignmentGrid
          assignments={filteredAssignments}
          employees={employees}
          rooms={rooms}
          isLoading={isLoading}
          onEdit={handleEdit}
          onDelete={handleDelete}
          userRole={userRole}
        />
      </div>
    </div>
  );
}
