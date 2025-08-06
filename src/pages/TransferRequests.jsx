
import React, { useState, useEffect } from "react";
import { TransferRequest, Employee, Room, User, Assignment } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowRightLeft,
  Search,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  User as UserIcon,
  Building2,
  Calendar,
  MessageSquare
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { format } from "date-fns";
import { useLanguage } from "@/components/LanguageProvider";
import { useDarkMode } from "@/components/DarkModeProvider";
import { useTranslations } from "@/components/translations";

// Transfer Request Review Modal
function TransferRequestModal({ request, employee, currentRoom, onSubmit, onCancel }) {
  const { language } = useLanguage();
  const { t } = useTranslations(language);
  const { isDarkMode } = useDarkMode();

  const [formData, setFormData] = useState({
    status: request.status,
    admin_notes: request.admin_notes || "",
    // Initialize approved_room from request.approved_room if it exists (for already processed requests),
    // otherwise from request.preferred_room, otherwise empty string.
    approved_room: request.approved_room || request.preferred_room || ""
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [availableRooms, setAvailableRooms] = useState([]);

  // Load available rooms when component mounts or employee/current room changes
  useEffect(() => {
    const loadAvailableRooms = async () => {
      // Only load rooms if we have employee gender to filter
      if (!employee?.gender) {
        setAvailableRooms([]);
        return;
      }
      
      try {
        const [allRooms, allAssignments] = await Promise.all([
          Room.list(),
          Assignment.filter({ status: 'active' }) // Fetch active assignments to check room occupancy
        ]);

        // Filter rooms that are suitable for this employee
        const suitable = allRooms.filter(room => {
          // Skip current room if it's the target room, as the employee is moving out of it.
          if (room.room_number === request.current_room) return false;
          
          // Check if room is available and has capacity
          const currentOccupancy = allAssignments.filter(a => a.room_id === room.room_number).length;
          const hasSpace = currentOccupancy < room.capacity;
          
          // Check gender compatibility
          const genderMatch = room.gender_restriction === 'mixed' || 
                             room.gender_restriction === employee?.gender;
          
          return room.status === 'available' && hasSpace && genderMatch;
        });

        // Sort rooms by room number for consistent display
        setAvailableRooms(suitable.sort((a, b) => a.room_number.localeCompare(b.room_number))); 
        
        // If preferred_room is set in the request and it's one of the available rooms,
        // pre-select it in the dropdown if approved_room is not already set (e.g. from a previously approved request)
        if (!formData.approved_room && request.preferred_room && suitable.some(r => r.room_number === request.preferred_room)) {
          setFormData(prev => ({ ...prev, approved_room: request.preferred_room }));
        }

      } catch (error) {
        console.error('Error loading available rooms:', error);
        setAvailableRooms([]); // Ensure state is reset on error
      }
    };

    loadAvailableRooms();
  }, [request.current_room, request.preferred_room, employee?.gender, formData.new_room]); // Dependency on formData.new_room to prevent re-setting after manual change

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate that a room is selected if status is approved
    if (formData.status === 'approved' && !formData.approved_room) {
      alert("Please select a room for the approved transfer.");
      return;
    }

    setIsSubmitting(true);
    try {
      const updateData = {
        ...formData,
        processed_by: "Administrator",
        processed_date: new Date().toISOString().split('T')[0]
      };

      // If approved, also include the new room assignment (this will be stored in approved_room field of TransferRequest)
      if (formData.status === 'approved' && formData.new_room) {
        updateData.approved_room = formData.new_room;
      } else {
        // If status is not approved, or new_room is not selected, ensure approved_room is not set
        // or is cleared if it was previously set, to prevent accidental carry-over of old values.
        updateData.approved_room = null; 
      }

      await onSubmit(updateData);
    } finally {
      setIsSubmitting(false);
    }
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
        exit={{ scale: 0.9, y: -20 }}
        className="w-full max-w-3xl"
      >
        <Card className={`${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white'} shadow-2xl`}>
          <CardHeader className={`p-6 ${isDarkMode ? 'border-slate-700' : 'border-gray-200'} border-b`}>
            <CardTitle className={`text-xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
              Review Transfer Request
            </CardTitle>
          </CardHeader>
          
          <form onSubmit={handleSubmit}>
            <CardContent className="p-6 space-y-6">
              {/* Employee Info */}
              <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-slate-700' : 'bg-slate-50'}`}>
                <h3 className={`font-semibold mb-3 ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                  Employee Information
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>Employee Name</p>
                    <p className={`font-semibold ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>{employee?.full_name}</p>
                  </div>
                  <div>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>Employee ID</p>
                    <p className={`font-semibold ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>{employee?.employee_id}</p>
                  </div>
                  <div>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>Current Room</p>
                    <p className={`font-semibold ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>{request.current_room}</p>
                  </div>
                  <div>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>Preferred Room</p>
                    <p className={`font-semibold ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                      {request.preferred_room || "Any Available Room"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Request Details */}
              <div>
                <h3 className={`font-semibold mb-2 ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                  Transfer Reason
                </h3>
                <div className={`p-4 rounded-lg border ${isDarkMode ? 'bg-slate-700/50 border-slate-600' : 'bg-gray-50 border-gray-200'}`}>
                  <p className={`${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>{request.reason}</p>
                </div>
              </div>

              {/* Decision Section */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="status" className={`mb-2 block ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                    Decision *
                  </Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) => {
                      setFormData(prev => ({ 
                        ...prev, 
                        status: value,
                        // Clear approved_room if status changes from approved to something else
                        ...(value !== 'approved' && { approved_room: '' })
                      }));
                    }}
                  >
                    <SelectTrigger className={isDarkMode ? 'bg-slate-700 border-slate-600' : ''}>
                      <SelectValue placeholder="Select decision" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending Review</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* New Room Selection - Show only when status is approved */}
                {formData.status === 'approved' && (
                  <div>
                    <Label htmlFor="approved_room" className={`mb-2 block ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                      Assign to Room *
                    </Label>
                    <Select
                      value={formData.approved_room}
                      onValueChange={(value) => setFormData(prev => ({ ...prev, approved_room: value }))}
                      disabled={availableRooms.length === 0} // Disable if no rooms are available
                    >
                      <SelectTrigger className={isDarkMode ? 'bg-slate-700 border-slate-600' : ''}>
                        <SelectValue placeholder="Select room to assign" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableRooms.length === 0 ? (
                          <SelectItem value={null} disabled>No suitable rooms available</SelectItem>
                        ) : (
                          availableRooms.map(room => (
                            <SelectItem key={room.id} value={room.room_number}>
                              {room.room_number} - {room.room_type} ({room.block}, Floor {room.floor}) - Quality {room.room_quality}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                    {availableRooms.length === 0 && (
                      <p className={`text-sm mt-1 ${isDarkMode ? 'text-amber-400' : 'text-amber-600'}`}>
                        No suitable rooms available for this employee.
                      </p>
                    )}
                  </div>
                )}

                <div>
                  <Label htmlFor="admin_notes" className={`mb-2 block ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                    Admin Notes
                  </Label>
                  <Textarea
                    id="admin_notes"
                    value={formData.admin_notes}
                    onChange={(e) => setFormData(prev => ({ ...prev, admin_notes: e.target.value }))}
                    placeholder="Add notes about the decision, next steps, or any additional information..."
                    className={`min-h-[100px] ${isDarkMode ? 'bg-slate-700 border-slate-600' : ''}`}
                  />
                </div>
              </div>
            </CardContent>

            <div className={`flex justify-end gap-3 p-6 ${isDarkMode ? 'border-slate-700' : 'border-gray-200'} border-t`}>
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={isSubmitting}
                className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
              >
                {isSubmitting ? 'Updating...' : 'Update Request'}
              </Button>
            </div>
          </form>
        </Card>
      </motion.div>
    </motion.div>
  );
}

export default function TransferRequests() {
  const [requests, setRequests] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [userRole, setUserRole] = useState(null);

  const { language } = useLanguage();
  const { t } = useTranslations(language);
  const { isDarkMode } = useDarkMode();

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [requests, searchTerm, statusFilter, employees]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const user = await User.me();
      setUserRole(user?.app_role || null);

      const [requestsData, employeesData, roomsData] = await Promise.all([
        TransferRequest.list('-created_date'),
        Employee.list(),
        Room.list()
      ]);

      setRequests(requestsData);
      setEmployees(employeesData);
      setRooms(roomsData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = requests;

    if (searchTerm) {
      filtered = filtered.filter(request => {
        const employee = employees.find(e => e.employee_id === request.employee_id);
        return (
          employee?.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          employee?.employee_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
          request.current_room.toLowerCase().includes(searchTerm.toLowerCase()) ||
          request.reason.toLowerCase().includes(searchTerm.toLowerCase()) ||
          request.approved_room?.toLowerCase().includes(searchTerm.toLowerCase()) // Allow searching by approved room
        );
      });
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter(request => request.status === statusFilter);
    }

    setFilteredRequests(filtered);
  };

  const handleUpdateRequest = async (requestData) => {
    try {
      // Update the transfer request itself first.
      // requestData already contains status, admin_notes, processed_by, processed_date, and potentially approved_room (from new_room in modal)
      await TransferRequest.update(selectedRequest.id, requestData);
      
      // If approved and a room is selected, handle the room reassignment
      if (requestData.status === 'approved' && requestData.approved_room) {
        try {
          // Get current active assignment for this employee
          const currentAssignments = await Assignment.filter({ 
            employee_id: selectedRequest.employee_id, 
            status: 'active' 
          });
          
          if (currentAssignments.length > 0) {
            const currentAssignment = currentAssignments[0]; // Assuming only one active assignment per employee
            
            // End current assignment
            await Assignment.update(currentAssignment.id, {
              status: 'completed',
              move_out_date: new Date().toISOString().split('T')[0] // Set move out date to today
            });
          }
          
          // Get room details for deduction calculation
          const newRoomArray = await Room.filter({ room_number: requestData.approved_room });
          let monthlyDeduction = 800; // Default deduction
          if (newRoomArray.length > 0) {
            const newRoom = newRoomArray[0]; // Get the first (and only) matching room
            const roomQuality = newRoom.room_quality;
            if (roomQuality === 2) monthlyDeduction = 1200;
            if (roomQuality === 3) monthlyDeduction = 1800;
          }
          
          // Create new assignment
          await Assignment.create({
            employee_id: selectedRequest.employee_id,
            room_id: requestData.approved_room,
            assignment_date: new Date().toISOString().split('T')[0],
            move_in_date: new Date().toISOString().split('T')[0],
            assignment_type: 'reassignment', // Indicate this is a reassignment
            status: 'active',
            assigned_by: 'Transfer Request System',
            monthly_deduction: monthlyDeduction,
            notes: `Transferred from ${selectedRequest.current_room} to ${requestData.approved_room} via transfer request`
          });
          
          // After successful reassignment, set the transfer request status to 'completed'
          // This marks the transfer request as fully processed and done.
          await TransferRequest.update(selectedRequest.id, { status: 'completed' });
          
        } catch (assignmentError) {
          console.error('Error processing room reassignment:', assignmentError);
          alert('Transfer request updated but room reassignment failed. Please handle manually.');
          // Do not re-throw, allow main success path to continue but inform user.
        }
      }
      
      setShowModal(false);
      setSelectedRequest(null);
      await loadData(); // Reload data to reflect all changes
      
      const message = requestData.status === 'approved' && requestData.approved_room 
        ? 'Transfer request approved and room reassignment completed!'
        : 'Transfer request updated successfully!'; // General message for other status changes or if reassignment failed
      alert(message);
      
    } catch (error) {
      console.error('Error updating request:', error);
      alert('Error updating request. Please try again.');
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'pending': { color: 'bg-yellow-100 text-yellow-700 border-yellow-200', icon: <Clock className="w-3 h-3 mr-1" /> },
      'approved': { color: 'bg-green-100 text-green-700 border-green-200', icon: <CheckCircle className="w-3 h-3 mr-1" /> },
      'rejected': { color: 'bg-red-100 text-red-700 border-red-200', icon: <XCircle className="w-3 h-3 mr-1" /> },
      'completed': { color: 'bg-blue-100 text-blue-700 border-blue-200', icon: <CheckCircle className="w-3 h-3 mr-1" /> }
    };
    
    const config = statusConfig[status] || statusConfig.pending;
    return (
      <Badge className={config.color}>
        {config.icon}
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getStats = () => {
    const total = requests.length;
    const pending = requests.filter(r => r.status === 'pending').length;
    const approved = requests.filter(r => r.status === 'approved').length;
    const completed = requests.filter(r => r.status === 'completed').length;
    return { total, pending, approved, completed };
  };

  if (userRole !== 'administrator') {
    return (
      <div className="p-6 text-center">
        <p className="text-lg text-slate-600">Access denied. Administrator privileges required.</p>
      </div>
    );
  }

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
            <h1 className={`text-3xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'} mb-2`}>
              Transfer Requests
            </h1>
            <p className={isDarkMode ? 'text-slate-400' : 'text-slate-600'}>
              Review and manage employee room transfer requests
            </p>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className={`${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/90 border-0'} backdrop-blur-sm shadow-xl`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 ${isDarkMode ? 'bg-slate-700' : 'bg-blue-100'} rounded-xl`}>
                    <ArrowRightLeft className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{stats.total}</p>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>Total Requests</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className={`${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/90 border-0'} backdrop-blur-sm shadow-xl`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 ${isDarkMode ? 'bg-slate-700' : 'bg-yellow-100'} rounded-xl`}>
                    <Clock className="w-6 h-6 text-yellow-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{stats.pending}</p>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>Pending Review</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card className={`${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/90 border-0'} backdrop-blur-sm shadow-xl`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 ${isDarkMode ? 'bg-slate-700' : 'bg-green-100'} rounded-xl`}>
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{stats.approved}</p>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>Approved</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <Card className={`${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/90 border-0'} backdrop-blur-sm shadow-xl`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 ${isDarkMode ? 'bg-slate-700' : 'bg-blue-100'} rounded-xl`}>
                    <CheckCircle className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{stats.completed}</p>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>Completed</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Search and Filters */}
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
                placeholder="Search by employee name, ID, or room..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`ps-10 backdrop-blur-sm shadow-lg w-full ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white/90 border-0'}`}
              />
            </div>
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className={`w-48 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white/90 border-0'} backdrop-blur-sm shadow-lg`}>
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
        </motion.div>

        {/* Requests Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array(6).fill(0).map((_, i) => (
                <Card key={i} className="p-6">
                  <div className="animate-pulse space-y-3">
                    <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                    <div className="h-4 bg-slate-200 rounded w-1/2"></div>
                    <div className="h-4 bg-slate-200 rounded w-full"></div>
                  </div>
                </Card>
              ))}
            </div>
          ) : filteredRequests.length === 0 ? (
            <div className="text-center py-12">
              <ArrowRightLeft className={`w-16 h-16 mx-auto ${isDarkMode ? 'text-slate-600' : 'text-slate-300'} mb-4`} />
              <h3 className={`text-lg font-semibold ${isDarkMode ? 'text-slate-200' : 'text-slate-900'} mb-2`}>No Transfer Requests</h3>
              <p className={isDarkMode ? 'text-slate-400' : 'text-slate-500'}>No transfer requests match your current filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRequests.map((request, index) => {
                const employee = employees.find(e => e.employee_id === request.employee_id);
                return (
                  <motion.div
                    key={request.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card className={`${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/90 border-0'} backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300 h-full`}>
                      <CardHeader className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                              {employee?.full_name?.charAt(0).toUpperCase() || 'U'}
                            </div>
                            <div>
                              <CardTitle className={`text-lg font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
                                {employee?.full_name || 'Unknown Employee'}
                              </CardTitle>
                              <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{employee?.employee_id}</p>
                            </div>
                          </div>
                          {getStatusBadge(request.status)}
                        </div>
                      </CardHeader>
                      
                      <CardContent className="p-6 pt-0 space-y-3">
                        <div className={`flex items-center gap-2 text-sm ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                          <Building2 className="w-4 h-4 text-blue-500" />
                          <span>From: {request.current_room}</span>
                          <ArrowRightLeft className="w-3 h-3" />
                          <span>To: {request.preferred_room || 'Any Available'}</span>
                        </div>
                        
                        {/* Display approved room if available and not rejected */}
                        {request.approved_room && request.status !== 'rejected' && (
                           <div className={`flex items-center gap-2 text-sm ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                             <Building2 className="w-4 h-4 text-emerald-500" />
                             <span className="font-semibold">Approved Room: {request.approved_room}</span>
                           </div>
                        )}

                        <div className={`flex items-center gap-2 text-sm ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                          <Calendar className="w-4 h-4 text-blue-500" />
                          <span>Requested: {format(new Date(request.request_date), 'dd MMM yyyy')}</span>
                        </div>

                        {/* Display processed date and by whom */}
                        {request.processed_date && (
                           <div className={`flex items-center gap-2 text-sm ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                            <Calendar className="w-4 h-4 text-purple-500" />
                             <span>Processed: {format(new Date(request.processed_date), 'dd MMM yyyy')} by {request.processed_by || 'Admin'}</span>
                           </div>
                        )}

                        <div className="space-y-2">
                          <div className={`flex items-start gap-2 text-sm ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                            <MessageSquare className="w-4 h-4 text-blue-500 mt-0.5" />
                            <p className="line-clamp-3">{request.reason}</p>
                          </div>
                        </div>

                        {request.admin_notes && (
                          <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-slate-700/50' : 'bg-slate-50'}`}>
                            <p className={`text-xs font-semibold ${isDarkMode ? 'text-slate-300' : 'text-slate-600'} mb-1`}>Admin Notes:</p>
                            <p className={`text-sm ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>{request.admin_notes}</p>
                          </div>
                        )}

                        <Button 
                          onClick={() => {
                            setSelectedRequest(request);
                            setShowModal(true);
                          }}
                          className="w-full mt-4"
                          variant="outline"
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          Review Request
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>

        {/* Review Modal */}
        <AnimatePresence>
          {showModal && selectedRequest && (
            <TransferRequestModal
              request={selectedRequest}
              employee={employees.find(e => e.employee_id === selectedRequest.employee_id)}
              currentRoom={rooms.find(r => r.room_number === selectedRequest.current_room)} // currentRoom prop is not strictly used inside the modal anymore, but kept for compatibility.
              onSubmit={handleUpdateRequest}
              onCancel={() => {
                setShowModal(false);
                setSelectedRequest(null);
              }}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
