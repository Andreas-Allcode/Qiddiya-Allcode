
import React, { useState, useEffect } from "react";
import { Room, Employee, Assignment, User, TransferRequest } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Building2, 
  Users, 
  MapPin, 
  DollarSign, 
  Calendar,
  User as UserIcon,
  Phone,
  Mail,
  Wrench,
  AlertCircle,
  CheckCircle,
  Clock,
  ArrowRightLeft // Add transfer icon
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { format } from "date-fns";
import { useLanguage } from "@/components/LanguageProvider";
import { useDarkMode } from "@/components/DarkModeProvider";
import { useTranslations } from "@/components/translations";
import TransferRequestModal from "../components/housing/TransferRequestModal";

export default function Housing() {
  const { language } = useLanguage();
  const { isDarkMode } = useDarkMode();
  const { t } = useTranslations(language);
  
  const [housingData, setHousingData] = useState({
    employee: null,
    assignment: null,
    room: null,
    roommates: []
  });
  const [isLoading, setIsLoading] = useState(true);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [availableRooms, setAvailableRooms] = useState([]);

  useEffect(() => {
    loadHousingData();
  }, []);

  const loadHousingData = async () => {
    setIsLoading(true);
    try {
      const user = await User.me();
      
      // Find current user's employee record
      const employees = await Employee.list();
      const currentEmployee = employees.find(emp => emp.email === user.email);
      
      if (!currentEmployee) {
        setIsLoading(false);
        return;
      }

      // Debug: Check what we're working with
      console.log('Current employee:', currentEmployee);
      
      const allAssignments = await Assignment.list();
      console.log('All assignments:', allAssignments);
      
      // Try to find assignment by UUID first, then by employee_id string
      let employeeAssignments = allAssignments.filter(assignment => 
        assignment.employee_id === currentEmployee.id
      );
      
      if (employeeAssignments.length === 0) {
        employeeAssignments = allAssignments.filter(assignment => 
          assignment.employee_id === currentEmployee.employee_id
        );
      }
      
      console.log('Employee assignments found:', employeeAssignments);
      
      const currentAssignment = employeeAssignments.find(a => a.status === 'active');
      console.log('Current active assignment:', currentAssignment);
      
      const assignmentHistory = employeeAssignments
        .filter(a => a.status === 'completed')
        .sort((a, b) => new Date(b.assignment_date) - new Date(a.assignment_date));

      let room = null;
      let roommates = [];

      if (currentAssignment) {
        // Get room details using UUID
        const rooms = await Room.list();
        room = rooms.find(r => r.id === currentAssignment.room_id);
        console.log('Found room:', room);

        // Get available rooms for transfer (same gender restriction)
        const availableForTransfer = rooms.filter(r => 
          r.status === 'available' && 
          r.room_number !== currentAssignment.room_id && // Exclude current room
          (r.gender_restriction === 'mixed' || r.gender_restriction === currentEmployee.gender) &&
          r.current_occupancy < r.capacity // Room must not be full
        );
        setAvailableRooms(availableForTransfer);

        // Get roommates using room UUID
        const roomAssignments = allAssignments.filter(assignment => 
          assignment.room_id === currentAssignment.room_id && 
          assignment.status === 'active' &&
          assignment.employee_id !== currentEmployee.id
        );
        
        const roommateEmployeeIds = roomAssignments.map(a => a.employee_id);
        roommates = employees.filter(emp => roommateEmployeeIds.includes(emp.id));
      }

      setHousingData({
        employee: currentEmployee,
        assignment: currentAssignment,
        room,
        roommates,
        assignmentHistory
      });
    } catch (error) {
      console.error('Error loading housing data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTransferRequest = async (transferData) => {
    try {
      // Ensure employee and assignment data are available
      if (!housingData.employee || !housingData.assignment) {
        console.error('Missing employee or assignment data for transfer request.');
        alert(t('transferRequestFailed')); // Localize this message
        return;
      }

      const requestData = {
        employee_id: housingData.employee.id,
        current_room: housingData.assignment.room_id,
        preferred_room: transferData.preferred_room || null,
        reason: transferData.reason,
        request_date: new Date().toISOString().split('T')[0]
      };

      await TransferRequest.create(requestData);
      setShowTransferModal(false);
      
      // Show success message
      alert(t('transferRequestSubmitted'));
    } catch (error) {
      console.error('Error submitting transfer request:', error);
      alert(t('transferRequestFailed'));
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'assigned': { 
        color: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200', 
        icon: <CheckCircle className="w-3 h-3 mr-1" /> 
      },
      'pending': { 
        color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-200', 
        icon: <Clock className="w-3 h-3 mr-1" /> 
      },
      'not_required': { 
        color: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200', 
        icon: <AlertCircle className="w-3 h-3 mr-1" /> 
      }
    };
    
    const config = statusConfig[status] || statusConfig.pending;
    return (
      <Badge className={config.color}>
        {config.icon}
        {t(status)}
      </Badge>
    );
  };

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-96">
        <div className={`text-lg ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
          {t('loading')}
        </div>
      </div>
    );
  }

  const { employee, assignment, room, roommates, assignmentHistory } = housingData;

  return (
    <div className="p-4 md:p-6 w-full">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4"
        >
          <div className="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg">
            <Building2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className={`text-3xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
              {t('myAccommodation')}
            </h1>
            <p className={isDarkMode ? 'text-slate-400' : 'text-slate-600'}>
              {t('currentHousingDetails')}
            </p>
          </div>
        </motion.div>

        {/* Housing Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className={`${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/90 border-0'} backdrop-blur-sm shadow-xl`}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className={`flex items-center gap-2 ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
                  <UserIcon className="w-5 h-5 text-green-600" />
                  {employee?.full_name || 'Employee'}
                </CardTitle>
                {employee && getStatusBadge(employee.housing_status)}
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                    {t('employeeId')}
                  </p>
                  <p className={`font-semibold ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                    {employee?.employee_id || 'N/A'}
                  </p>
                </div>
                <div className="space-y-2">
                  <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                    {t('department')}
                  </p>
                  <p className={`font-semibold ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                    {employee?.department ? t(employee.department) : 'N/A'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Room Information */}
        {assignment && room ? (
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Room Details */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className={`${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/90 border-0'} backdrop-blur-sm shadow-xl h-full`}>
                <CardHeader>
                  <CardTitle className={`flex items-center gap-2 ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
                    <Building2 className="w-5 h-5 text-green-600" />
                    {t('roomDetails')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                        {t('roomNumber')}
                      </p>
                      <p className={`text-xl font-bold ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                        {room.room_number}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                        {t('roomType')}
                      </p>
                      <p className={`font-semibold ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                        {t(room.room_type)}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className={`w-4 h-4 ${isDarkMode ? 'text-green-400' : 'text-green-600'}`} />
                    <span className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>
                      {t('block')} {room.block}, {t('floor')} {room.floor}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm">
                    <Users className={`w-4 h-4 ${isDarkMode ? 'text-green-400' : 'text-green-600'}`} />
                    <span className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>
                      {room.current_occupancy}/{room.capacity} {t('capacity')}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-sm">
                    <DollarSign className={`w-4 h-4 ${isDarkMode ? 'text-green-400' : 'text-green-600'}`} />
                    <span className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>
                      {assignment.monthly_deduction} {t('sar')} / {t('month')}
                    </span>
                  </div>

                  {assignment.assignment_date && (
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className={`w-4 h-4 ${isDarkMode ? 'text-green-400' : 'text-green-600'}`} />
                      <span className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>
                        {t('assignedOn')}: {format(new Date(assignment.assignment_date), 'dd MMM yyyy')}
                      </span>
                    </div>
                  )}

                  {assignment.move_in_date && (
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className={`w-4 h-4 ${isDarkMode ? 'text-green-400' : 'text-green-600'}`} />
                      <span className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>
                        {t('moveInDate')}: {format(new Date(assignment.move_in_date), 'dd MMM yyyy')}
                      </span>
                    </div>
                  )}

                  {assignment.assigned_by && (
                    <div className="flex items-center gap-2 text-sm">
                      <UserIcon className={`w-4 h-4 ${isDarkMode ? 'text-green-400' : 'text-green-600'}`} />
                      <span className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>
                        {t('assignedBy')}: {assignment.assigned_by}
                      </span>
                    </div>
                  )}

                  {assignment.assignment_type && (
                    <div className="flex items-center gap-2 text-sm">
                      <ArrowRightLeft className={`w-4 h-4 ${isDarkMode ? 'text-green-400' : 'text-green-600'}`} />
                      <span className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>
                        {t('assignmentType')}: {t(assignment.assignment_type)}
                      </span>
                    </div>
                  )}

                  {assignment.notes && (
                    <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-slate-700/50' : 'bg-slate-50'} mt-3`}>
                      <p className={`text-xs font-semibold ${isDarkMode ? 'text-slate-300' : 'text-slate-600'} mb-1`}>
                        {t('assignmentNotes')}:
                      </p>
                      <p className={`text-sm ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                        {assignment.notes}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* Roommates and Actions */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="space-y-6"
            >
              {/* Roommates */}
              <Card className={`${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/90 border-0'} backdrop-blur-sm shadow-xl`}>
                <CardHeader>
                  <CardTitle className={`flex items-center gap-2 ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
                    <Users className="w-5 h-5 text-green-600" />
                    {t('roommates')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {roommates.length > 0 ? (
                    <div className="space-y-3">
                      {roommates.map(roommate => (
                        <div key={roommate.employee_id} className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-blue-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                            {roommate.full_name?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className={`font-semibold ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                              {roommate.full_name}
                            </p>
                            <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                              {t(roommate.department)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <Users className="w-12 h-12 mx-auto text-slate-400 mb-2" />
                      <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                        {t('noRoommates')}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card className={`${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/90 border-0'} backdrop-blur-sm shadow-xl`}>
                <CardHeader>
                  <CardTitle className={`${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
                    {t('needHelp')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button asChild className="w-full bg-orange-500 hover:bg-orange-600">
                    <Link to={createPageUrl('Maintenance')}>
                      <Wrench className="w-4 h-4 mr-2" />
                      {t('reportMaintenanceIssue')}
                    </Link>
                  </Button>
                  <Button 
                    onClick={() => setShowTransferModal(true)}
                    className="w-full bg-blue-500 hover:bg-blue-600 text-white"
                  >
                    <ArrowRightLeft className="w-4 h-4 mr-2" />
                    {t('requestTransfer')}
                  </Button>
                  <Button variant="outline" className={`w-full ${isDarkMode ? 'border-slate-600 text-slate-200 hover:bg-slate-700' : ''}`}>
                    <Phone className="w-4 h-4 mr-2" />
                    {t('contactHousingOffice')}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
            
            {/* Assignment History */}
            {assignmentHistory && assignmentHistory.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="mt-6"
              >
                <Card className={`${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/90 border-0'} backdrop-blur-sm shadow-xl`}>
                  <CardHeader>
                    <CardTitle className={`flex items-center gap-2 ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
                      <Clock className="w-5 h-5 text-green-600" />
                      {t('assignmentHistory')}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {assignmentHistory.slice(0, 3).map((pastAssignment, index) => (
                        <div key={pastAssignment.id} className={`p-3 rounded-lg ${isDarkMode ? 'bg-slate-700/50' : 'bg-slate-50'}`}>
                          <div className="flex justify-between items-start">
                            <div>
                              <p className={`font-semibold ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                                {pastAssignment.room_id}
                              </p>
                              <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                                {format(new Date(pastAssignment.assignment_date), 'dd MMM yyyy')} - 
                                {pastAssignment.move_out_date ? format(new Date(pastAssignment.move_out_date), 'dd MMM yyyy') : 'Present'}
                              </p>
                              {pastAssignment.assignment_type && (
                                <p className={`text-xs ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>
                                  {t(pastAssignment.assignment_type)}
                                </p>
                              )}
                            </div>
                            <div className="text-right">
                              <p className={`text-sm font-semibold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                                {pastAssignment.monthly_deduction} {t('sar')}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                      {assignmentHistory.length > 3 && (
                        <p className={`text-sm text-center ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                          +{assignmentHistory.length - 3} {t('moreAssignments')}
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </div>
        ) : (
          /* No Assignment */
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className={`${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/90 border-0'} backdrop-blur-sm shadow-xl`}>
              <CardContent className="text-center py-12">
                <Building2 className="w-16 h-16 mx-auto text-slate-400 mb-4" />
                <h3 className={`text-lg font-semibold mb-2 ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
                  {employee?.housing_status === 'not_required' ? t('housingNotRequired') : t('notAssigned')}
                </h3>
                <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'} mb-6`}>
                  {employee?.housing_status === 'not_required' 
                    ? t('notEligibleHousing')
                    : t('notAssignedContactHR')
                  }
                </p>
                {employee?.housing_status !== 'not_required' && (
                  <Button variant="outline" className={isDarkMode ? 'border-slate-600 text-slate-200 hover:bg-slate-700' : ''}>
                    <Mail className="w-4 h-4 mr-2" />
                    {t('contactHRDepartment')}
                  </Button>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Transfer Request Modal */}
        <AnimatePresence>
          {showTransferModal && assignment && room && (
            <TransferRequestModal
              currentRoom={room}
              availableRooms={availableRooms}
              onSubmit={handleTransferRequest}
              onCancel={() => setShowTransferModal(false)}
              t={t} // Pass translation function
              isDarkMode={isDarkMode} // Pass dark mode prop
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
