
import React, { useState, useEffect } from "react";
import { Employee, User, Assignment } from "@/api/entities"; // Import User and Assignment
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ExcelImporter from "../components/shared/ExcelImporter"; // Added ExcelImporter import
import { 
  Users, 
  Plus, 
  Search, 
  Filter, 
  UserCheck,
  Clock,
  AlertCircle,
  Download, // Added Download icon
  Upload, // Added Upload icon
  RefreshCw // Add RefreshCw import
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import EmployeeGrid from "../components/employees/EmployeeGrid";
import EmployeeForm from "../components/employees/EmployeeForm";
import EmployeeFilters from "../components/employees/EmployeeFilters";
import { useLanguage } from "@/components/LanguageProvider";
import { useDarkMode } from "@/components/DarkModeProvider";
import { useTranslations } from "@/components/translations";

export default function Employees() {
  const { language } = useLanguage();
  const { t } = useTranslations(language);
  const { isDarkMode } = useDarkMode();

  const [employees, setEmployees] = useState([]);
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [userRole, setUserRole] = useState(null); // Add state for role
  const [isExporting, setIsExporting] = useState(false); // New state for export loading
  const [filters, setFilters] = useState({
    housing_status: "all",
    job_grade: "all",
    gender: "all",
    department: "all"
  });
  const [showImporter, setShowImporter] = useState(false); // New state for importer visibility
  const [isFixing, setIsFixing] = useState(false); // Add state for fixing

  useEffect(() => {
    const checkRoleAndLoad = async () => {
      setIsLoading(true);
      try {
        const user = await User.me();
        setUserRole(user?.app_role || null);
        const data = await Employee.list('-created_date');
        setEmployees(data);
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
  }, [employees, searchTerm, filters]);

  const loadEmployees = async () => {
    // This is now called inside checkRoleAndLoad
  };

  const applyFilters = () => {
    let filtered = employees;

    if (searchTerm) {
      filtered = filtered.filter(emp => 
        emp.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.employee_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.department.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== "all") {
        filtered = filtered.filter(emp => emp[key] === value);
      }
    });

    setFilteredEmployees(filtered);
  };

  const handleSubmit = async (employeeData) => {
    try {
      if (editingEmployee) {
        await Employee.update(editingEmployee.id, employeeData);
      } else {
        await Employee.create(employeeData);
      }
      setShowForm(false);
      setEditingEmployee(null);
      const data = await Employee.list('-created_date'); // Refetch
      setEmployees(data);
    } catch (error) {
      console.error('Error saving employee:', error);
    }
  };

  const handleEdit = (employee) => {
    setEditingEmployee(employee);
    setShowForm(true);
  };

  const handleDelete = async (employee) => {
    if (window.confirm(t('confirmDeleteEmployee', { name: employee.full_name, id: employee.employee_id }))) {
      try {
        await Employee.delete(employee.id);
        const data = await Employee.list('-created_date'); // Reload data after deletion
        setEmployees(data);
      } catch (error) {
        console.error('Error deleting employee:', error);
        alert(t('errorDeletingEmployee'));
      }
    }
  };

  const handleApproveEmployee = async (employee) => {
    try {
      await Employee.update(employee.id, { 
        status: 'active',
        housing_status: 'pending' // Set to pending so they can be assigned housing
      });
      const data = await Employee.list('-created_date');
      setEmployees(data);
      alert(`Employee ${employee.full_name} has been approved and is now active.`);
    } catch (error) {
      console.error('Error approving employee:', error);
      alert('Error approving employee. Please try again.');
    }
  };

  const handleRejectEmployee = async (employee) => {
    if (window.confirm(`Are you sure you want to reject ${employee.full_name}? This will delete their record.`)) {
      try {
        await Employee.delete(employee.id);
        const data = await Employee.list('-created_date');
        setEmployees(data);
        alert(`Employee ${employee.full_name} has been rejected and removed.`);
      } catch (error) {
        console.error('Error rejecting employee:', error);
        alert('Error rejecting employee. Please try again.');
      }
    }
  };

  const getStats = () => {
    const totalEmployees = employees.length;
    const newEmployees = employees.filter(e => e.status === 'new').length;
    const assignedEmployees = employees.filter(e => e.housing_status === 'assigned' && e.status !== 'new').length;
    const pendingEmployees = employees.filter(e => e.housing_status === 'pending' && e.status !== 'new').length;
    const notRequiredEmployees = employees.filter(e => e.housing_status === 'not_required' && e.status !== 'new').length;
    
    return { totalEmployees, newEmployees, assignedEmployees, pendingEmployees, notRequiredEmployees };
  };

  const handleExportToExcel = () => {
    setIsExporting(true);
    
    try {
      // Prepare data for export
      const exportData = employees.map(emp => ({
        [t('employeeId')]: emp.employee_id,
        [t('fullName')]: emp.full_name,
        [t('jobGrade')]: t(emp.job_grade), // Translate job_grade
        [t('nationality')]: emp.nationality,
        [t('gender')]: t(emp.gender), // Translate gender
        [t('department')]: t(emp.department), // Translate department
        [t('contactNumber')]: emp.contact_number || '',
        [t('emailAddress')]: emp.email || '',
        [t('hireDate')]: emp.hire_date,
        [t('housingStatus')]: t(emp.housing_status), // Translate housing_status
        [t('priorityScore')]: emp.priority_score,
        [t('created_date')]: emp.created_date ? new Date(emp.created_date).toLocaleDateString() : ''
      }));

      // Convert to CSV format
      const headers = Object.keys(exportData[0] || {});
      const csvContent = [
        headers.join(','),
        ...exportData.map(row => 
          headers.map(header => {
            const value = row[header];
            const stringValue = String(value || ''); // Ensure value is a string, handle null/undefined
            // Escape commas, quotes, newlines, and carriage returns in values
            return (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n') || stringValue.includes('\r'))
              ? `"${stringValue.replace(/"/g, '""')}"` // Double quotes inside string
              : stringValue;
          }).join(',')
        )
      ].join('\n');

      // Create and download file
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      
      if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `employees_${new Date().toISOString().split('T')[0]}.csv`);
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

  const handleFixDataInconsistencies = async () => {
    setIsFixing(true);
    try {
      // Get all current assignments and employees
      const allAssignments = await Assignment.filter({ status: 'active' });
      const assignedEmployeeIds = new Set(allAssignments.map(a => a.employee_id));
      
      const employeesToFix = [];
      
      // Find employees with wrong housing status
      for (const employee of employees) {
        // Ensure employee_id is treated as a string for comparison with Set
        const hasActiveAssignment = assignedEmployeeIds.has(String(employee.employee_id));
        
        if (employee.housing_status === 'assigned' && !hasActiveAssignment) {
          // Employee shows as assigned but has no active assignment
          employeesToFix.push({
            employee,
            currentStatus: 'assigned',
            correctStatus: 'pending',
            issue: t('showsAssignedNoActiveAssignment')
          });
        } else if (employee.housing_status === 'pending' && hasActiveAssignment) {
          // Employee shows as pending but has an active assignment
          employeesToFix.push({
            employee,
            currentStatus: 'pending',
            correctStatus: 'assigned',
            issue: t('showsPendingActiveAssignment')
          });
        }
      }
      
      if (employeesToFix.length === 0) {
        alert(t('noDataInconsistenciesFound'));
        return;
      }
      
      // Show confirmation dialog with details
      const confirmMessage = `${t('foundDataInconsistencies', { count: employeesToFix.length })}:\n\n` +
        employeesToFix.map(fix => 
          `• ${fix.employee.full_name} (${fix.employee.employee_id}): ${fix.issue}`
        ).join('\n') +
        `\n\n${t('confirmFixInconsistencies')}`;
      
      if (window.confirm(confirmMessage)) {
        // Fix each employee's status
        const fixPromises = employeesToFix.map(fix => 
          Employee.update(fix.employee.id, { housing_status: fix.correctStatus })
        );
        
        await Promise.all(fixPromises);
        
        // Reload data to reflect changes
        const data = await Employee.list('-created_date');
        setEmployees(data);
        
        alert(t('successfullyFixedDataInconsistencies', { count: employeesToFix.length }));
      }
    } catch (error) {
      console.error('Error fixing data inconsistencies:', error);
      alert(t('errorFixingDataInconsistencies'));
    } finally {
      setIsFixing(false);
    }
  };

  const handleImportData = async (data) => {
    try {
      const createdEmployees = [];
      for (const employeeData of data) {
        try {
          // Check for duplicate employee IDs
          const existingEmployee = employees.find(e => e.employee_id === employeeData.employee_id);
          if (!existingEmployee) {
            const created = await Employee.create(employeeData);
            createdEmployees.push(created);
          }
        } catch (error) {
          console.error(`Error creating employee ${employeeData.employee_id}:`, error);
        }
      }
      
      if (createdEmployees.length > 0) {
        const data = await Employee.list('-created_date');
        setEmployees(data);
        alert(t('importedSuccessfully', { count: createdEmployees.length }));
      } else {
        alert(t('noNewEmployeesImported'));
      }
    } catch (error) {
      console.error('Error importing employees:', error);
      alert(t('errorImportingEmployees'));
    }
  };

  const getEmployeeTemplate = () => [
    {
      employee_id: "EMP001",
      full_name: "John Doe",
      job_grade: "grade_5",
      nationality: "Saudi",
      city: "Riyadh",
      gender: "male",
      department: "IT",
      contact_number: "+966501234567",
      email: "john.doe@company.com",
      hire_date: "2024-01-15",
      housing_status: "pending",
      priority_score: 85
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
            <h1 className={`text-3xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'} mb-2`}>{t('employeeManagement')}</h1>
            <p className={isDarkMode ? 'text-slate-400' : 'text-slate-600'}>{t('manageAllStaff')}</p>
          </div>
          {userRole === 'administrator' && (
            <div className="flex gap-3">
              <Button
                onClick={handleFixDataInconsistencies}
                disabled={isFixing}
                variant="outline"
                className={`border-blue-300 text-blue-700 hover:bg-blue-50 ${isDarkMode ? 'dark:border-blue-700 dark:text-blue-300 dark:hover:bg-blue-900/50' : ''}`}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${isFixing ? 'animate-spin' : ''}`} />
                {isFixing ? t('fixing') : t('fixDataIssues')}
              </Button>
              <Button
                onClick={() => setShowImporter(true)}
                variant="outline"
                className={`border-green-300 text-green-700 hover:bg-green-50 ${isDarkMode ? 'dark:border-green-700 dark:text-green-300 dark:hover:bg-green-900/50' : ''}`}
              >
                <Upload className="w-4 h-4 mr-2" />
                {t('importExcel')}
              </Button>
              <Button 
                onClick={handleExportToExcel}
                disabled={isExporting}
                variant="outline"
                className={`border-green-300 text-green-700 hover:bg-green-50 ${isDarkMode ? 'dark:border-green-700 dark:text-green-300 dark:hover:bg-green-900/50' : ''}`}
              >
                <Download className="w-4 h-4 mr-2" />
                {isExporting ? t('exporting') : t('exportToExcel')}
              </Button>
              <Button 
                onClick={() => setShowForm(true)}
                className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 shadow-lg"
              >
                <Plus className="w-4 h-4 mr-2" />
                {t('addEmployee')}
              </Button>
            </div>
          )}
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className={`${isDarkMode ? 'bg-slate-800/90 border border-slate-700' : 'bg-white/80 border-0'} backdrop-blur-sm shadow-xl`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 ${isDarkMode ? 'bg-slate-700' : 'bg-blue-100'} rounded-xl`}>
                    <Users className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{stats.totalEmployees}</p>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>Total</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className={`${isDarkMode ? 'bg-slate-800/90 border border-slate-700' : 'bg-white/80 border-0'} backdrop-blur-sm shadow-xl`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 ${isDarkMode ? 'bg-slate-700' : 'bg-orange-100'} rounded-xl`}>
                    <AlertCircle className="w-6 h-6 text-orange-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{stats.newEmployees}</p>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>New</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card className={`${isDarkMode ? 'bg-slate-800/90 border border-slate-700' : 'bg-white/80 border-0'} backdrop-blur-sm shadow-xl`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 ${isDarkMode ? 'bg-slate-700' : 'bg-green-100'} rounded-xl`}>
                    <UserCheck className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{stats.assignedEmployees}</p>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>Assigned</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <Card className={`${isDarkMode ? 'bg-slate-800/90 border border-slate-700' : 'bg-white/80 border-0'} backdrop-blur-sm shadow-xl`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 ${isDarkMode ? 'bg-slate-700' : 'bg-yellow-100'} rounded-xl`}>
                    <Clock className="w-6 h-6 text-yellow-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{stats.pendingEmployees}</p>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>Pending</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
            <Card className={`${isDarkMode ? 'bg-slate-800/90 border border-slate-700' : 'bg-white/80 border-0'} backdrop-blur-sm shadow-xl`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 ${isDarkMode ? 'bg-slate-700' : 'bg-slate-100'} rounded-xl`}>
                    <AlertCircle className="w-6 h-6 text-slate-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{stats.notRequiredEmployees}</p>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>Not Required</p>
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
                placeholder={t('searchEmployees')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`ps-10 backdrop-blur-sm shadow-lg w-full ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white/80 border-0'}`}
              />
            </div>
          </div>
        </motion.div>

        <EmployeeFilters filters={filters} onFiltersChange={setFilters} />

        {/* Employee Form Modal */}
        <AnimatePresence>
          {showForm && userRole === 'administrator' && (
            <EmployeeForm
              employee={editingEmployee}
              onSubmit={handleSubmit}
              onCancel={() => {
                setShowForm(false);
                setEditingEmployee(null);
              }}
            />
          )}
        </AnimatePresence>

        <ExcelImporter
          isOpen={showImporter}
          onClose={() => setShowImporter(false)}
          onImport={handleImportData}
          entityName="Employee"
          jsonSchema={{
            type: "object",
            properties: {
              employee_id: { type: "string" },
              full_name: { type: "string" },
              job_grade: { type: "string", enum: ["grade_1", "grade_2", "grade_3", "grade_4", "grade_5", "grade_6", "grade_7", "grade_8", "grade_9", "grade_10"] },
              nationality: { type: "string" },
              city: { type: "string" },
              gender: { type: "string", enum: ["male", "female"] },
              department: { type: "string" },
              contact_number: { type: "string" },
              email: { type: "string", format: "email" },
              hire_date: { type: "string", format: "date" },
              housing_status: { type: "string", enum: ["assigned", "pending", "not_required"] },
              priority_score: { type: "integer" }
            },
            required: ["employee_id", "full_name", "job_grade", "nationality", "gender", "department", "hire_date"]
          }}
          templateData={getEmployeeTemplate()}
        />

        {/* Employees Display */}
        {isLoading ? (
          <div className={`flex items-center justify-center p-8 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
            <RefreshCw className="w-6 h-6 mr-2 animate-spin" /> {t('loadingEmployees')}...
          </div>
        ) : filteredEmployees.length === 0 && !searchTerm && filters.housing_status === 'all' && filters.job_grade === 'all' && filters.gender === 'all' && filters.department === 'all' ? (
          <p className={`text-center p-8 text-xl ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{t('noEmployeesYet')}</p>
        ) : filteredEmployees.length === 0 ? (
          <p className={`text-center p-8 text-xl ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{t('noMatchingEmployees')}</p>
        ) : (
          <EmployeeGrid 
            employees={filteredEmployees}
            isLoading={isLoading}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onApprove={handleApproveEmployee}
            onReject={handleRejectEmployee}
            userRole={userRole}
          />
        )}
      </div>
    </div>
  );
}
