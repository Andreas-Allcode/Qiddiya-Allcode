import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  UserCheck, 
  Edit, 
  Calendar,
  Building2,
  User,
  DollarSign
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

const AssignmentCard = ({ assignment, employees, rooms, onEdit, index }) => {
  const employee = employees.find(e => e.employee_id === assignment.employee_id);
  const room = rooms.find(r => r.room_number === assignment.room_id);

  const getStatusBadge = (status) => {
    const statusConfig = {
      'active': 'bg-green-100 text-green-700 border-green-200',
      'pending': 'bg-yellow-100 text-yellow-700 border-yellow-200',
      'completed': 'bg-blue-100 text-blue-700 border-blue-200',
      'cancelled': 'bg-red-100 text-red-700 border-red-200'
    };
    
    return (
      <Badge className={statusConfig[status] || 'bg-slate-100 text-slate-700'}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'automatic':
        return '🤖';
      case 'manual':
        return '👤';
      case 'reassignment':
        return '🔄';
      default:
        return '📋';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300 group">
        <CardHeader className="p-6">
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="flex items-center gap-2 text-slate-900">
                <UserCheck className="w-5 h-5 text-blue-500" />
                {employee?.full_name || 'Unknown Employee'}
              </CardTitle>
              <p className="text-sm text-slate-600 mt-1">
                ID: {assignment.employee_id} → Room {assignment.room_id}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onEdit(assignment)}
              className="opacity-0 group-hover:opacity-100 transition-opacity duration-200"
            >
              <Edit className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-6 pt-0">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              {getStatusBadge(assignment.status)}
              <div className="flex items-center gap-2 text-sm">
                <span>{getTypeIcon(assignment.assignment_type)}</span>
                <span className="text-slate-600 capitalize">{assignment.assignment_type}</span>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <User className="w-4 h-4 text-slate-500" />
                <span className="text-slate-700">{employee?.department || 'Unknown Dept'}</span>
                <Badge variant="outline" className="text-xs">
                  {employee?.job_grade?.replace('grade_', 'Grade ') || 'N/A'}
                </Badge>
              </div>
              
              <div className="flex items-center gap-2 text-sm">
                <Building2 className="w-4 h-4 text-slate-500" />
                <span className="text-slate-700">
                  {room?.block || 'Unknown Block'} - {room?.room_type?.replace('_', ' ') || 'Unknown Type'}
                  {room && ` (${room.current_occupancy}/${room.capacity})`}
                </span>
              </div>

              <div className="flex items-center gap-2 text-sm">
                <Calendar className="w-4 h-4 text-slate-500" />
                <span className="text-slate-700">
                  Assigned: {format(new Date(assignment.assignment_date), 'MMM dd, yyyy')}
                </span>
              </div>

              {assignment.move_in_date && (
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="w-4 h-4 text-green-500" />
                  <span className="text-slate-700">
                    Moved in: {format(new Date(assignment.move_in_date), 'MMM dd, yyyy')}
                  </span>
                </div>
              )}

              <div className="flex items-center gap-2 text-sm">
                <DollarSign className="w-4 h-4 text-slate-500" />
                <span className="text-slate-700 font-medium">
                  {assignment.monthly_deduction} SAR/month
                </span>
              </div>
            </div>

            {assignment.assigned_by && (
              <div className="pt-2 border-t">
                <p className="text-xs text-slate-500">
                  Assigned by: {assignment.assigned_by}
                </p>
              </div>
            )}

            {assignment.notes && (
              <div className="pt-2 border-t">
                <p className="text-sm text-slate-700">{assignment.notes}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default function AssignmentGrid({ assignments, employees, rooms, isLoading, onEdit }) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array(6).fill(0).map((_, i) => (
          <Card key={i} className="p-6">
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <Skeleton className="h-6 w-40 mb-2" />
                  <Skeleton className="h-4 w-32" />
                </div>
                <Skeleton className="h-8 w-8" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-6 w-20" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            </div>
          </Card>
        ))}
      </div>
    );
  }

  if (assignments.length === 0) {
    return (
      <div className="text-center py-12">
        <UserCheck className="w-16 h-16 mx-auto text-slate-300 mb-4" />
        <h3 className="text-lg font-semibold text-slate-900 mb-2">No assignments found</h3>
        <p className="text-slate-600">Try adjusting your search criteria</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <AnimatePresence>
        {assignments.map((assignment, index) => (
          <AssignmentCard
            key={assignment.id}
            assignment={assignment}
            employees={employees}
            rooms={rooms}
            onEdit={onEdit}
            index={index}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}