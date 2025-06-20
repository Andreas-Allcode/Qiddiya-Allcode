import React, { useState, useEffect } from "react";
import { Deduction, Employee } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Calculator, 
  Plus, 
  Search, 
  DollarSign,
  Clock,
  CheckCircle,
  XCircle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import DeductionGrid from "../components/deductions/DeductionGrid";
import DeductionForm from "../components/deductions/DeductionForm";
import DeductionFilters from "../components/deductions/DeductionFilters";

export default function Deductions() {
  const [deductions, setDeductions] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [filteredDeductions, setFilteredDeductions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingDeduction, setEditingDeduction] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    status: "all",
    deduction_type: "all",
    month: "all"
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [deductions, searchTerm, filters]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [deductionsData, employeesData] = await Promise.all([
        Deduction.list('-created_date'),
        Employee.list()
      ]);
      setDeductions(deductionsData);
      setEmployees(employeesData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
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
          filtered = filtered.filter(ded => 
            new Date(ded.deduction_month).getMonth() === parseInt(value)
          );
        } else {
          filtered = filtered.filter(ded => ded[key] === value);
        }
      }
    });

    setFilteredDeductions(filtered);
  };

  const handleSubmit = async (deductionData) => {
    try {
      if (editingDeduction) {
        await Deduction.update(editingDeduction.id, deductionData);
      } else {
        await Deduction.create(deductionData);
      }
      setShowForm(false);
      setEditingDeduction(null);
      loadData();
    } catch (error) {
      console.error('Error saving deduction:', error);
    }
  };

  const handleEdit = (deduction) => {
    setEditingDeduction(deduction);
    setShowForm(true);
  };

  const getStats = () => {
    const totalDeductions = deductions.length;
    const pendingDeductions = deductions.filter(d => d.status === 'pending').length;
    const processedDeductions = deductions.filter(d => d.status === 'processed').length;
    const totalAmount = deductions
      .filter(d => d.status === 'processed')
      .reduce((sum, d) => sum + d.amount, 0);
    
    return { totalDeductions, pendingDeductions, processedDeductions, totalAmount };
  };

  const stats = getStats();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
        >
          <div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Salary Deductions</h1>
            <p className="text-slate-600">Manage employee salary deductions and processing</p>
          </div>
          <Button 
            onClick={() => setShowForm(true)}
            className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 shadow-lg"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Deduction
          </Button>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-blue-100 rounded-xl">
                    <Calculator className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900">{stats.totalDeductions}</p>
                    <p className="text-sm text-slate-600">Total Deductions</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-yellow-100 rounded-xl">
                    <Clock className="w-6 h-6 text-yellow-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900">{stats.pendingDeductions}</p>
                    <p className="text-sm text-slate-600">Pending</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-green-100 rounded-xl">
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900">{stats.processedDeductions}</p>
                    <p className="text-sm text-slate-600">Processed</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-purple-100 rounded-xl">
                    <DollarSign className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900">{stats.totalAmount.toFixed(2)}</p>
                    <p className="text-sm text-slate-600">Total Amount (SAR)</p>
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
          className="flex flex-col md:flex-row gap-4 items-center justify-between"
        >
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <Input
                placeholder="Search deductions by employee or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-white/80 backdrop-blur-sm border-0 shadow-lg"
              />
            </div>
          </div>
        </motion.div>

        <DeductionFilters filters={filters} onFiltersChange={setFilters} />

        {/* Deduction Form Modal */}
        <AnimatePresence>
          {showForm && (
            <DeductionForm
              deduction={editingDeduction}
              employees={employees}
              onSubmit={handleSubmit}
              onCancel={() => {
                setShowForm(false);
                setEditingDeduction(null);
              }}
            />
          )}
        </AnimatePresence>

        {/* Deductions Display */}
        <DeductionGrid 
          deductions={filteredDeductions}
          employees={employees}
          isLoading={isLoading}
          onEdit={handleEdit}
        />
      </div>
    </div>
  );
}