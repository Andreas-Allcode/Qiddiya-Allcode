
import React, { useState, useEffect } from "react";
import { Deduction, Employee, User, Assignment, Room } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ExcelImporter from "../components/shared/ExcelImporter";
import {
  Calculator,
  RefreshCw,
  Search,
  DollarSign,
  Clock,
  CheckCircle,
  Download,
  Upload
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import DeductionGrid from "../components/deductions/DeductionGrid";
import DeductionFilters from "../components/deductions/DeductionFilters";
import { useLanguage } from "@/components/LanguageProvider";
import { useDarkMode } from "@/components/DarkModeProvider";
import { useTranslations } from "@/components/translations";

export default function Deductions() {
  const { language } = useLanguage();
  const { t } = useTranslations(language);
  const { isDarkMode } = useDarkMode();

  const [deductions, setDeductions] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [filteredDeductions, setFilteredDeductions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [userRole, setUserRole] = useState(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [showImporter, setShowImporter] = useState(false);
  const [filters, setFilters] = useState({
    status: "all",
    month: "all"
  });
  
  const [syncMonth, setSyncMonth] = useState(() => {
    const today = new Date();
    return `${today.getFullYear()}-${(today.getMonth() + 1).toString().padStart(2, '0')}`;
  });

  // Helper function to parse date strings as UTC Date objects
  const parseAsUTCDate = (dateString) => {
    if (!dateString) return null;
    const parts = dateString.split('-').map(Number);
    return new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  };

  const loadInitialData = async () => {
    setIsLoading(true);
    try {
      const user = await User.me();
      setUserRole(user?.app_role || null);
      await loadData();
    } catch (error) {
      console.error('Error loading initial data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [deductions, searchTerm, filters, employees]);

  const loadData = async () => {
    try {
      const [deductionsData, employeesData, roomsData] = await Promise.all([
        Deduction.list('-created_date'),
        Employee.list(),
        Room.list()
      ]);
      setDeductions(deductionsData);
      setEmployees(employeesData);
      setRooms(roomsData);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const applyFilters = () => {
    let filtered = deductions;

    if (searchTerm) {
      filtered = filtered.filter(deduction => {
        const employee = employees.find(e => e.employee_id === deduction.employee_id);
        return (
          employee?.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          employee?.employee_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
          deduction.description?.toLowerCase().includes(searchTerm.toLowerCase())
        );
      });
    }

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== "all") {
        if (key === "month") {
          const [filterYear, filterMonth] = value.split('-').map(Number);
          filtered = filtered.filter(ded => {
            if (!ded.deduction_month) return false;
            // Get the year and month (1-indexed) from the deduction data
            const [dedYear, dedMonth] = ded.deduction_month.split('-').map(Number);
            // Compare 1-indexed month from data with 1-indexed month from filter
            return dedYear === filterYear && dedMonth === filterMonth;
          });
        } else {
          filtered = filtered.filter(ded => ded[key] === value);
        }
      }
    });

    setFilteredDeductions(filtered);
  };

  const handleDelete = async (deduction) => {
    if (window.confirm(`Are you sure you want to delete this deduction for ${deduction.amount} SAR?`)) {
      try {
        await Deduction.delete(deduction.id);
        loadData();
      } catch (error) {
        console.error('Error deleting deduction:', error);
        alert('Error deleting deduction. Please try again.');
      }
    }
  };

  const handleSyncDeductions = async () => {
    setIsSyncing(true);
    try {
      const [year, month] = syncMonth.split('-').map(Number);
      const currentYear = year;
      const currentMonthIndex = month - 1;

      const startOfMonth = new Date(Date.UTC(currentYear, currentMonthIndex, 1));
      const endOfMonth = new Date(Date.UTC(currentYear, currentMonthIndex + 1, 0));

      const [allEmployees, allRooms, allAssignments, allDeductionsRaw] = await Promise.all([
        Employee.list(),
        Room.list(),
        Assignment.filter({ status: 'active' }),
        Deduction.list() // Get all deductions to check for duplicates
      ]);

      // First, clean up any duplicate deductions for the sync month
      const monthDeductions = allDeductionsRaw.filter(d => {
        if (!d.deduction_month) return false;
        const dedMonthYear = d.deduction_month.substring(0, 7);
        return dedMonthYear === syncMonth && d.deduction_type === 'housing';
      });

      // Group deductions by employee_id for the sync month
      const deductionsByEmployee = {};
      monthDeductions.forEach(deduction => {
        if (!deductionsByEmployee[deduction.employee_id]) {
          deductionsByEmployee[deduction.employee_id] = [];
        }
        deductionsByEmployee[deduction.employee_id].push(deduction);
      });

      // For each employee, keep only the most recent deduction and delete the rest
      const duplicateDeletePromises = [];
      Object.keys(deductionsByEmployee).forEach(employeeId => {
        const employeeDeductions = deductionsByEmployee[employeeId];
        if (employeeDeductions.length > 1) {
          // Sort by created_date descending (most recent first)
          employeeDeductions.sort((a, b) => {
            const dateA = new Date(a.created_date);
            const dateB = new Date(b.created_date);
            // Handle invalid dates by pushing them to the end or start
            if (isNaN(dateA.getTime())) return 1;
            if (isNaN(dateB.getTime())) return -1;
            return dateB.getTime() - dateA.getTime();
          });
          
          // Delete all except the first (most recent) one
          const deductionsToDelete = employeeDeductions.slice(1);
          deductionsToDelete.forEach(ded => {
            duplicateDeletePromises.push(Deduction.delete(ded.id));
          });
        }
      });

      // Execute duplicate deletion
      if (duplicateDeletePromises.length > 0) {
        await Promise.all(duplicateDeletePromises);
        console.log(`Cleaned up ${duplicateDeletePromises.length} duplicate deductions`);
      }

      // Now proceed with the regular sync logic
      const employeeMap = new Map(allEmployees.map(e => [e.id, e])); // Use UUID id instead of employee_id
      const employeesWithNewDeductions = new Set();
      const newDeductions = [];

      // First pass: determine which employees will have new deductions
      for (const assignment of allAssignments) {
        const employee = employeeMap.get(assignment.employee_id); // assignment.employee_id is now UUID
        if (!employee) continue;

        const room = allRooms.find(r => r.id === assignment.room_id); // assignment.room_id is now UUID
        if (!room) continue;

        const checkInDate = parseAsUTCDate(employee.check_in_date);
        const moveOutDate = parseAsUTCDate(assignment.move_out_date);

        if (!checkInDate) continue;
        if (checkInDate > endOfMonth) continue;
        if (moveOutDate && moveOutDate < startOfMonth) continue;

        employeesWithNewDeductions.add(assignment.employee_id);
      }

      // Get fresh deductions after cleanup
      const remainingDeductions = await Deduction.filter({ deduction_month: syncMonth });
      
      // Delete existing housing deductions ONLY for employees who will have new deductions created
      const deletePromises = remainingDeductions
        .filter(d => {
          if (!d.deduction_month) return false;
          const dedMonthYear = d.deduction_month.substring(0, 7);
          return (
            d.deduction_type === 'housing' && 
            dedMonthYear === syncMonth &&
            employeesWithNewDeductions.has(d.employee_id)
          );
        })
        .map(d => Deduction.delete(d.id));
      
      await Promise.all(deletePromises);

      // Get existing deductions for this month to prevent duplicates
      const existingDeductions = await Deduction.filter({ deduction_month: `${currentYear}-${(currentMonthIndex + 1).toString().padStart(2, '0')}-01` });
      const existingDeductionKeys = new Set(
        existingDeductions
          .filter(d => d.deduction_type === 'housing')
          .map(d => `${d.employee_id}-${d.description?.match(/Room (\w+)/)?.[1] || ''}`)
      );

      // Second pass: create new deductions
      for (const assignment of allAssignments) {
        const employee = employeeMap.get(assignment.employee_id); // assignment.employee_id is now UUID
        if (!employee) continue;

        const room = allRooms.find(r => r.id === assignment.room_id); // assignment.room_id is now UUID
        if (!room) continue;

        // Check for duplicate deduction (same employee + room + month)
        const deductionKey = `${employee.id}-${room.room_number}`;
        if (existingDeductionKeys.has(deductionKey)) {
          console.log(`Skipping duplicate deduction for employee ${employee.employee_id} in room ${room.room_number}`);
          continue;
        }

        const checkInDate = parseAsUTCDate(employee.check_in_date);
        const moveOutDate = parseAsUTCDate(assignment.move_out_date);

        if (!checkInDate) {
          console.warn(`Employee ${employee.employee_id} has no check_in_date. Skipping deduction creation.`);
          continue;
        }

        if (checkInDate > endOfMonth) continue;
        if (moveOutDate && moveOutDate < startOfMonth) continue;

        let monthlyAmount = 800, dailyRate = 27;
        if (room.room_quality === 2) { monthlyAmount = 1200; dailyRate = 40; }
        if (room.room_quality === 3) { monthlyAmount = 1800; dailyRate = 60; }

        let finalDeductionAmount = 0;
        let description = '';

        const isFirstMonth = checkInDate.getUTCFullYear() === currentYear && checkInDate.getUTCMonth() === currentMonthIndex;
        const isLastMonth = moveOutDate && moveOutDate.getUTCFullYear() === currentYear && moveOutDate.getUTCMonth() === currentMonthIndex;

        if (isFirstMonth) {
          let freeDays = 0;

          if (employee.free_days !== null && employee.free_days !== undefined && employee.free_days > 0) {
            freeDays = employee.free_days;
          } else {
            if (employee.nationality !== 'Saudi') {
              freeDays = 27;
            } else if (employee.city !== 'Riyadh') {
              freeDays = 21;
            } else {
              freeDays = 0;
            }
          }

          const daysInMonth = new Date(Date.UTC(currentYear, currentMonthIndex + 1, 0)).getUTCDate();
          const daysOccupied = daysInMonth - checkInDate.getUTCDate() + 1;
          const billableDays = Math.max(0, daysOccupied - freeDays);

          finalDeductionAmount = dailyRate * billableDays;
          description = `Prorated First Month Housing - Room ${room.room_number} (${billableDays} billable days)`;

        } else if (isLastMonth) {
          const billableDays = moveOutDate.getUTCDate();
          finalDeductionAmount = dailyRate * billableDays;
          description = `Prorated Final Month Housing - Room ${room.room_number} (${billableDays} days)`;

        } else {
          if (checkInDate < startOfMonth && (!moveOutDate || moveOutDate >= endOfMonth)) {
            finalDeductionAmount = monthlyAmount;
            description = `Monthly Housing Deduction - Room ${room.room_number}`;
          }
        }

        if (finalDeductionAmount > 0) {
          newDeductions.push({
            employee_id: employee.id, // Use employee UUID for deduction
            deduction_type: 'housing',
            amount: parseFloat(finalDeductionAmount.toFixed(2)),
            deduction_month: `${currentYear}-${(currentMonthIndex + 1).toString().padStart(2, '0')}-01`,
            description: description,
            status: 'pending'
          });
        }
      }

      if (newDeductions.length > 0) {
        await Deduction.bulkCreate(newDeductions);
      }

      await loadData();
    } catch (error) {
      console.error("Error syncing deductions:", error);
      alert(`An error occurred while syncing deductions: ${error.message}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleImportData = async (data) => {
    try {
      const createdDeductions = [];
      for (const deductionData of data) {
        try {
          const employee = employees.find(e => e.employee_id === deductionData.employee_id);

          if (employee) {
            const deductionToCreate = {
              ...deductionData,
              amount: parseFloat(deductionData.amount),
              deduction_month: deductionData.deduction_month.length === 7 ? `${deductionData.deduction_month}-01` : deductionData.deduction_month,
              processed_date: deductionData.processed_date || null
            };
            const created = await Deduction.create(deductionToCreate);
            createdDeductions.push(created);
          } else {
            console.warn(`Skipping deduction for unknown employee_id: ${deductionData.employee_id}`);
          }
        } catch (error) {
          console.error(`Error creating deduction for employee ${deductionData.employee_id}:`, error);
        }
      }

      if (createdDeductions.length > 0) {
        await loadData();
        alert(t('successfullyImportedDeductions', { count: createdDeductions.length }));
      } else {
        alert(t('noNewDeductionsImported'));
      }
    } catch (error) {
      console.error('Error importing deductions:', error);
      alert(t('errorImportingDeductions'));
    } finally {
      setShowImporter(false);
    }
  };

  const getDeductionTemplate = () => [
    {
      employee_id: "EMP001",
      deduction_type: "housing",
      amount: 1200.00,
      deduction_month: "2024-01-01",
      description: "Monthly housing deduction",
      status: "pending",
      processed_date: "",
      notes: "Sample deduction"
    }
  ];

  const getStats = () => {
    const totalDeductions = deductions.length;
    const pendingDeductions = deductions.filter(d => d.status === 'pending').length;
    const processedDeductions = deductions.filter(d => d.status === 'processed').length;
    const totalAmount = deductions.reduce((sum, d) => sum + d.amount, 0);

    return { totalDeductions, pendingDeductions, processedDeductions, totalAmount };
  };

  const handleExportToExcel = () => {
    setIsExporting(true);
    try {
      const formatYYYYMMDDToLocale = (dateString) => {
        if (!dateString) return 'N/A';
        const parts = dateString.split('-').map(Number);
        // Date.UTC(year, monthIndex, day)
        const localDate = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
        return localDate.toLocaleDateString(language);
      };

      const exportData = deductions.map(deduction => {
        const employee = employees.find(e => e.employee_id === deduction.employee_id);
        return {
          [t('employeeId')]: employee?.employee_id || deduction.employee_id,
          [t('fullName')]: employee?.full_name || 'N/A',
          [t('deductionType')]: t(deduction.deduction_type),
          [t('amount')]: deduction.amount,
          [t('deductionMonth')]: formatYYYYMMDDToLocale(deduction.deduction_month),
          [t('description')]: deduction.description || '',
          [t('status')]: t(deduction.status),
          [t('processedDate')]: formatYYYYMMDDToLocale(deduction.processed_date)
        };
      });

      const headers = Object.keys(exportData[0] || {});
      const csvContent = [
        headers.join(','),
        ...exportData.map(row =>
          headers.map(header => {
            const value = row[header];
            const stringValue = String(value || '');
            return `"${stringValue.replace(/"/g, '""')}"`;
          }).join(',')
        )
      ].join('\n');

      const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `deductions_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error exporting data:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const stats = getStats();

  return (
    <div className="p-4 md:p-6 w-full">
      <div className="max-w-7xl mx-auto space-y-8 w-full">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
        >
          <div>
            <h1 className={`text-3xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'} mb-2`}>{t('salaryDeductions')}</h1>
            <p className={isDarkMode ? 'text-slate-400' : 'text-slate-600'}>{t('manageMonthlyDeductions')}</p>
          </div>
          {userRole === 'administrator' && (
            <div className="flex gap-3">
              <Button
                onClick={() => setShowImporter(true)}
                variant="outline"
                className={`border-green-300 ${isDarkMode ? 'text-green-300 hover:bg-green-900/50' : 'text-green-700 hover:bg-green-50'}`}
              >
                <Upload className="w-4 h-4 mr-2" />
                {t('importExcel')}
              </Button>
              <Button
                onClick={handleExportToExcel}
                disabled={isExporting}
                variant="outline"
                className={`border-green-300 ${isDarkMode ? 'text-green-300 hover:bg-green-900/50' : 'text-green-700 hover:bg-green-50'}`}
              >
                <Download className="w-4 h-4 mr-2" />
                {isExporting ? t('exporting') : t('exportToExcel')}
              </Button>
              <Button
                onClick={handleSyncDeductions}
                disabled={isSyncing}
                className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 shadow-lg"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${isSyncing ? 'animate-spin' : ''}`} />
                {isSyncing ? t('syncing') : t('syncDeductions')}
              </Button>
            </div>
          )}
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className={`${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/80 border-0'} backdrop-blur-sm shadow-xl`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 ${isDarkMode ? 'bg-slate-700' : 'bg-blue-100'} rounded-xl`}>
                    <Calculator className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{stats.totalDeductions}</p>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{t('totalDeductions')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className={`${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/80 border-0'} backdrop-blur-sm shadow-xl`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 ${isDarkMode ? 'bg-slate-700' : 'bg-yellow-100'} rounded-xl`}>
                    <Clock className="w-6 h-6 text-yellow-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{stats.pendingDeductions}</p>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{t('pending')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card className={`${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/80 border-0'} backdrop-blur-sm shadow-xl`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 ${isDarkMode ? 'bg-slate-700' : 'bg-green-100'} rounded-xl`}>
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{stats.processedDeductions}</p>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{t('processed')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <Card className={`${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/80 border-0'} backdrop-blur-sm shadow-xl`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 ${isDarkMode ? 'bg-slate-700' : 'bg-purple-100'} rounded-xl`}>
                    <DollarSign className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{stats.totalAmount.toFixed(2)}</p>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{t('totalAmount')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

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
                placeholder={t('searchDeductions')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`ps-10 backdrop-blur-sm shadow-lg w-full ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white/80 border-0'}`}
              />
            </div>
          </div>
        </motion.div>

        <DeductionFilters filters={filters} onFiltersChange={setFilters} />

        <DeductionGrid
          deductions={filteredDeductions}
          employees={employees}
          rooms={rooms}
          isLoading={isLoading}
          onEdit={() => { }}
          onDelete={handleDelete}
          userRole={userRole}
        />
      </div>

      <AnimatePresence>
        {showImporter && (
          <ExcelImporter
            isOpen={showImporter}
            onClose={() => setShowImporter(false)}
            onImport={handleImportData}
            entityName="Deduction"
            jsonSchema={{
              type: "object",
              properties: {
                employee_id: { type: "string" },
                deduction_type: { type: "string", enum: ["housing", "loan", "advance", "other"] },
                amount: { type: "number" },
                deduction_month: { type: "string", format: "date" },
                description: { type: "string" },
                status: { type: "string", enum: ["pending", "processed", "cancelled"] },
                processed_date: { type: "string", format: "date", optional: true },
                notes: { type: "string", optional: true }
              },
              required: ["employee_id", "deduction_type", "amount", "deduction_month"]
            }}
            templateData={getDeductionTemplate()}
            t={t}
            isDarkMode={isDarkMode}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
