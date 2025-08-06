
import React, { useState, useEffect } from "react";
import { Room, User, Assignment, Employee } from "@/api/entities"; // Import Assignment, Employee
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Building2,
  Plus,
  Search,
  Filter,
  Grid3X3,
  List,
  Users,
  MapPin,
  DollarSign,
  Wrench,
  RefreshCw, // Import RefreshCw
  Upload // Import Upload for Excel import button
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import RoomGrid from "../components/rooms/RoomGrid";
import RoomForm from "../components/rooms/RoomForm";
import RoomFilters from "../components/rooms/RoomFilters";
import RoomOccupantsModal from "../components/rooms/RoomOccupantsModal"; // Add import
import { useLanguage } from "@/components/LanguageProvider";
import { useDarkMode } from "@/components/DarkModeProvider";
import { useTranslations } from "@/components/translations";
import ExcelImporter from "../components/shared/ExcelImporter"; // Import ExcelImporter

export default function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [employees, setEmployees] = useState([]); // Add state for employees
  const [assignments, setAssignments] = useState([]); // Add state for assignments
  const [filteredRooms, setFilteredRooms] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [occupantsForEdit, setOccupantsForEdit] = useState([]); // State for occupants of the room being edited
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [userRole, setUserRole] = useState(null); // Add state for role
  const [isUpdating, setIsUpdating] = useState(false); // Add state for update all button
  const [showOccupantsModal, setShowOccupantsModal] = useState(false); // Add state for occupants modal
  const [selectedRoomOccupants, setSelectedRoomOccupants] = useState([]); // Add state for selected room occupants
  const [selectedRoom, setSelectedRoom] = useState(null); // Add state for selected room
  const [filters, setFilters] = useState({
    status: "all",
    room_type: "all",
    gender_restriction: "all",
    block: "all", // Preserve existing 'block' filter
    room_quality: "all" // Add new 'room_quality' filter
  });
  const [showImporter, setShowImporter] = useState(false); // State for showing Excel Importer

  const { language } = useLanguage();
  const { t } = useTranslations(language);
  const { isDarkMode } = useDarkMode();

  useEffect(() => {
    const checkRoleAndLoad = async () => {
      setIsLoading(true);
      try {
        const user = await User.me();
        setUserRole(user?.app_role || null);
        const [roomData, employeeData, assignmentData] = await Promise.all([
          Room.list('room_number'),
          Employee.list(),
          Assignment.list()
        ]);
        setRooms(roomData);
        setEmployees(employeeData);
        setAssignments(assignmentData);
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    checkRoleAndLoad();
  }, []);

  // Helper function to calculate actual occupancy for a room
  const getActualOccupancy = (roomId) => {
    return assignments.filter(a => a.room_id === roomId && a.status === 'active').length;
  };

  // Update rooms with actual occupancy before filtering
  const roomsWithActualOccupancy = rooms.map(room => {
    const currentOccupancy = getActualOccupancy(room.id);
    const availableCapacity = room.capacity - currentOccupancy;
    return {
      ...room,
      current_occupancy: currentOccupancy,
      available_capacity: availableCapacity,
      status: currentOccupancy >= room.capacity ? 'occupied' : (room.status === 'maintenance' ? 'maintenance' : 'available')
    };
  });

  const loadRooms = async () => {
    const [roomData, employeeData, assignmentData] = await Promise.all([
      Room.list('room_number'),
      Employee.list(),
      Assignment.list()
    ]);
    setRooms(roomData);
    setEmployees(employeeData);
    setAssignments(assignmentData);
  };

  const applyFilters = () => {
    let filtered = roomsWithActualOccupancy; // Use rooms with updated occupancy
    if (searchTerm) {
      filtered = filtered.filter(room =>
        room.room_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        room.block.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    // The generic filter application handles 'room_quality' automatically
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== "all") {
        filtered = filtered.filter(room => room[key] === value);
      }
    });
    setFilteredRooms(filtered);
  };

  // Update applyFilters to run when assignments change too
  useEffect(() => {
    applyFilters();
  }, [rooms, searchTerm, filters, assignments]); // Add assignments to dependency array

  const handleSubmit = async (roomData) => {
    try {
      if (editingRoom) {
        await Room.update(editingRoom.id, roomData);
      } else {
        await Room.create(roomData);
      }
      setShowForm(false);
      setEditingRoom(null);
      setOccupantsForEdit([]); // Clear occupants on submit
      await loadRooms(); // Refetch after change
    } catch (error) {
      console.error('Error saving room:', error);
    }
  };

  const handleEdit = (room) => {
    // Find occupants for the selected room
    const roomAssignments = assignments.filter(a => a.room_id === room.room_number && a.status === 'active');
    const occupants = roomAssignments.map(assignment => {
      const employee = employees.find(e => e.employee_id === assignment.employee_id);
      return employee ? { ...employee, move_in_date: assignment.move_in_date } : null;
    }).filter(Boolean); // Filter out nulls if an employee isn't found

    setOccupantsForEdit(occupants);
    setEditingRoom(room);
    setShowForm(true);
  };

  const handleDelete = async (room) => {
    if (window.confirm(`${t('confirmDeleteRoom')} ${room.room_number}? ${t('cannotBeUndone')}`)) {
      try {
        await Room.delete(room.id);
        await loadRooms(); // Reload data after deletion
      } catch (error) {
        console.error('Error deleting room:', error);
        alert(t('errorDeletingRoom'));
      }
    }
  };

  const handleUpdateAllRooms = async () => {
    setIsUpdating(true);
    try {
      const [allRooms, allAssignments] = await Promise.all([
        Room.list(),
        Assignment.filter({ status: 'active' })
      ]);

      const roomUpdatePromises = allRooms.map(room => {
        const occupancies = allAssignments.filter(a => a.room_id === room.room_number).length;
        
        let newStatus = room.status; // Start with current status
        let updateData = { current_occupancy: occupancies };
        let shouldUpdate = false;

        // Always update current_occupancy if it has changed
        if (room.current_occupancy !== occupancies) {
          shouldUpdate = true;
        }

        // Only derive new status if the room is NOT in maintenance or reserved
        if (room.status !== 'maintenance' && room.status !== 'reserved') {
          if (occupancies === 0) {
            newStatus = 'available';
          } else if (occupancies >= room.capacity) {
            newStatus = 'occupied';
          } else {
            // If it has occupants but is not full, it's still considered available for more.
            newStatus = 'available'; 
          }

          if (room.status !== newStatus) {
            shouldUpdate = true;
            updateData.status = newStatus;
          }
        } 
        // If room is maintenance/reserved, its status is not changed by this function.
        // Its `current_occupancy` will still be updated if `shouldUpdate` is true from that check.

        if (shouldUpdate) {
          return Room.update(room.id, updateData);
        }
        return null;
      }).filter(Boolean);

      if (roomUpdatePromises.length > 0) {
        await Promise.all(roomUpdatePromises);
      }
      
      await loadRooms();
    } catch (error) {
        console.error('Error updating all rooms:', error);
    } finally {
        setIsUpdating(false);
    }
  };

  const handleFixAssignments = async () => {
    setIsUpdating(true);
    try {
        const allRooms = await Room.list();
        const allAssignments = await Assignment.filter({ status: 'active' });
        const allEmployees = await Employee.list();

        const employeeMap = new Map(allEmployees.map(e => [e.employee_id, e]));
        // const roomMap = new Map(allRooms.map(r => [r.room_number, r])); // Not strictly needed here

        let problemsToFix = [];

        // 1. Identify over-occupancy and gender mismatch problems
        for (const room of allRooms) {
            const occupantsAssignments = allAssignments.filter(a => a.room_id === room.room_number);
            
            // Gender Mismatch
            if (room.gender_restriction && room.gender_restriction !== 'mixed') { // Ensure gender_restriction exists
                for (const assignment of occupantsAssignments) {
                    const employee = employeeMap.get(assignment.employee_id);
                    if (employee && employee.gender !== room.gender_restriction) {
                        problemsToFix.push({ type: 'gender_mismatch', assignment, employee, oldRoom: room });
                    }
                }
            }

            // Over-occupancy
            if (room.capacity && occupantsAssignments.length > room.capacity) { // Ensure capacity exists
                const excessCount = occupantsAssignments.length - room.capacity;
                // Sort by move-in date descending to move out most recent occupants first
                const assignmentsToMove = occupantsAssignments.sort((a, b) => new Date(b.move_in_date).getTime() - new Date(a.move_in_date).getTime()).slice(0, excessCount);
                for (const assignment of assignmentsToMove) {
                    const employee = employeeMap.get(assignment.employee_id);
                    if (employee) {
                        problemsToFix.push({ type: 'over_occupied', assignment, employee, oldRoom: room });
                    }
                }
            }
        }
        
        if (problemsToFix.length === 0) {
            alert(t('noFixesNeeded'));
            setIsUpdating(false);
            return;
        }

        // 2. Find solutions
        // Initialize room availability based on current active assignments
        const roomAvailability = new Map(allRooms.map(r => {
            const occupiedSlots = allAssignments.filter(a => a.room_id === r.room_number).length;
            return [r.id, r.capacity - occupiedSlots];
        }));

        let fixesMade = 0;

        for (const problem of problemsToFix) {
            const suitableRooms = allRooms.filter(r => 
                r.status === 'available' &&
                r.capacity > 0 && // Ensure room has capacity
                (r.gender_restriction === problem.employee.gender || r.gender_restriction === 'mixed') &&
                (roomAvailability.get(r.id) || 0) > 0 // Check if there's actual capacity left after previous fixes
            ).sort((a, b) => {
                // Prioritize rooms with the same room_quality, then any other available room
                const qualityA = a.room_quality === problem.oldRoom.room_quality ? 0 : 1;
                const qualityB = b.room_quality === problem.oldRoom.room_quality ? 0 : 1;
                return qualityA - qualityB;
            });
            
            if (suitableRooms.length > 0) {
                const newRoom = suitableRooms[0];
                const today = new Date().toISOString().split('T')[0];

                // Calculate monthly deduction based on new room's quality
                let monthlyDeduction;
                switch(newRoom.room_quality) {
                    case 1: monthlyDeduction = 800; break;
                    case 2: monthlyDeduction = 1200; break;
                    case 3: monthlyDeduction = 1800; break;
                    default: monthlyDeduction = 0; // Fallback
                }

                // Create new assignment
                await Assignment.create({
                    employee_id: problem.employee.employee_id,
                    room_id: newRoom.room_number,
                    assignment_date: today,
                    move_in_date: today,
                    assignment_type: 'reassignment',
                    status: 'active',
                    assigned_by: 'System Fix',
                    monthly_deduction: monthlyDeduction
                });
                
                // Update old assignment to completed
                await Assignment.update(problem.assignment.id, { status: 'completed', move_out_date: today });

                // Update availability map for the new room
                roomAvailability.set(newRoom.id, (roomAvailability.get(newRoom.id) || 0) - 1);
                fixesMade++;
            }
        }
        
        if(fixesMade > 0) {
            alert(`${fixesMade} ${t('fixesApplied')}`);
            if(fixesMade < problemsToFix.length) {
                alert(t('unableToFixAll'));
            }
        } else {
            alert(t('unableToFixAll'));
        }

        await loadRooms(); // Reload data to reflect changes
    } catch (error) {
        console.error('Error fixing assignments:', error);
        alert(t('errorFixingAssignments')); // Provide user feedback for error
    } finally {
        setIsUpdating(false);
    }
  };

  const getStats = () => {
    const totalRooms = roomsWithActualOccupancy.length; // Use updated rooms
    const availableRooms = roomsWithActualOccupancy.filter(r => r.status === 'available').length;
    const occupiedRooms = roomsWithActualOccupancy.filter(r => r.status === 'occupied').length;
    const maintenanceRooms = roomsWithActualOccupancy.filter(r => r.status === 'maintenance').length;
    return { totalRooms, availableRooms, occupiedRooms, maintenanceRooms };
  };

  const handleViewOccupants = (room) => {
    const roomAssignments = assignments.filter(a => a.room_id === room.room_number && a.status === 'active');
    const occupants = roomAssignments.map(assignment => {
      const employee = employees.find(e => e.employee_id === assignment.employee_id);
      return employee ? { ...employee, move_in_date: assignment.move_in_date } : null;
    }).filter(Boolean);

    setSelectedRoom(room);
    setSelectedRoomOccupants(occupants);
    setShowOccupantsModal(true);
  };

  const handleImportData = async (data) => {
    try {
      const createdRooms = [];
      for (const roomData of data) {
        try {
          // Check for duplicate room numbers
          const existingRoom = rooms.find(r => r.room_number === roomData.room_number);
          if (!existingRoom) {
            const created = await Room.create(roomData);
            createdRooms.push(created);
          }
        } catch (error) {
          console.error(`Error creating room ${roomData.room_number}:`, error);
        }
      }
      
      if (createdRooms.length > 0) {
        await loadRooms();
        alert(`Successfully imported ${createdRooms.length} rooms.`);
      } else {
        alert('No new rooms were imported. All room numbers may already exist.');
      }
    } catch (error) {
      console.error('Error importing rooms:', error);
      alert('Error importing rooms. Please try again.');
    }
  };

  const getRoomTemplate = () => [
    {
      room_number: "A101",
      room_type: "double",
      block: "Block A",
      floor: 1,
      capacity: 2,
      gender_restriction: "male",
      room_quality: 2,
      amenities: "Wi-Fi,AC", // For CSV, represent array as comma-separated string
      status: "available",
      notes: "Sample room"
    }
  ];

  const stats = getStats();

  return (
    <div className={`p-4 md:p-6 w-full ${isDarkMode ? 'bg-slate-900' : 'bg-gradient-to-br from-emerald-50 to-green-50'}`}>
      <div className="max-w-7xl mx-auto space-y-8 w-full">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
        >
          <div>
            <h1 className={`text-3xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'} mb-2`}>{t('roomManagement')}</h1>
            <p className={isDarkMode ? 'text-slate-400' : 'text-slate-600'}>{t('manageAndMonitor')}</p>
          </div>
          {userRole === 'administrator' && (
            <div className="flex items-center gap-3">
              <Button
                onClick={() => setShowImporter(true)}
                variant="outline"
                className={`border-green-300 text-green-700 hover:bg-green-50 ${isDarkMode ? 'dark:border-green-700 dark:text-green-300 dark:hover:bg-green-900/50' : ''}`}
              >
                <Upload className="w-4 h-4 mr-2" />
                Import Excel
              </Button>
              <Button
                onClick={handleUpdateAllRooms}
                disabled={isUpdating}
                variant="outline"
                className={`border-blue-300 text-blue-700 hover:bg-blue-50 dark:border-blue-700 dark:text-blue-300 dark:hover:bg-blue-900/50`}
              >
                <RefreshCw className={`w-4 h-4 me-2 ${isUpdating ? 'animate-spin' : ''}`} />
                {isUpdating ? t('updating') : t('updateAll')}
              </Button>
              <Button
                onClick={handleFixAssignments}
                disabled={isUpdating}
                variant="outline"
                className={`border-blue-300 text-blue-700 hover:bg-blue-50 dark:border-blue-700 dark:text-blue-300 dark:hover:bg-blue-900/50`}
              >
                <RefreshCw className={`w-4 h-4 me-2 ${isUpdating ? 'animate-spin' : ''}`} />
                {isUpdating ? t('fixing') : t('fixAssignments')}
              </Button>
              <Button
                onClick={() => setShowForm(true)}
                className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 shadow-lg"
              >
                <Plus className="w-4 h-4 me-2" />
                {t('addNewRoom')}
              </Button>
            </div>
          )}
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className={`${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/90 border-0'} backdrop-blur-sm shadow-xl`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 ${isDarkMode ? 'bg-slate-700' : 'bg-green-100'} rounded-xl`}>
                    <Building2 className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{stats.totalRooms}</p>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{t('totalRoomsCount')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className={`${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/90 border-0'} backdrop-blur-sm shadow-xl`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 ${isDarkMode ? 'bg-slate-700' : 'bg-emerald-100'} rounded-xl`}>
                    <Users className="w-6 h-6 text-emerald-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{stats.availableRooms}</p>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{t('availableCount')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card className={`${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/90 border-0'} backdrop-blur-sm shadow-xl`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 ${isDarkMode ? 'bg-slate-700' : 'bg-red-100'} rounded-xl`}>
                    <MapPin className="w-6 h-6 text-red-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{stats.occupiedRooms}</p>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{t('occupiedCount')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <Card className={`${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/90 border-0'} backdrop-blur-sm shadow-xl`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 ${isDarkMode ? 'bg-slate-700' : 'bg-orange-100'} rounded-xl`}>
                    <Wrench className="w-6 h-6 text-orange-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{stats.maintenanceRooms}</p>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{t('maintenanceCount')}</p>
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
                placeholder={t('searchRooms')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`ps-10 backdrop-blur-sm shadow-lg w-full ${isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-100' : 'bg-white/90 border-0'}`}
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === "grid" ? "default" : "outline"}
              size="icon"
              onClick={() => setViewMode("grid")}
              className={viewMode === "grid" ? "bg-green-500 hover:bg-green-600 text-white" : "border-green-300 text-green-700 hover:bg-green-50"}
            >
              <Grid3X3 className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "outline"}
              size="icon"
              onClick={() => setViewMode("list")}
              className={viewMode === "list" ? "bg-green-500 hover:bg-green-600 text-white" : "border-green-300 text-green-700 hover:bg-green-50"}
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
        </motion.div>

        <RoomFilters filters={filters} onFiltersChange={setFilters} />

        <AnimatePresence>
          {showForm && userRole === 'administrator' && (
            <RoomForm
              room={editingRoom}
              allRooms={rooms} // Pass all rooms for duplicate check
              occupants={occupantsForEdit}
              onSubmit={handleSubmit}
              onCancel={() => {
                setShowForm(false);
                setEditingRoom(null);
                setOccupantsForEdit([]);
              }}
            />
          )}
        </AnimatePresence>

        {/* Room Occupants Modal */}
        <AnimatePresence>
          {showOccupantsModal && selectedRoom && (
            <RoomOccupantsModal
              room={selectedRoom}
              occupants={selectedRoomOccupants}
              onClose={() => {
                setShowOccupantsModal(false);
                setSelectedRoom(null);
                setSelectedRoomOccupants([]);
              }}
            />
          )}
        </AnimatePresence>

        <ExcelImporter
          isOpen={showImporter}
          onClose={() => setShowImporter(false)}
          onImport={handleImportData}
          entityName="Room"
          jsonSchema={{
            type: "object",
            properties: {
              room_number: { type: "string" },
              room_type: { type: "string", enum: ["single", "double", "triple", "quad", "suite"] },
              block: { type: "string" },
              floor: { type: "integer" },
              capacity: { type: "integer" },
              gender_restriction: { type: "string", enum: ["male", "female", "mixed"] },
              room_quality: { type: "integer", enum: [1, 2, 3] },
              amenities: { type: "string" }, // Expecting comma-separated string from Excel
              status: { type: "string", enum: ["available", "occupied", "maintenance", "reserved"] },
              notes: { type: "string" }
            },
            required: ["room_number", "room_type", "block", "capacity", "gender_restriction"]
          }}
          templateData={getRoomTemplate()}
        />

        <RoomGrid
          rooms={filteredRooms}
          isLoading={isLoading}
          viewMode={viewMode}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onViewOccupants={handleViewOccupants}
          userRole={userRole}
        />
      </div>
    </div>
  );
}
