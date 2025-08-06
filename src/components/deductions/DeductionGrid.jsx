import React from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Calculator, 
  DollarSign,
  Calendar,
  User,
  FileText,
  Trash2 // Add Trash2 icon
} from "lucide-react";
import { format } from "date-fns";
import { useLanguage } from "@/components/LanguageProvider";
import { useTranslations } from "@/components/translations";

const DeductionCard = ({ deduction, employee, room, onEdit, onDelete, userRole, index, t, language }) => {

  const getStatusBadge = (status) => {
    const statusConfig = {
      'pending': { className: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
      'processed': { className: 'bg-green-100 text-green-700 border-green-200' },
      'cancelled': { className: 'bg-red-100 text-red-700 border-red-200' }
    };

    const config = statusConfig[status] || statusConfig.pending;
    return <Badge className={config.className}>{t(status)}</Badge>;
  };

  const getTypeBadge = (type) => {
    const typeConfig = {
      'housing': { className: 'bg-blue-100 text-blue-700', icon: '🏠' },
      'meal': { className: 'bg-green-100 text-green-700', icon: '🍽️' },
      'transportation': { className: 'bg-purple-100 text-purple-700', icon: '🚗' },
      'other': { className: 'bg-slate-100 text-slate-700', icon: '📄' }
    };

    const config = typeConfig[type] || typeConfig.other;
    return (
      <Badge className={config.className}>
        <span className="mr-1">{config.icon}</span>
        {t(type)}
      </Badge>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
    >
      <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
        <CardHeader className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-green-500 rounded-full flex items-center justify-center shadow-lg text-white">
                <Calculator className="w-6 h-6" />
              </div>
              <div>
                <CardTitle className="text-lg font-bold text-slate-900">
                  {employee?.full_name || t('unknownEmployee')}
                </CardTitle>
                <p className="text-sm text-slate-600">{employee?.employee_id} • Room {room?.room_number || 'N/A'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {getStatusBadge(deduction.status)}
              {userRole === 'administrator' && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onDelete(deduction)}
                  className="text-red-500 hover:text-red-700 hover:bg-red-50 w-8 h-8"
                  title={t('delete')}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="p-6 pt-0 space-y-3">
          <div className="flex items-center justify-between">
            {getTypeBadge(deduction.deduction_type)}
            <span className="text-xl font-bold text-slate-800">
              {deduction.amount} <span className="text-sm font-normal">{t('sar')}</span>
            </span>
          </div>
          
          <div className="flex items-center gap-2 text-sm text-slate-700">
            <FileText className="w-4 h-4 text-green-500" />
            <p className="line-clamp-1">{deduction.description}</p>
          </div>
          
          <div className="flex items-center gap-2 text-sm text-slate-700">
            <Calendar className="w-4 h-4 text-green-500" />
            <span>{t('month')}: {format(new Date(deduction.deduction_month.replace(/-/g, '/')), 'MMMM yyyy')}</span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default function DeductionGrid({ deductions, employees, rooms, isLoading, onEdit, onDelete, userRole }) {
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

  if (deductions.length === 0) {
    return (
      <div className="text-center py-12">
        <Calculator className="w-16 h-16 mx-auto text-slate-300 mb-4" />
        <h3 className="text-lg font-semibold text-slate-900 mb-2">{t('noDeductionsFound')}</h3>
        <p className="text-slate-500">{t('tryAdjustingFilters')}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {deductions.map((deduction, index) => {
        const employee = employees.find(e => e.id === deduction.employee_id);
        // Extract room number from description if available
        const roomMatch = deduction.description?.match(/Room (\w+)/);
        const roomNumber = roomMatch ? roomMatch[1] : null;
        const room = rooms?.find(r => r.room_number === roomNumber);
        
        return(
          <DeductionCard
            key={deduction.id}
            deduction={deduction}
            employee={employee}
            room={room}
            onEdit={onEdit}
            onDelete={onDelete}
            userRole={userRole}
            index={index}
            t={t}
            language={language}
          />
        );
      })}
    </div>
  );
}