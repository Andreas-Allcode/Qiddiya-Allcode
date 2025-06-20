import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Calculator, 
  Edit, 
  Calendar,
  User,
  DollarSign,
  CheckCircle,
  Clock,
  XCircle
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

const DeductionCard = ({ deduction, employees, onEdit, index }) => {
  const employee = employees.find(e => e.employee_id === deduction.employee_id);

  const getStatusBadge = (status) => {
    const statusConfig = {
      'pending': 'bg-yellow-100 text-yellow-700 border-yellow-200',
      'processed': 'bg-green-100 text-green-700 border-green-200',
      'cancelled': 'bg-red-100 text-red-700 border-red-200'
    };
    
    return (
      <Badge className={statusConfig[status] || 'bg-slate-100 text-slate-700'}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getTypeBadge = (type) => {
    const typeConfig = {
      'housing': 'bg-blue-100 text-blue-700',
      'meal': 'bg-orange-100 text-orange-700',
      'transportation': 'bg-purple-100 text-purple-700',
      'other': 'bg-slate-100 text-slate-700'
    };
    
    return (
      <Badge className={typeConfig[type] || 'bg-slate-100 text-slate-700'}>
        {type.charAt(0).toUpperCase() + type.slice(1)}
      </Badge>
    );
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'processed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'cancelled':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Calculator className="w-4 h-4 text-slate-500" />;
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
                {getStatusIcon(deduction.status)}
                {employee?.full_name || 'Unknown Employee'}
              </CardTitle>
              <p className="text-sm text-slate-600 mt-1">
                {deduction.employee_id} • {format(new Date(deduction.deduction_month), 'MMMM yyyy')}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onEdit(deduction)}
              className="opacity-0 group-hover:opacity-100 transition-opacity duration-200"
            >
              <Edit className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-6 pt-0">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              {getStatusBadge(deduction.status)}
              {getTypeBadge(deduction.deduction_type)}
            </div>
            
            <div className="flex items-center justify-center p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg">
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-2xl font-bold text-green-600">
                  <DollarSign className="w-6 h-6" />
                  {deduction.amount.toFixed(2)}
                </div>
                <div className="text-sm text-green-600 font-medium">SAR</div>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-slate-500" />
                <span className="text-slate-700">{employee?.department || 'Unknown Dept'}</span>
                {employee?.job_grade && (
                  <Badge variant="outline" className="text-xs">
                    {employee.job_grade.replace('grade_', 'Grade ')}
                  </Badge>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-500" />
                <span className="text-slate-700">
                  Deduction month: {format(new Date(deduction.deduction_month), 'MMM yyyy')}
                </span>
              </div>

              {deduction.processed_date && (
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-slate-700">
                    Processed: {format(new Date(deduction.processed_date), 'MMM dd, yyyy')}
                  </span>
                </div>
              )}
            </div>

            {deduction.description && (
              <div className="pt-2 border-t">
                <p className="text-sm text-slate-700">{deduction.description}</p>
              </div>
            )}

            {deduction.notes && (
              <div className="pt-2 border-t">
                <p className="text-xs text-slate-500">{deduction.notes}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default function DeductionGrid({ deductions, employees, isLoading, onEdit }) {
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
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            </div>
          </Card>
        ))}
      </div>
    );
  }

  if (deductions.length === 0) {
    return (
      <div className="text-center py-12">
        <Calculator className="w-16 h-16 mx-auto text-slate-300 mb-4" />
        <h3 className="text-lg font-semibold text-slate-900 mb-2">No deductions found</h3>
        <p className="text-slate-600">Try adjusting your search or filter criteria</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <AnimatePresence>
        {deductions.map((deduction, index) => (
          <DeductionCard
            key={deduction.id}
            deduction={deduction}
            employees={employees}
            onEdit={onEdit}
            index={index}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}