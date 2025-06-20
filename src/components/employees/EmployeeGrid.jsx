import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  User, 
  Edit, 
  Mail,
  Phone,
  Building,
  Calendar,
  Star
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

const EmployeeCard = ({ employee, onEdit, index }) => {
  const getStatusBadge = (status) => {
    const statusConfig = {
      'assigned': 'bg-green-100 text-green-700 border-green-200',
      'pending': 'bg-yellow-100 text-yellow-700 border-yellow-200',
      'not_required': 'bg-slate-100 text-slate-700 border-slate-200'
    };
    
    return (
      <Badge className={statusConfig[status] || 'bg-slate-100 text-slate-700'}>
        {status.replace('_', ' ').charAt(0).toUpperCase() + status.replace('_', ' ').slice(1)}
      </Badge>
    );
  };

  const getGradeBadge = (grade) => {
    const gradeNum = parseInt(grade.replace('grade_', ''));
    const isHighGrade = gradeNum >= 7;
    
    return (
      <Badge className={isHighGrade ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}>
        {isHighGrade && <Star className="w-3 h-3 mr-1" />}
        Grade {gradeNum}
      </Badge>
    );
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
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                {employee.full_name.charAt(0).toUpperCase()}
              </div>
              <div>
                <CardTitle className="text-slate-900">{employee.full_name}</CardTitle>
                <p className="text-sm text-slate-600">ID: {employee.employee_id}</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onEdit(employee)}
              className="opacity-0 group-hover:opacity-100 transition-opacity duration-200"
            >
              <Edit className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-6 pt-0">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              {getStatusBadge(employee.housing_status)}
              {getGradeBadge(employee.job_grade)}
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <Building className="w-4 h-4 text-slate-500" />
                <span className="text-slate-700">{employee.department}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <User className="w-4 h-4 text-slate-500" />
                <span className="text-slate-700 capitalize">{employee.gender} • {employee.nationality}</span>
              </div>
              {employee.contact_number && (
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="w-4 h-4 text-slate-500" />
                  <span className="text-slate-700">{employee.contact_number}</span>
                </div>
              )}
              {employee.email && (
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="w-4 h-4 text-slate-500" />
                  <span className="text-slate-700 truncate">{employee.email}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="w-4 h-4 text-slate-500" />
                <span className="text-slate-700">
                  Hired: {format(new Date(employee.hire_date), 'MMM dd, yyyy')}
                </span>
              </div>
            </div>

            {employee.priority_score > 0 && (
              <div className="flex items-center justify-between pt-2 border-t">
                <span className="text-sm text-slate-600">Priority Score:</span>
                <Badge variant="outline" className="font-mono">
                  {employee.priority_score}
                </Badge>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default function EmployeeGrid({ employees, isLoading, onEdit }) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array(6).fill(0).map((_, i) => (
          <Card key={i} className="p-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Skeleton className="w-12 h-12 rounded-full" />
                <div>
                  <Skeleton className="h-5 w-32 mb-2" />
                  <Skeleton className="h-4 w-20" />
                </div>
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

  if (employees.length === 0) {
    return (
      <div className="text-center py-12">
        <User className="w-16 h-16 mx-auto text-slate-300 mb-4" />
        <h3 className="text-lg font-semibold text-slate-900 mb-2">No employees found</h3>
        <p className="text-slate-600">Try adjusting your search or filter criteria</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <AnimatePresence>
        {employees.map((employee, index) => (
          <EmployeeCard
            key={employee.id}
            employee={employee}
            onEdit={onEdit}
            index={index}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}