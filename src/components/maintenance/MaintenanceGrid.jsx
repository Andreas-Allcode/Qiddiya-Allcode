import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Wrench, 
  Edit, 
  Calendar,
  MapPin,
  User,
  DollarSign,
  AlertCircle,
  Clock,
  CheckCircle
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

const MaintenanceCard = ({ request, onEdit, index }) => {
  const getStatusBadge = (status) => {
    const statusConfig = {
      'submitted': 'bg-blue-100 text-blue-700 border-blue-200',
      'acknowledged': 'bg-yellow-100 text-yellow-700 border-yellow-200',
      'in_progress': 'bg-purple-100 text-purple-700 border-purple-200',
      'completed': 'bg-green-100 text-green-700 border-green-200',
      'escalated': 'bg-red-100 text-red-700 border-red-200',
      'cancelled': 'bg-slate-100 text-slate-700 border-slate-200'
    };
    
    return (
      <Badge className={statusConfig[status] || 'bg-slate-100 text-slate-700'}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getPriorityBadge = (priority) => {
    const priorityConfig = {
      'urgent': 'bg-red-500 text-white',
      'high': 'bg-orange-500 text-white',
      'medium': 'bg-yellow-500 text-white',
      'low': 'bg-blue-500 text-white'
    };
    
    return (
      <Badge className={priorityConfig[priority] || 'bg-slate-500 text-white'}>
        {priority.charAt(0).toUpperCase() + priority.slice(1)}
      </Badge>
    );
  };

  const getCategoryIcon = (category) => {
    const icons = {
      'electrical': '⚡',
      'plumbing': '🔧',
      'air_conditioning': '❄️',
      'cleaning': '🧹',
      'security': '🔒',
      'laundry': '👔',
      'food': '🍽️',
      'furniture': '🪑',
      'general': '🔧'
    };
    return icons[category] || '🔧';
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
                <span className="text-lg">{getCategoryIcon(request.category)}</span>
                {request.request_title}
              </CardTitle>
              <p className="text-sm text-slate-600 mt-1">#{request.id?.slice(-8) || 'N/A'}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onEdit(request)}
              className="opacity-0 group-hover:opacity-100 transition-opacity duration-200"
            >
              <Edit className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-6 pt-0">
          <div className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              {getStatusBadge(request.status)}
              {getPriorityBadge(request.priority)}
            </div>
            
            <p className="text-sm text-slate-700 line-clamp-2">
              {request.description}
            </p>

            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-slate-500" />
                <span className="text-slate-700">Submitted by: {request.submitted_by}</span>
              </div>
              
              {request.location && (
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-slate-500" />
                  <span className="text-slate-700">{request.location}</span>
                </div>
              )}

              {request.room_id && (
                <div className="flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-slate-500" />
                  <span className="text-slate-700">Room: {request.room_id}</span>
                </div>
              )}

              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-500" />
                <span className="text-slate-700">
                  {format(new Date(request.created_date), 'MMM dd, yyyy')}
                </span>
              </div>

              {request.estimated_completion && (
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-blue-500" />
                  <span className="text-slate-700">
                    Est. completion: {format(new Date(request.estimated_completion), 'MMM dd, yyyy')}
                  </span>
                </div>
              )}

              {request.actual_completion && (
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-slate-700">
                    Completed: {format(new Date(request.actual_completion), 'MMM dd, yyyy')}
                  </span>
                </div>
              )}

              {request.cost && (
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-slate-500" />
                  <span className="text-slate-700 font-medium">{request.cost} SAR</span>
                </div>
              )}
            </div>

            {request.assigned_to && (
              <div className="pt-2 border-t">
                <p className="text-xs text-slate-500">
                  Assigned to: {request.assigned_to}
                </p>
              </div>
            )}

            {request.escalation_reason && (
              <div className="pt-2 border-t">
                <div className="flex items-center gap-1 text-sm text-red-600">
                  <AlertCircle className="w-4 h-4" />
                  <span className="font-medium">Escalated:</span>
                </div>
                <p className="text-sm text-red-700 mt-1">{request.escalation_reason}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default function MaintenanceGrid({ requests, isLoading, onEdit }) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array(6).fill(0).map((_, i) => (
          <Card key={i} className="p-6">
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <Skeleton className="h-6 w-40 mb-2" />
                  <Skeleton className="h-4 w-20" />
                </div>
                <Skeleton className="h-8 w-8" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            </div>
          </Card>
        ))}
      </div>
    );
  }

  if (requests.length === 0) {
    return (
      <div className="text-center py-12">
        <Wrench className="w-16 h-16 mx-auto text-slate-300 mb-4" />
        <h3 className="text-lg font-semibold text-slate-900 mb-2">No maintenance requests found</h3>
        <p className="text-slate-600">Try adjusting your search or filter criteria</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <AnimatePresence>
        {requests.map((request, index) => (
          <MaintenanceCard
            key={request.id}
            request={request}
            onEdit={onEdit}
            index={index}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}