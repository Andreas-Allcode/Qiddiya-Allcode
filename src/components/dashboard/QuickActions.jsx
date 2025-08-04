
import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Plus,
  Zap,
  Wrench,
  Users
} from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "@/components/LanguageProvider";
import { useDarkMode } from "@/components/DarkModeProvider";
import { useTranslations } from "@/components/translations";

const ActionItem = ({ icon, title, description, link, delay, userRole, adminOnly, isDarkMode }) => {
  const { language } = useLanguage();
  const { t } = useTranslations(language);

  if (adminOnly && userRole !== 'administrator') {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
    >
      <Link to={link}>
        <div className={`flex items-center gap-4 p-4 rounded-xl transition-all duration-300 ${isDarkMode ? 'bg-slate-800 hover:bg-slate-700' : 'bg-white/50 hover:bg-white/80'}`}>
          <div className={`p-3 rounded-xl ${isDarkMode ? 'bg-slate-700' : 'bg-green-100'}`}>
            {icon}
          </div>
          <div>
            <h3 className={`font-semibold ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>{title}</h3>
            <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{description}</p>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default function QuickActions({ userRole }) {
  const { language } = useLanguage();
  const { t } = useTranslations(language);
  const { isDarkMode } = useDarkMode();

  const actions = [
    { 
      icon: <Plus className="w-5 h-5 text-green-600" />,
      title: t('addNewRoom'),
      description: t('registerNewRoom'),
      link: createPageUrl('Rooms'),
      adminOnly: true
    },
    { 
      icon: <Users className="w-5 h-5 text-green-600" />,
      title: t('addEmployee'),
      description: t('registerNewStaff'),
      link: createPageUrl('Employees'),
      adminOnly: true
    },
    { 
      icon: <Zap className="w-5 h-5 text-green-600" />,
      title: t('autoAssignment'),
      description: t('smartRoomAllocation'),
      link: createPageUrl('Assignments'),
      adminOnly: true
    },
    { 
      icon: <Wrench className="w-5 h-5 text-green-600" />,
      title: t('reportIssue'),
      description: t('submitMaintenanceRequest'),
      link: createPageUrl('Maintenance'),
      adminOnly: false
    }
  ];

  return (
    <Card className={`${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/90 border-0'} backdrop-blur-sm shadow-xl`}>
      <CardHeader>
        <CardTitle className={isDarkMode ? 'text-slate-100' : 'text-black'}>{t('quickActions')}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {actions.map((action, index) => (
          <ActionItem 
            key={index} 
            icon={action.icon} 
            title={action.title} 
            description={action.description} 
            link={action.link} 
            delay={0.1 * (index + 1)}
            userRole={userRole}
            adminOnly={action.adminOnly}
            isDarkMode={isDarkMode}
          />
        ))}
      </CardContent>
    </Card>
  );
}
