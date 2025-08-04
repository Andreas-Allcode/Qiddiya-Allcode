import React from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Wrench, 
  MapPin,
  Calendar,
  Clock,
  CheckCircle,
  AlertTriangle
} from "lucide-react";
import { format } from "date-fns";
import { useLanguage } from "@/components/LanguageProvider";
import { useTranslations } from "@/components/translations";

const EmployeeMaintenanceCard = ({ request, index, t }) => {
  const getStatusBadge = (status) => {
    const statusConfig = {
      'submitted': { className: 'bg-yellow-100 text-yellow-700 border-yellow-200', icon: Clock },
      'acknowledged': { className: 'bg-blue-100 text-blue-700 border-blue-200', icon: CheckCircle },  
      'in_progress': { className: 'bg-purple-100 text-purple-700 border-purple-200', icon: Wrench },
      'completed': { className: 'bg-green-100 text-green-700 border-green-200', icon: CheckCircle },
      'escalated': { className: 'bg-red-100 text-red-700 border-red-200', icon: AlertTriangle },
      'cancelled': { className: 'bg-slate-100 text-slate-700 border-slate-200', icon: Clock }
    };

    const config = statusConfig[status] || statusConfig.submitted;
    const IconComponent = config.icon;
    
    return (
      <Badge className={config.className}>
        <IconComponent className="w-3 h-3 mr-1" />
        {t(status)}
      </Badge>
    );
  };

  const getPriorityBadge = (priority) => {
    const priorityConfig = {
      'low': { className: 'bg-green-100 text-green-700' },
      'medium': { className: 'bg-yellow-100 text-yellow-700' },
      'high': { className: 'bg-orange-100 text-orange-700' },
      'urgent': { className: 'bg-red-100 text-red-700' }
    };

    const config = priorityConfig[priority] || priorityConfig.medium;
    return <Badge className={config.className}>{t(priority)}</Badge>;
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'electrical': return '⚡';
      case 'plumbing': return '🔧';
      case 'cleaning': return '🧹';
      case 'security': return '🔒';
      case 'air_conditioning': return '❄️';
      case 'furniture': return '🪑';
      case 'laundry': return '👕';
      case 'food': return '🍽️';
      default: return '🔧';
    }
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
              <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-red-500 rounded-full flex items-center justify-center shadow-lg text-xl">
                {getCategoryIcon(request.category)}
              </div>
              <div>
                <CardTitle className="text-lg font-bold text-slate-900">
                  {request.request_title}
                </CardTitle>
                <p className="text-sm text-slate-600">{t(request.category)}</p>
              </div>
            </div>
            {getStatusBadge(request.status)}
          </div>
        </CardHeader>
        
        <CardContent className="p-6 pt-0">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              {getPriorityBadge(request.priority)}
              {request.cost && (
                <span className="text-sm font-semibold text-slate-700">
                  {request.cost} {t('sar')}
                </span>
              )}
            </div>
            
            <p className="text-sm text-slate-600 line-clamp-3">
              {request.description}
            </p>
            
            <div className="space-y-2">
              {request.location && (
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-slate-500" />
                  <span className="text-sm text-slate-600">{request.location}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-500" />
                <span className="text-sm text-slate-600">
                  {t('submittedOn')} {format(new Date(request.created_date), 'MMM dd, yyyy')}
                </span>
              </div>
              {request.estimated_completion && (
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-slate-500" />
                  <span className="text-sm text-slate-600">
                    {t('estimatedCompletion')} {format(new Date(request.estimated_completion), 'MMM dd, yyyy')}
                  </span>
                </div>
              )}
              {request.assigned_to && (
                <div className="flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-slate-500" />
                  <span className="text-sm text-slate-600">
                    {t('assignedTo')}: {request.assigned_to}
                  </span>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default function EmployeeMaintenanceGrid({ requests, isLoading }) {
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

  if (requests.length === 0) {
    return (
      <div className="text-center py-12">
        <Wrench className="w-16 h-16 mx-auto text-slate-300 mb-4" />
        <h3 className="text-lg font-semibold text-slate-900 mb-2">{t('noRequestsYet')}</h3>
        <p className="text-slate-500">{t('submitFirstRequest')}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {requests.map((request, index) => (
        <EmployeeMaintenanceCard
          key={request.id}
          request={request}
          index={index}
          t={t}
        />
      ))}
    </div>
  );
}