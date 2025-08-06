
import React from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Users, 
  Edit, 
  Trash2, 
  MapPin,
  Calendar,
  Briefcase,
  Hash,
  Mail,
  Phone,
  UserCheck,
  Clock,
  AlertCircle,
  FileText,
  Eye,
  CalendarCheck,
  Gift
} from "lucide-react";
import { format } from "date-fns";
import { useLanguage } from "@/components/LanguageProvider";
import { useTranslations } from "@/components/translations";

// Helper function to parse YYYY-MM-DD string as UTC to avoid timezone shifts
const parseAsUTCDate = (dateString) => {
  if (!dateString || !/^\d{4}-\d{2}-\d{2}$/.test(dateString)) return null;
  const [year, month, day] = dateString.split('-').map(Number);
  // Create a date at noon UTC to safely avoid all timezone and DST boundary issues
  return new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
};

const EmployeeCard = ({ employee, onEdit, onDelete, onApprove, onReject, userRole, index, t }) => {
  const getStatusBadge = (status, employeeStatus) => {
    // Show employee status if it's "new"
    if (employeeStatus === 'new') {
      return (
        <Badge className="bg-orange-100 text-orange-700 border-orange-200">
          <AlertCircle className="w-3 h-3 mr-1" />
          Pending Approval
        </Badge>
      );
    }
    
    const statusConfig = {
      'assigned': 'bg-green-100 text-green-700 border-green-200',
      'pending': 'bg-yellow-100 text-yellow-700 border-yellow-200',
      'not_required': 'bg-slate-100 text-slate-700 border-slate-200'
    };

    const statusIcons = {
      'assigned': <UserCheck className="w-3 h-3 mr-1" />,
      'pending': <Clock className="w-3 h-3 mr-1" />,
      'not_required': <AlertCircle className="w-3 h-3 mr-1" />
    }
    
    return (
      <Badge className={statusConfig[status] || 'bg-gray-100'}>
        {statusIcons[status]}
        {t(status)}
      </Badge>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300 h-full flex flex-col">
        <CardHeader className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-500 rounded-full flex items-center justify-center shadow-lg text-white">
                {employee.full_name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <CardTitle className="text-lg font-bold text-slate-900">
                  {employee.full_name}
                </CardTitle>
                <p className="text-sm text-slate-600">{t(employee.department)}</p>
              </div>
            </div>
            {getStatusBadge(employee.housing_status, employee.status)}
          </div>
        </CardHeader>
        
        <CardContent className="p-6 pt-0 flex-grow space-y-3">
          <div className="flex items-center gap-2 text-sm text-slate-700">
            <Hash className="w-4 h-4 text-blue-500" />
            <span>{t('employeeId')}: {employee.employee_id}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-700">
            <Briefcase className="w-4 h-4 text-blue-500" />
            <span>{t(employee.job_grade)}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-700">
            <Mail className="w-4 h-4 text-blue-500" />
            <span>{employee.email || 'N/A'}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-700">
            <Phone className="w-4 h-4 text-blue-500" />
            <span>{employee.contact_number || 'N/A'}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-700">
            <Calendar className="w-4 h-4 text-blue-500" />
            <span>{t('hiredOn')}: {employee.hire_date ? format(parseAsUTCDate(employee.hire_date), 'dd MMM yyyy') : 'N/A'}</span>
          </div>
          
          {/* Check-in Date */}
          {employee.check_in_date && (
            <div className="flex items-center gap-2 text-sm text-slate-700">
              <CalendarCheck className="w-4 h-4 text-green-500" />
              <span>Check-in: {format(parseAsUTCDate(employee.check_in_date), 'dd MMM yyyy')}</span>
            </div>
          )}
          
          {/* Free Days */}
          {employee.free_days && (
            <div className="flex items-center gap-2 text-sm text-slate-700">
              <Gift className="w-4 h-4 text-purple-500" />
              <span>Free days: {employee.free_days}</span>
            </div>
          )}
          
          {/* Documents indicator */}
          {employee.documents && employee.documents.length > 0 && (
            <div className="flex items-center gap-2 text-sm text-slate-700">
              <FileText className="w-4 h-4 text-green-500" />
              <span>{employee.documents.length} {t('documents')}</span>
            </div>
          )}
        </CardContent>
        
        {userRole === 'administrator' && (
          <CardFooter className="p-6 pt-0">
            {employee.status === 'new' ? (
              <div className="flex gap-2 w-full">
                <Button size="sm" className="flex-1 bg-green-600 hover:bg-green-700 text-white" onClick={() => onApprove(employee)}>
                  <UserCheck className="w-3 h-3 mr-2" />
                  Approve
                </Button>
                <Button variant="outline" size="sm" className="flex-1 border-red-300 text-red-700 hover:bg-red-50" onClick={() => onReject(employee)}>
                  <Trash2 className="w-3 h-3 mr-2" />
                  Reject
                </Button>
              </div>
            ) : (
              <div className="flex gap-2 w-full">
                <Button variant="outline" size="sm" className="flex-1" onClick={() => onEdit(employee)}>
                  <Edit className="w-3 h-3 mr-2" />
                  {t('edit')}
                </Button>
                <Button variant="outline" size="sm" className="flex-1 border-red-300 text-red-700 hover:bg-red-50" onClick={() => onDelete(employee)}>
                  <Trash2 className="w-3 h-3 mr-2" />
                  {t('delete')}
                </Button>
              </div>
            )}
          </CardFooter>
        )}
      </Card>
    </motion.div>
  );
};

export default function EmployeeGrid({ employees, isLoading, onEdit, onDelete, onApprove, onReject, userRole }) {
  const { language } = useLanguage();
  const { t } = useTranslations(language);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array(6).fill(0).map((_, i) => (
          <Card key={i} className="p-6">
            <Skeleton className="h-8 w-24 mb-4" />
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-2/3" />
          </Card>
        ))}
      </div>
    );
  }

  if (employees.length === 0) {
    return (
      <div className="text-center py-12">
        <Users className="w-16 h-16 mx-auto text-slate-300 mb-4" />
        <h3 className="text-lg font-semibold text-slate-900 mb-2">{t('noEmployeesFound')}</h3>
        <p className="text-slate-500">{t('tryAdjustingFilters')}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {employees.map((employee, index) => (
        <EmployeeCard
          key={employee.id}
          employee={employee}
          onEdit={onEdit}
          onDelete={onDelete}
          onApprove={onApprove}
          onReject={onReject}
          userRole={userRole}
          index={index}
          t={t}
        />
      ))}
    </div>
  );
}
