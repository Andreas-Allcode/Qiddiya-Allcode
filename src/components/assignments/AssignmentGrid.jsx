
import React from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  UserCheck, 
  Edit, 
  Trash2,
  User,
  Home,
  Calendar,
  DollarSign
} from "lucide-react";
import { format } from "date-fns";
import { useLanguage } from "@/components/LanguageProvider";
import { useDarkMode } from "@/components/DarkModeProvider";
import { useTranslations } from "@/components/translations";

const AssignmentCard = ({ assignment, employee, room, onEdit, onDelete, userRole, index, t, isDarkMode }) => {

  const getStatusBadge = (status) => {
    const statusConfig = {
      'active': 'bg-green-100 text-green-700 border-green-200',
      'pending': 'bg-yellow-100 text-yellow-700 border-yellow-200',
      'completed': 'bg-blue-100 text-blue-700 border-blue-200',
      'cancelled': 'bg-red-100 text-red-700 border-red-200'
    };
    return <Badge className={statusConfig[status] || 'bg-gray-100'}>{t(status)}</Badge>;
  };

  const getQualityBadge = (quality) => {
    if (!quality) return null;
    const qualityConfig = {
      1: 'bg-amber-100 text-amber-700 border-amber-200',
      2: 'bg-blue-100 text-blue-700 border-blue-200', 
      3: 'bg-purple-100 text-purple-700 border-purple-200'
    };
    const qualityText = {
      1: t('basic'),
      2: t('standard'), 
      3: t('premium')
    };
    return <Badge className={qualityConfig[quality] || 'bg-gray-100'}>{qualityText[quality]}</Badge>;
  };

  // Helper function to safely parse dates without timezone issues
  const parseDate = (dateString) => {
    if (!dateString) return null;
    // Parse YYYY-MM-DD format without timezone conversion
    const [year, month, day] = dateString.split('-').map(Number);
    return new Date(year, month - 1, day);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className={`${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/90 border-0'} backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300`}>
        <CardHeader className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-purple-500 rounded-full flex items-center justify-center shadow-lg text-white">
                <UserCheck className="w-6 h-6" />
              </div>
              <div>
                <CardTitle className={`text-lg font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
                  {employee?.full_name || t('unknownEmployee')}
                </CardTitle>
                <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{t('room')} {room?.room_number || 'N/A'}</p>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              {getStatusBadge(assignment.status)}
              {room?.room_quality && getQualityBadge(room.room_quality)}
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="p-6 pt-0 space-y-3">
          <div className={`flex items-center gap-2 text-sm ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
            <Calendar className="w-4 h-4 text-purple-500" />
            <span>{t('assignedOn')}: {format(parseDate(assignment.assignment_date), 'dd MMM yyyy')}</span>
          </div>
           {assignment.move_in_date && (
            <div className={`flex items-center gap-2 text-sm ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
              <Calendar className="w-4 h-4 text-purple-500" />
              <span>{t('movedInOn')}: {format(parseDate(assignment.move_in_date), 'dd MMM yyyy')}</span>
            </div>
          )}
           {assignment.move_out_date && (
            <div className={`flex items-center gap-2 text-sm ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
              <Calendar className="w-4 h-4 text-purple-500" />
              <span>{t('moveOutDate')}: {format(parseDate(assignment.move_out_date), 'dd MMM yyyy')}</span>
            </div>
          )}
          <div className={`flex items-center gap-2 text-sm ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
            <DollarSign className="w-4 h-4 text-purple-500" />
            <span>{t('monthlyDeduction')}: {assignment.monthly_deduction} {t('sar')}</span>
          </div>
          {userRole === 'administrator' && (
            <div className="flex gap-2 mt-4">
              <Button variant="outline" size="sm" className="flex-1" onClick={() => onEdit(assignment)}>
                <Edit className="w-3 h-3 mr-2" />
                {t('edit')}
              </Button>
              <Button variant="outline" size="sm" className="flex-1 border-red-300 text-red-700 hover:bg-red-50" onClick={() => onDelete(assignment)}>
                <Trash2 className="w-3 h-3 mr-2" />
                {t('delete')}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default function AssignmentGrid({ assignments, employees, rooms, isLoading, onEdit, onDelete, userRole }) {
  const { language } = useLanguage();
  const { t } = useTranslations(language);
  const { isDarkMode } = useDarkMode();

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

  if (assignments.length === 0) {
    return (
      <div className="text-center py-12">
        <UserCheck className={`w-16 h-16 mx-auto ${isDarkMode ? 'text-slate-600' : 'text-slate-300'} mb-4`} />
        <h3 className={`text-lg font-semibold ${isDarkMode ? 'text-slate-200' : 'text-slate-900'} mb-2`}>{t('noAssignmentsFound')}</h3>
        <p className={isDarkMode ? 'text-slate-400' : 'text-slate-500'}>{t('tryAdjustingFilters')}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {assignments.map((assignment, index) => {
        const employee = employees.find(e => e.employee_id === assignment.employee_id);
        const room = rooms.find(r => r.room_number === assignment.room_id);
        return (
          <AssignmentCard
            key={assignment.id}
            assignment={assignment}
            employee={employee}
            room={room}
            onEdit={onEdit}
            onDelete={onDelete}
            userRole={userRole}
            index={index}
            t={t}
            isDarkMode={isDarkMode}
          />
        );
      })}
    </div>
  );
}
