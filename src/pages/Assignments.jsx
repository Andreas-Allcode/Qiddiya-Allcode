import React, { useState, useEffect } from "react";
import { Assignment, Employee, Room } from "@/api/entities";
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
  XCircle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import AssignmentGrid from "../components/assignments/AssignmentGrid";
import AssignmentForm from "../components/assignments/AssignmentForm";
import AutoAssignmentModal from "../components/assignments/AutoAssignmentModal";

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

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [assignments, searchTerm]);

  const loadData = async () => {
    setIsLoading(true);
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
    } finally {
      setIsLoading(false);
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

    setFilteredAssignments(filtered);
  };

  const handleSubmit = async (assignmentData) => {
    try {
      if (editingAssignment) {
        await Assignment.update(editingAssignment.id, assignmentData);
      } else {
        await Assignment.create(assignmentData);
      }
      setShowForm(false);
      setEditingAssignment(null);
      loadData();
    } catch (error) {
      console.error('Error saving assignment:', error);
    }
  };

  const handleEdit = (assignment) => {
    setEditingAssignment(assignment);
    setShowForm(true);
  };

  const getStats = () => {
    const totalAssignments = assignments.length;
    const activeAssignments = assignments.filter(a => a.status === 'active').length;
    const pendingAssignments = assignments.filter(a => a.status === 'pending').length;
    const completedAssignments = assignments.filter(a => a.status === 'completed').length;
    
    return { totalAssignments, activeAssignments, pendingAssignments, completedAssignments };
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
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Room Assignments</h1>
            <p className="text-slate-600">Manage employee room assignments and allocations</p>
          </div>
          <div className="flex gap-3">
            <Button 
              onClick={() => setShowAutoAssign(true)}
              className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 shadow-lg"
            >
              <Zap className="w-4 h-4 mr-2" />
              Auto Assign
            </Button>
            <Button 
              onClick={() => setShowForm(true)}
              className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 shadow-lg"
            >
              <Plus className="w-4 h-4 mr-2" />
              Manual Assignment
            </Button>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-blue-100 rounded-xl">
                    <UserCheck className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900">{stats.totalAssignments}</p>
                    <p className="text-sm text-slate-600">Total Assignments</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-green-100 rounded-xl">
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900">{stats.activeAssignments}</p>
                    <p className="text-sm text-slate-600">Active</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-yellow-100 rounded-xl">
                    <Clock className="w-6 h-6 text-yellow-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900">{stats.pendingAssignments}</p>
                    <p className="text-sm text-slate-600">Pending</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-slate-100 rounded-xl">
                    <XCircle className="w-6 h-6 text-slate-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900">{stats.completedAssignments}</p>
                    <p className="text-sm text-slate-600">Completed</p>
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
                placeholder="Search assignments by employee or room..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-white/80 backdrop-blur-sm border-0 shadow-lg"
              />
            </div>
          </div>
        </motion.div>

        {/* Assignment Form Modal */}
        <AnimatePresence>
          {showForm && (
            <AssignmentForm
              assignment={editingAssignment}
              employees={employees}
              rooms={rooms}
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
          {showAutoAssign && (
            <AutoAssignmentModal
              employees={employees}
              rooms={rooms}
              onClose={() => setShowAutoAssign(false)}
              onComplete={loadData}
            />
          )}
        </AnimatePresence>

        {/* Assignments Display */}
        <AssignmentGrid 
          assignments={filteredAssignments}
          employees={employees}
          rooms={rooms}
          isLoading={isLoading}
          onEdit={handleEdit}
        />
      </div>
    </div>
  );
}