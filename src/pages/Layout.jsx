

import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  LayoutDashboard, 
  Building2, 
  Users, 
  UserCheck, 
  Wrench, 
  Calculator, 
  Settings,
  Home, 
  Bell,
  Shield,
  User as UserIcon,
  Replace,
  Utensils, // Added Utensils icon
  Car, // Added Car icon
  Megaphone, // Added Megaphone icon
  History // Added History icon
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { LanguageProvider } from "@/components/LanguageProvider";
import { DarkModeProvider, useDarkMode } from "@/components/DarkModeProvider";
import { useLanguage } from "@/components/LanguageProvider";
import { useTranslations } from "@/components/translations";
import { Button } from "@/components/ui/button";

const AppLayout = ({ children }) => {
  const location = useLocation();
  const { language } = useLanguage();
  const { isDarkMode } = useDarkMode();
  const { t } = useTranslations(language);
  const [userRole, setUserRole] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRedirecting, setIsRedirecting] = useState(false);

  // Check if current page is welcome page
  const isWelcomePage = location.pathname === '/welcome';

  useEffect(() => {
    checkUserRole();
  }, []);

  const checkUserRole = async () => {
    try {
      const user = await User.me();
      const role = user?.app_role || null;
      setUserRole(role);
      
      // Update user's last seen status if it's been a while
      const now = new Date();
      const lastSeen = user.last_seen_at ? new Date(user.last_seen_at) : null;
      // Only update if last seen was more than 5 minutes ago to avoid spamming updates
      if (!lastSeen || (now.getTime() - lastSeen.getTime()) > 5 * 60 * 1000) {
        await User.updateMyUserData({ last_seen_at: now.toISOString() });
      }
      
      // Redirect employees to announcements if they're on dashboard/home
      if (role === 'employee' && (location.pathname === '/' || location.pathname === '/dashboard')) {
        setIsRedirecting(true); // Set redirecting state
        window.location.href = '/announcements';
      }
    } catch (error) {
      console.error('Error checking user role:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // If user hasn't selected a role, redirect to welcome page (unless already there)
  if (!isLoading && !userRole && !isWelcomePage) {
    window.location.href = '/welcome';
    return null;
  }

  // Show loading while checking role or redirecting
  if (isLoading || isRedirecting) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${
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

  // If on welcome page, render without navigation
  if (isWelcomePage) {
    return (
      <div className="min-h-screen">
        {children}
      </div>
    );
  }

  // Navigation items based on role
  const getNavigationItems = () => {
    if (userRole === 'administrator') {
      return [
        { title: t('dashboard'), url: createPageUrl("dashboard"), icon: LayoutDashboard },
        { title: t('roomManagement'), url: createPageUrl("Rooms"), icon: Building2 },
        { title: t('employees'), url: createPageUrl("Employees"), icon: Users },
        { title: t('assignments'), url: createPageUrl("Assignments"), icon: UserCheck },
        { title: t('transferRequests'), url: createPageUrl("TransferRequests"), icon: Replace },
        { title: t('maintenance'), url: createPageUrl("Maintenance"), icon: Wrench },
        { title: t('deductions'), url: createPageUrl("Deductions"), icon: Calculator },
        { title: t('meals'), url: createPageUrl("Meals"), icon: Utensils }, // Added for admin
        { title: t('transportation'), url: createPageUrl("Transportation"), icon: Car }, // Added for admin
        { title: t('userActivity'), url: createPageUrl("UserActivity"), icon: History },
        { title: t('settings'), url: createPageUrl("Settings"), icon: Settings },
      ];
    } else {
      // Employee navigation
      return [
        { title: t('announcements'), url: createPageUrl("announcements"), icon: Megaphone },
        { title: t('housing'), url: createPageUrl("Housing"), icon: Building2 },
        { title: t('maintenance'), url: createPageUrl("Maintenance"), icon: Wrench },
        { title: t('meals'), url: createPageUrl("Meals"), icon: Utensils },
        { title: t('transportation'), url: createPageUrl("Transportation"), icon: Car },
        { title: t('settings'), url: createPageUrl("Settings"), icon: Settings },
      ];
    }
  };

  const navigationItems = getNavigationItems();

  return (
    <SidebarProvider>
      <div className={`min-h-screen flex w-full ${
        isDarkMode 
          ? 'bg-gradient-to-br from-slate-900 to-slate-800' 
          : 'bg-gradient-to-br from-emerald-50 to-green-50'
      } ${language === 'ar' ? 'flex-row-reverse' : 'flex-row'}`}>
        <style>{`
          :root {
            --primary: ${isDarkMode ? '34 197 94' : '34 197 94'};
            --primary-foreground: 255 255 255;
            --secondary: ${isDarkMode ? '22 163 74' : '22 163 74'};
            --accent: ${isDarkMode ? '34 197 94' : '34 197 94'};
            --muted: ${isDarkMode ? '30 41 59' : '240 253 244'};
            --border: ${isDarkMode ? '51 65 85' : '187 247 208'};
            --green-600: 22 163 74;
            --green-700: 21 128 61;
          }
          
          ${language === 'ar' ? `
            .sidebar-rtl {
              border-left: 1px solid ${isDarkMode ? 'rgb(51 65 85)' : 'rgb(187 247 208)'};
              border-right: none;
            }
          ` : ''}
        `}</style>
        
        <Sidebar className={`${language === 'ar' ? 'sidebar-rtl' : `border-r ${isDarkMode ? 'border-slate-700' : 'border-green-200'}`} ${
          isDarkMode ? 'bg-slate-800/90' : 'bg-white/90'
        } backdrop-blur-md`}>
          <SidebarHeader className={`${isDarkMode ? 'border-slate-700' : 'border-green-200'} border-b p-6`}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-green-600 to-green-700 rounded-xl flex items-center justify-center shadow-lg">
                <Home className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className={`font-bold text-lg ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
                  {t('housingManager')}
                </h2>
                <div className="flex items-center gap-2">
                  <p className={`text-xs font-medium ${isDarkMode ? 'text-green-400' : 'text-green-600'}`}>
                    {t('staffAccommodationSystem')}
                  </p>
                  <Badge className={userRole === 'administrator' 
                    ? (isDarkMode ? 'bg-blue-900 text-blue-200' : 'bg-blue-100 text-blue-700')
                    : (isDarkMode ? 'bg-green-900 text-green-200' : 'bg-green-100 text-green-700')
                  }>
                    {userRole === 'administrator' ? (
                      <><Shield className="w-3 h-3 mr-1" />{t('admin')}</>
                    ) : (
                      <><UserIcon className="w-3 h-3 mr-1" />{t('employee')}</>
                    )}
                  </Badge>
                </div>
              </div>
            </div>
          </SidebarHeader>
          
          <SidebarContent className="p-4">
            <SidebarGroup>
              <SidebarGroupLabel className={`text-xs font-bold uppercase tracking-wider px-3 py-3 ${
                isDarkMode ? 'text-green-400' : 'text-green-700'
              }`}>
                {t('navigation')}
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu className="space-y-1">
                  {navigationItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton 
                        asChild 
                        className={`transition-all duration-200 rounded-xl px-4 py-3 ${
                          (location.pathname === item.url || 
                           (item.url === '/dashboard' && location.pathname === '/') ||
                           (item.url === '/announcements' && location.pathname === '/' && userRole === 'employee'))
                            ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg' 
                            : (isDarkMode 
                                ? 'text-slate-300 hover:bg-slate-700 hover:text-green-400'
                                : 'text-slate-700 hover:bg-green-50 hover:text-green-700'
                              )
                        }`}
                      >
                        <Link to={item.url} className="flex items-center gap-3">
                          <item.icon className="w-5 h-5" />
                          <span className="font-semibold">{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            {userRole === 'administrator' && (
              <SidebarGroup className="mt-8">
                <SidebarGroupLabel className={`text-xs font-bold uppercase tracking-wider px-3 py-3 ${
                  isDarkMode ? 'text-green-400' : 'text-green-700'
                }`}>
                  {t('quickStats')}
                </SidebarGroupLabel>
                <SidebarGroupContent>
                  <div className="px-3 space-y-3">
                    <div className={`flex items-center justify-between p-3 rounded-lg border ${
                      isDarkMode 
                        ? 'bg-gradient-to-r from-slate-800 to-slate-700 border-slate-600'
                        : 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-100'
                    }`}>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span className={`text-sm font-medium ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                          {t('availableRooms')}
                        </span>
                      </div>
                      <Badge className="bg-green-500 text-white">0</Badge>
                    </div>
                    <div className={`flex items-center justify-between p-3 rounded-lg border ${
                      isDarkMode 
                        ? 'bg-gradient-to-r from-slate-800 to-slate-700 border-slate-600'
                        : 'bg-gradient-to-r from-emerald-50 to-green-50 border-green-100'
                    }`}>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                        <span className={`text-sm font-medium ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                          {t('occupancyRate')}
                        </span>
                      </div>
                      <Badge className="bg-emerald-500 text-white">0%</Badge>
                    </div>
                    <div className={`flex items-center justify-between p-3 rounded-lg border ${
                      isDarkMode 
                        ? 'bg-gradient-to-r from-slate-800 to-slate-700 border-slate-600'
                        : 'bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-100'
                    }`}>
                      <div className="flex items-center gap-2">
                        <Bell className="w-4 h-4 text-amber-500" />
                        <span className={`text-sm font-medium ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                          {t('pending')} {t('maintenanceRequests')}
                        </span>
                      </div>
                      <Badge className="bg-amber-500 text-white">0</Badge>
                    </div>
                  </div>
                </SidebarGroupContent>
              </SidebarGroup>
            )}
          </SidebarContent>

          <SidebarFooter className={`${isDarkMode ? 'border-slate-700' : 'border-green-200'} border-t p-6`}>
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 bg-gradient-to-br ${
                userRole === 'administrator' ? 'from-blue-400 to-blue-500' : 'from-green-400 to-green-500'
              } rounded-full flex items-center justify-center`}>
                {userRole === 'administrator' ? (
                  <Shield className="w-5 h-5 text-white" />
                ) : (
                  <UserIcon className="w-5 h-5 text-white" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className={`font-semibold text-sm truncate ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
                    {userRole === 'administrator' ? t('administrator') : t('employee')}
                  </p>
                  <Button 
                    asChild 
                    variant="ghost" 
                    size="icon" 
                    className={`w-7 h-7 ${
                      isDarkMode 
                        ? 'text-slate-400 hover:bg-slate-700 hover:text-green-400'
                        : 'text-slate-500 hover:bg-green-100 hover:text-green-600'
                    }`} 
                    title={t('switchRole')}
                  >
                    <Link to={createPageUrl('welcome')}>
                      <Replace className="w-4 h-4" />
                    </Link>
                  </Button>
                </div>
                <p className={`text-xs truncate ${isDarkMode ? 'text-green-400' : 'text-green-600'}`}>
                  {t('housingManagement')}
                </p>
              </div>
            </div>
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col w-full min-w-0">
          <header className={`${
            isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/90 border-green-200'
          } backdrop-blur-md px-6 py-4 md:hidden border-b`}>
            <div className="flex items-center gap-4">
              <SidebarTrigger className={`p-2 rounded-lg transition-colors duration-200 ${
                isDarkMode ? 'hover:bg-slate-700' : 'hover:bg-green-100'
              }`} />
              <h1 className={`text-xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
                {t('housingManager')}
              </h1>
            </div>
          </header>

          <div className="flex-1 overflow-auto w-full">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  )
}

export default function Layout({ children }) {
  return (
    <LanguageProvider>
      <DarkModeProvider>
        <AppLayout>{children}</AppLayout>
      </DarkModeProvider>
    </LanguageProvider>
  )
}

