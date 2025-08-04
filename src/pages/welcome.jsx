import React, { useState } from "react";
import { User } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Shield, 
  User as UserIcon, 
  Building2, 
  ArrowRight,
  Settings,
  Wrench
} from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "@/components/LanguageProvider";
import { useDarkMode } from "@/components/DarkModeProvider";
import { useTranslations } from "@/components/translations";

export default function Welcome() {
  const { language } = useLanguage();
  const { isDarkMode } = useDarkMode();
  const { t } = useTranslations(language);
  const [isLoading, setIsLoading] = useState(false);

  const handleRoleSelection = async (role) => {
    setIsLoading(true);
    try {
      await User.updateMyUserData({ 
        app_role: role,
        role_selected_at: new Date().toISOString()
      });
      
      window.location.href = '/dashboard';
    } catch (error) {
      console.error('Error setting role:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`min-h-screen p-6 flex items-center justify-center ${
      isDarkMode 
        ? 'bg-gradient-to-br from-slate-900 to-slate-800' 
        : 'bg-gradient-to-br from-emerald-50 to-green-50'
    }`}>
      <div className="w-full max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-green-600 to-green-700 rounded-2xl flex items-center justify-center shadow-lg">
              <Building2 className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className={`text-4xl font-bold mb-4 ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
            {t('housingManager')}
          </h1>
          <p className={`text-xl mb-2 ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
            {t('staffAccommodationSystem')}
          </p>
          <p className={`text-lg ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            {t('selectYourRole')}
          </p>
        </motion.div>

        {/* Role Selection Cards */}
        <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          {/* Administrator Card */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className={`${
              isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/90 border-0'
            } backdrop-blur-sm shadow-xl hover:shadow-2xl transition-all duration-300 group cursor-pointer h-full`}>
              <CardHeader className="p-8 text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-105 transition-transform duration-300">
                  <Shield className="w-10 h-10 text-white" />
                </div>
                <CardTitle className={`text-2xl font-bold mb-2 ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
                  {t('administrator')}
                </CardTitle>
                <Badge className={isDarkMode ? 'bg-blue-900 text-blue-200 border-blue-800' : 'bg-blue-100 text-blue-700 border-blue-200'}>
                  {t('fullAccess')}
                </Badge>
              </CardHeader>
              
              <CardContent className="p-8 pt-0">
                <p className={`mb-6 text-center ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                  {t('administratorDescription')}
                </p>
                
                <div className="space-y-3 mb-8">
                  <div className={`flex items-center gap-3 text-sm ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    {t('manageRoomsAndEmployees')}
                  </div>
                  <div className={`flex items-center gap-3 text-sm ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    {t('handleAssignments')}
                  </div>
                  <div className={`flex items-center gap-3 text-sm ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    {t('processMaintenanceRequests')}
                  </div>
                  <div className={`flex items-center gap-3 text-sm ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    {t('manageDeductions')}
                  </div>
                  <div className={`flex items-center gap-3 text-sm ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    {t('viewReportsAndAnalytics')}
                  </div>
                </div>
                
                <Button 
                  onClick={() => handleRoleSelection('administrator')}
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold py-3 shadow-lg"
                >
                  {isLoading ? t('loading') : (
                    <>
                      {t('continueAsAdmin')}
                      <ArrowRight className="w-4 h-4 ml-2 rtl:rotate-180" />
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </motion.div>

          {/* Employee Card */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className={`${
              isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/90 border-0'
            } backdrop-blur-sm shadow-xl hover:shadow-2xl transition-all duration-300 group cursor-pointer h-full`}>
              <CardHeader className="p-8 text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-105 transition-transform duration-300">
                  <UserIcon className="w-10 h-10 text-white" />
                </div>
                <CardTitle className={`text-2xl font-bold mb-2 ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
                  {t('employee')}
                </CardTitle>
                <Badge className={isDarkMode ? 'bg-green-900 text-green-200 border-green-800' : 'bg-green-100 text-green-700 border-green-200'}>
                  {t('limitedAccess')}
                </Badge>
              </CardHeader>
              
              <CardContent className="p-8 pt-0">
                <p className={`mb-6 text-center ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                  {t('employeeDescription')}
                </p>
                
                <div className="space-y-3 mb-8">
                  <div className={`flex items-center gap-3 text-sm ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                    <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                    {t('submitMaintenanceRequests')}
                  </div>
                  <div className={`flex items-center gap-3 text-sm ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                    <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                    {t('viewOwnRequests')}
                  </div>
                  <div className={`flex items-center gap-3 text-sm ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                    <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                    {t('trackRequestStatus')}
                  </div>
                  <div className={`flex items-center gap-3 text-sm ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>
                    <div className="w-2 h-2 bg-slate-300 rounded-full"></div>
                    <span className="line-through">{t('noRoomManagement')}</span>
                  </div>
                  <div className={`flex items-center gap-3 text-sm ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>
                    <div className="w-2 h-2 bg-slate-300 rounded-full"></div>
                    <span className="line-through">{t('noEmployeeManagement')}</span>
                  </div>
                </div>
                
                <Button 
                  onClick={() => handleRoleSelection('employee')}
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold py-3 shadow-lg"
                >
                  {isLoading ? t('loading') : (
                    <>
                      {t('continueAsEmployee')}
                      <ArrowRight className="w-4 h-4 ml-2 rtl:rotate-180" />
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="text-center mt-12"
        >
          <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            {t('roleSelectionNote')}
          </p>
          <div className="flex items-center justify-center gap-2 mt-4">
            <Settings className={`w-4 h-4 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`} />
            <span className={`text-xs ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
              {t('changeRoleInSettings')}
            </span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}