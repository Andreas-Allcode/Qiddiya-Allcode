
import React from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Wrench, 
  Edit, 
  MapPin,
  Calendar,
  AlertCircle,
  User,
  Clock
} from "lucide-react";
import { format } from "date-fns";
import { useLanguage } from "@/components/LanguageProvider";
import { useTranslations } from "@/components/translations";

const MaintenanceCard = ({ request, onEdit, userRole, index, t, language }) => {
  const getStatusBadge = (status) => {
    const statusConfig = {
      'submitted': { className: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
      'acknowledged': { className: 'bg-blue-100 text-blue-700 border-blue-200' },  
      'in_progress': { className: 'bg-purple-100 text-purple-700 border-purple-200' },
      'completed': { className: 'bg-green-100 text-green-700 border-green-200' },
      'escalated': { className: 'bg-red-100 text-red-700 border-red-200' },
      'cancelled': { className: 'bg-slate-100 text-slate-700 border-slate-200' }
    };

    const config = statusConfig[status] || statusConfig.submitted;
    return <Badge className={config.className}>{t(status)}</Badge>;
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

  // Function to translate common maintenance request patterns
  const translateRequestTitle = (title) => {
    if (!title) return '';
    
    const dictionary = {
      'Broken Desk Chair': 'كرسي مكتب مكسور',
      'Clogged Bathroom Drain': 'انسداد في مصرف الحمام',
      'Air Conditioning Not Working': 'المكيف لا يعمل',
      'Leaky Faucet': 'صنبور يسرب',
      'Burnt Out Light Bulb': 'لمبة محروقة',
      'WiFi Connection Issues': 'مشاكل في اتصال الواي فاي',
      'Door Lock Broken': 'قفل الباب مكسور',
      'Window Won\'t Close': 'النافذة لا تُغلق',
      'Noisy Refrigerator': 'ثلاجة تصدر ضوضاء',
      'Heating Not Working': 'التدفئة لا تعمل'
    };

    const reverseDictionary = Object.fromEntries(
      Object.entries(dictionary).map(([en, ar]) => [ar, en])
    );

    if (language === 'ar') {
      const enKey = Object.keys(dictionary).find(k => k.toLowerCase() === title.toLowerCase());
      if (enKey) {
        return dictionary[enKey];
      }
    } else { // language is 'en'
      if (reverseDictionary[title]) {
        return reverseDictionary[title];
      }
    }

    return title;
  };

  const translateDescription = (description) => {
    if (!description) return '';
    
    const dictionary = {
      'Chair is broken and uncomfortable': 'الكرسي مكسور وغير مريح',
      'Water drains very slowly': 'الماء يتصرف ببطء شديد',
      'Not cooling properly': 'لا يبرد بشكل صحيح',
      'Constant dripping sound': 'صوت تنقيط مستمر',
      'Flickering light in the main room': 'ضوء متقطع في الغرفة الرئيسية',
      'Internet connection is unstable': 'اتصال الإنترنت غير مستقر'
    };
    
    const reverseDictionary = Object.fromEntries(
      Object.entries(dictionary).map(([en, ar]) => [ar, en])
    );

    if (language === 'ar') {
      const enKey = Object.keys(dictionary).find(k => k.toLowerCase() === description.toLowerCase());
      if (enKey) {
        return dictionary[enKey];
      }
    } else { // language is 'en'
      if (reverseDictionary[description]) {
        return reverseDictionary[description];
      }
    }

    return description;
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
                  {translateRequestTitle(request.request_title)}
                </CardTitle>
                <p className="text-sm text-slate-600">{t(request.category)}</p>
              </div>
            </div>
            {getStatusBadge(request.status)}
          </div>
        </CardHeader>
        
        <CardContent className="p-6 pt-0 space-y-3">
          <div className="flex items-center justify-between">
            {getPriorityBadge(request.priority)}
            {request.cost && (
              <span className="text-sm font-semibold text-slate-700">
                {request.cost} {t('sar')}
              </span>
            )}
          </div>
          
          <p className="text-sm text-slate-600 line-clamp-3">
            {translateDescription(request.description)}
          </p>
          
          <div className="border-t pt-3 space-y-2">
            {request.location && (
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-slate-500" />
                <span className="text-sm text-slate-600">{request.location}</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-slate-500" />
              <span className="text-sm text-slate-600">{t('submittedBy')}: {request.submitted_by}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-500" />
              <span className="text-sm text-slate-600">
                {t('submittedOn')} {format(new Date(request.created_date), 'MMM dd, yyyy')}
              </span>
            </div>
            {request.assigned_to && (
              <div className="flex items-center gap-2">
                <Wrench className="w-4 h-4 text-slate-500" />
                <span className="text-sm text-slate-600">
                  {t('assignedTo')}: {request.assigned_to}
                </span>
              </div>
            )}
          </div>
          {userRole === 'administrator' && (
            <Button variant="outline" size="sm" className="w-full mt-4" onClick={() => onEdit(request)}>
              <Edit className="w-3 h-3 mr-2" />
              {t('editRequest')}
            </Button>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default function MaintenanceGrid({ requests, isLoading, onEdit, userRole }) {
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
        <h3 className="text-lg font-semibold text-slate-900 mb-2">{t('noMaintenanceFound')}</h3>
        <p className="text-slate-500">{t('tryAdjustingFilters')}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {requests.map((request, index) => (
        <MaintenanceCard
          key={request.id}
          request={request}
          onEdit={onEdit}
          userRole={userRole}
          index={index}
          t={t}
          language={language}
        />
      ))}
    </div>
  );
}
