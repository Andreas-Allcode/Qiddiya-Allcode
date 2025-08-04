
import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Settings as SettingsIcon,
  Globe,
  LogOut,
  User as UserIcon,
  Bell,
  Moon,
  Sun,
  Shield,
  Download,
  Trash2
} from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "@/components/LanguageProvider";
import { useTranslations } from "@/components/translations";
import { useDarkMode } from "@/components/DarkModeProvider";

export default function Settings() {
  const { language, setLanguage } = useLanguage();
  const { isDarkMode, toggleDarkMode } = useDarkMode();
  const { t } = useTranslations(language); // Initialize translations hook
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [settings, setSettings] = useState({
    notifications: true,
    autoAssignments: true,
    emailNotifications: true
  });

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    setIsLoading(true);
    try {
      const userData = await User.me();
      setUser(userData);

      // The LanguageProvider and DarkModeProvider now handle loading their respective initial states.
      // This page only needs to load the *other* settings.
      if (userData.settings) {
        // Destructure to remove darkMode from the settings object
        // that this component manages, as useDarkMode manages its own state.
        const { darkMode, ...otherUserSettingProps } = userData.settings;
        setSettings(prev => ({ ...prev, ...otherUserSettingProps }));
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSettingChange = async (key, value) => {
    // Update the local state for immediate UI feedback
    if (key === 'language') {
      setLanguage(value);
    } else if (key === 'darkMode') {
      toggleDarkMode(); // useDarkMode manages persistence and state for dark mode
      return; // Early exit, no need to update this component's 'settings' state or re-persist via User.updateMyUserData
    } else {
      setSettings(prev => ({ ...prev, [key]: value })); // Update local state for other settings
    }

    // Persist *only* the settings managed by this component
    // (i.e., not 'darkMode' as it's handled by useDarkMode)
    if (key !== 'darkMode') {
      try {
        // Create a fresh settings object to save, explicitly remove darkMode if it exists
        const currentSettingsToSave = { ...settings };
        delete currentSettingsToSave.darkMode;

        const settingsToSave = { ...currentSettingsToSave, [key]: value };
        if (key === 'language') {
          settingsToSave.language = value; // Language is also special, ensures it's included properly
        }
        await User.updateMyUserData({ settings: settingsToSave });
      } catch (error) {
        console.error('Error saving settings:', error);
      }
    }
  };

  const handleLogout = async () => {
    try {
      await User.logout();
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };

  const languages = [
    { code: 'en', name: t('english'), flag: '🇺🇸' },
    { code: 'ar', name: t('arabic'), flag: '🇸🇦' },
  ];

  if (isLoading) {
    return (
      <div className={`min-h-screen p-6 flex items-center justify-center ${
        isDarkMode
          ? 'bg-gradient-to-br from-slate-900 to-slate-800'
          : 'bg-gradient-to-br from-emerald-50 to-green-50'
      }`}>
        <div className={isDarkMode ? 'text-lg text-slate-300' : 'text-lg text-slate-600'}>
          {t('loading')}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4"
        >
          <div className="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg">
            <SettingsIcon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className={`text-3xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
              {t('settingsTitle')}
            </h1>
            <p className={isDarkMode ? 'text-slate-400' : 'text-slate-600'}>
              {t('manageAccountPreferences')}
            </p>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-1"
          >
            <Card className={`${
              isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/90 border-0'
            } backdrop-blur-sm shadow-xl`}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserIcon className="w-5 h-5 text-green-600" />
                  <span className={isDarkMode ? 'text-slate-100' : 'text-slate-900'}>
                    {t('profileInformation')}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl font-bold text-white">
                      {user?.full_name?.charAt(0)?.toUpperCase() || 'A'}
                    </span>
                  </div>
                  <h3 className={`font-semibold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
                    {user?.full_name || t('administrator')}
                  </h3>
                  <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                    {user?.email || 'admin@company.com'}
                  </p>
                  <div className="mt-2">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      isDarkMode ? 'bg-green-900 text-green-200' : 'bg-green-100 text-green-800'
                    }`}>
                      <Shield className="w-3 h-3 me-1" />
                      {user?.app_role === 'administrator' ? t('administrator') : t('employee')}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2 space-y-6"
          >
            <Card className={`${
              isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/90 border-0'
            } backdrop-blur-sm shadow-xl`}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="w-5 h-5 text-green-600" />
                  <span className={isDarkMode ? 'text-slate-100' : 'text-slate-900'}>
                    {t('languageAndRegion')}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="language" className={isDarkMode ? 'text-slate-200' : 'text-slate-700'}>
                    {t('displayLanguage')}
                  </Label>
                  <Select
                    value={language}
                    onValueChange={(value) => handleSettingChange('language', value)}
                  >
                    <SelectTrigger className={isDarkMode ? 'bg-slate-700 border-slate-600 text-slate-200' : ''}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className={isDarkMode ? 'bg-slate-700 border-slate-600' : ''}>
                      {languages.map(lang => (
                        <SelectItem key={lang.code} value={lang.code} className={isDarkMode ? 'text-slate-200 focus:bg-slate-600' : ''}>
                          <div className="flex items-center gap-2">
                            <span>{lang.flag}</span>
                            <span>{lang.name}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Card className={`${
              isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/90 border-0'
            } backdrop-blur-sm shadow-xl`}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="w-5 h-5 text-green-600" />
                  <span className={isDarkMode ? 'text-slate-100' : 'text-slate-900'}>
                    {t('notifications')}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="notifications" className={isDarkMode ? 'text-slate-200' : 'text-slate-700'}>
                      {t('pushNotifications')}
                    </Label>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                      {t('receiveNotificationsFor')}
                    </p>
                  </div>
                  <Switch
                    id="notifications"
                    checked={settings.notifications}
                    onCheckedChange={(checked) => handleSettingChange('notifications', checked)}
                  />
                </div>
                <Separator className={isDarkMode ? 'bg-slate-700' : ''} />
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="emailNotifications" className={isDarkMode ? 'text-slate-200' : 'text-slate-700'}>
                      {t('emailNotifications')}
                    </Label>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                      {t('getEmailUpdates')}
                    </p>
                  </div>
                  <Switch
                    id="emailNotifications"
                    checked={settings.emailNotifications}
                    onCheckedChange={(checked) => handleSettingChange('emailNotifications', checked)}
                  />
                </div>
              </CardContent>
            </Card>

            <Card className={`${
              isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/90 border-0'
            } backdrop-blur-sm shadow-xl`}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <SettingsIcon className="w-5 h-5 text-green-600" />
                  <span className={isDarkMode ? 'text-slate-100' : 'text-slate-900'}>
                    {t('systemPreferences')}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="darkMode" className={isDarkMode ? 'text-slate-200' : 'text-slate-700'}>
                      {t('darkMode')}
                    </Label>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                      {t('switchToDarkTheme')}
                    </p>
                  </div>
                  <Switch
                    id="darkMode"
                    checked={isDarkMode}
                    onCheckedChange={() => handleSettingChange('darkMode', !isDarkMode)}
                  />
                </div>
                <Separator className={isDarkMode ? 'bg-slate-700' : ''} />
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="autoAssignments" className={isDarkMode ? 'text-slate-200' : 'text-slate-700'}>
                      {t('autoAssignments')}
                    </Label>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                      {t('enableAutomatic')}
                    </p>
                  </div>
                  <Switch
                    id="autoAssignments"
                    checked={settings.autoAssignments}
                    onCheckedChange={(checked) => handleSettingChange('autoAssignments', checked)}
                  />
                </div>
              </CardContent>
            </Card>

            <Card className={`${
              isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/90 border-0'
            } backdrop-blur-sm shadow-xl`}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Download className="w-5 h-5 text-green-600" />
                  <span className={isDarkMode ? 'text-slate-100' : 'text-slate-900'}>
                    {t('dataManagement')}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Button variant="outline" className={`justify-start ${isDarkMode ? 'bg-slate-700 border-slate-600 text-slate-200 hover:bg-slate-600' : ''}`}>
                    <Download className="w-4 h-4 me-2" />
                    {t('exportData')}
                  </Button>
                  <Button variant="outline" className={`justify-start ${isDarkMode ? 'bg-slate-700 border-slate-600 text-slate-200 hover:bg-slate-600' : ''}`}>
                    <Download className="w-4 h-4 me-2" />
                    {t('generateReport')}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className={`${
              isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/90 border-0'
            } backdrop-blur-sm shadow-xl`}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-red-600">
                  <LogOut className="w-5 h-5" />
                  <span className={isDarkMode ? 'text-red-400' : 'text-red-600'}>
                    {t('accountActions')}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col gap-3">
                  <Button
                    onClick={handleLogout}
                    className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white justify-start"
                  >
                    <LogOut className="w-4 h-4 me-2" />
                    {t('signOut')}
                  </Button>
                  <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    {t('redirectToLogin')}
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
