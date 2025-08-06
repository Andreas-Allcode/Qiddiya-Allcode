
import React, { useState, useEffect } from "react";
import { MaintenanceRequest, User, Employee, Assignment } from "@/api/entities"; // Import User, Employee, and Assignment
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Wrench, 
  Plus, 
  Search, 
  Clock,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Download // Added Download icon
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import MaintenanceGrid from "../components/maintenance/MaintenanceGrid";
import MaintenanceForm from "../components/maintenance/MaintenanceForm";
import MaintenanceFilters from "../components/maintenance/MaintenanceFilters";
import { useLanguage } from "@/components/LanguageProvider";
import { useDarkMode } from "@/components/DarkModeProvider";
import { useTranslations } from "@/components/translations";

export default function Maintenance() {
  const { language } = useLanguage();
  const { t } = useTranslations(language);
  const { isDarkMode } = useDarkMode();

  const [requests, setRequests] = useState([]);
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingRequest, setEditingRequest] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [userRole, setUserRole] = useState(null);
  const [isExporting, setIsExporting] = useState(false); // New state for export loading
  const [filters, setFilters] = useState({
    status: "all",
    category: "all",
    priority: "all"
  });

  useEffect(() => {
    const checkRoleAndLoad = async () => {
      setIsLoading(true);
      try {
        const user = await User.me();
        setUserRole(user?.app_role || null);
        const data = await MaintenanceRequest.list('-created_date');
        setRequests(data);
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
  }, [requests, searchTerm, filters]);

  const loadRequests = async () => {
    const data = await MaintenanceRequest.list('-created_date');
    setRequests(data);
  };

  const applyFilters = () => {
    let filtered = requests;

    if (searchTerm) {
      filtered = filtered.filter(req => 
        (req.request_title?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (req.description?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (req.location?.toLowerCase() || '').includes(searchTerm.toLowerCase())
      );
    }

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== "all") {
        filtered = filtered.filter(req => req[key] === value);
      }
    });

    setFilteredRequests(filtered);
  };

  const handleSubmit = async (requestData) => {
    try {
      if (editingRequest) {
        await MaintenanceRequest.update(editingRequest.id, requestData);
      } else {
        const user = await User.me();
        // Find employee record by email to get the correct ID
        const employees = await Employee.list();
        const employee = employees.find(emp => emp.email === user.email);
        
        if (!employee) {
          alert('Employee record not found. Please contact administrator.');
          return;
        }
        
        // Check if employee has housing assignment
        const assignments = await Assignment.list();
        const hasHousing = assignments.some(assignment => 
          assignment.employee_id === employee.id && assignment.status === 'active'
        );
        
        if (!hasHousing) {
          alert('You must have an active housing assignment before submitting maintenance requests. Please contact administrator.');
          return;
        }
        
        const submissionData = {
          ...requestData,
          submitted_by: employee.id
        };
        await MaintenanceRequest.create(submissionData);
      }
      setShowForm(false);
      setEditingRequest(null);
      loadRequests();
    } catch (error) {
      console.error('Error saving maintenance request:', error);
    }
  };

  const handleEdit = (request) => {
    setEditingRequest(request);
    setShowForm(true);
  };

  const getStats = () => {
    const totalRequests = requests.length;
    const submittedRequests = requests.filter(r => r.status === 'submitted').length;
    const inProgressRequests = requests.filter(r => r.status === 'in_progress' || r.status === 'acknowledged').length;
    const completedRequests = requests.filter(r => r.status === 'completed').length;
    
    return { totalRequests, submittedRequests, inProgressRequests, completedRequests };
  };

  const handleExportToExcel = () => {
    setIsExporting(true);
    
    try {
      const exportData = requests.map(req => {
        return {
          [t('requestTitle')]: req.request_title,
          [t('description')]: req.description,
          [t('category')]: t(req.category),
          [t('priority')]: t(req.priority),
          [t('location')]: req.location || 'N/A',
          [t('status')]: t(req.status),
          [t('submittedBy')]: req.submitted_by,
          [t('created_date')]: req.created_date ? new Date(req.created_date).toLocaleDateString(language) : '',
          [t('assignedTo')]: req.assigned_to || 'N/A',
          [t('actualCompletion')]: req.actual_completion || 'N/A',
          [t('cost')]: req.cost || 0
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
            // Enclose string with double quotes if it contains comma, double quote, or newline
            // Escape double quotes by doubling them
            return (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n'))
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
        link.setAttribute('download', `maintenance_requests_${new Date().toISOString().split('T')[0]}.csv`);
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

  const stats = getStats();

  return (
    <div className="p-4 md:p-6 w-full">
      <div className="max-w-7xl mx-auto space-y-8 w-full">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 w-full"
        >
          <div>
            <h1 className={`text-3xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'} mb-2`}>{t('maintenanceRequestsTitle')}</h1>
            <p className={isDarkMode ? 'text-slate-400' : 'text-slate-600'}>{t('trackAndManage')}</p>
          </div>
          <div className="flex gap-3">
            {userRole === 'administrator' && (
              <Button 
                onClick={handleExportToExcel}
                disabled={isExporting}
                variant="outline"
                className="border-green-300 text-green-700 hover:bg-green-50"
              >
                <Download className="w-4 h-4 mr-2" />
                {isExporting ? t('exporting') : t('exportToExcel')}
              </Button>
            )}
            {userRole !== 'administrator' && (
              <Button 
                onClick={() => setShowForm(true)}
                className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 shadow-lg"
              >
                <Plus className="w-4 h-4 mr-2" />
                {t('newRequest')}
              </Button>
            )}
          </div>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className={`${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/80 border-0'} backdrop-blur-sm shadow-xl`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 ${isDarkMode ? 'bg-slate-700' : 'bg-blue-100'} rounded-xl`}>
                    <Wrench className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{stats.totalRequests}</p>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{t('totalRequests')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className={`${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/80 border-0'} backdrop-blur-sm shadow-xl`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 ${isDarkMode ? 'bg-slate-700' : 'bg-orange-100'} rounded-xl`}>
                    <AlertCircle className="w-6 h-6 text-orange-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{stats.submittedRequests}</p>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{t('submitted')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card className={`${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/80 border-0'} backdrop-blur-sm shadow-xl`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 ${isDarkMode ? 'bg-slate-700' : 'bg-purple-100'} rounded-xl`}>
                    <TrendingUp className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{stats.inProgressRequests}</p>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{t('inProgress')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <Card className={`${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/80 border-0'} backdrop-blur-sm shadow-xl`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 ${isDarkMode ? 'bg-slate-700' : 'bg-green-100'} rounded-xl`}>
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{stats.completedRequests}</p>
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
                placeholder={t('searchMaintenance')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`ps-10 backdrop-blur-sm shadow-lg w-full ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white/80 border-0'}`}
              />
            </div>
          </div>
        </motion.div>

        <MaintenanceFilters filters={filters} onFiltersChange={setFilters} />

        {/* Maintenance Form Modal */}
        <AnimatePresence>
          {showForm && (
            <MaintenanceForm
              request={editingRequest}
              onSubmit={handleSubmit}
              onCancel={() => {
                setShowForm(false);
                setEditingRequest(null);
              }}
              userRole={userRole}
            />
          )}
        </AnimatePresence>

        {/* Maintenance Requests Display */}
        <MaintenanceGrid 
          requests={filteredRequests}
          isLoading={isLoading}
          onEdit={handleEdit}
          userRole={userRole}
        />
      </div>
    </div>
  );
}
