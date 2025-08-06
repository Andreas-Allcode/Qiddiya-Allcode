
import React, { useState, useEffect } from "react";
import { Transportation as TransportationEntity, User } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Car, 
  Plus, 
  Search, 
  MapPin,
  Clock,
  Users,
  Calendar,
  Upload // Add Upload import
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import TransportationGrid from "../components/transportation/TransportationGrid";
import TransportationForm from "../components/transportation/TransportationForm";
import TransportationFilters from "../components/transportation/TransportationFilters";
import { useLanguage } from "@/components/LanguageProvider";
import { useDarkMode } from "@/components/DarkModeProvider";
import { useTranslations } from "@/components/translations";
import ExcelImporter from "../components/shared/ExcelImporter";

export default function TransportationPage() {
  const { language } = useLanguage();
  const { t } = useTranslations(language);
  const { isDarkMode } = useDarkMode();

  const [routes, setRoutes] = useState([]);
  const [filteredRoutes, setFilteredRoutes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingRoute, setEditingRoute] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [userRole, setUserRole] = useState(null);
  const [filters, setFilters] = useState({
    vehicle_type: "all",
    active: "all"
  });
  const [showImporter, setShowImporter] = useState(false);

  const loadRoutes = async () => {
    setIsLoading(true);
    try {
      const data = await TransportationEntity.list('-departure_time');
      setRoutes(data);
    } catch (error) {
      console.error('Error loading routes:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const checkRoleAndLoad = async () => {
      setIsLoading(true);
      try {
        const user = await User.me();
        setUserRole(user?.app_role || null);
        const data = await TransportationEntity.list('-departure_time');
        setRoutes(data);
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    checkRoleAndLoad();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [routes, searchTerm, filters]);

  const applyFilters = () => {
    let filtered = routes;

    if (searchTerm) {
      filtered = filtered.filter(route => 
        route.route_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        route.departure_location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        route.destination.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== "all") {
        if (key === "active") {
          filtered = filtered.filter(route => route.active === (value === "true"));
        } else {
          filtered = filtered.filter(route => route[key] === value);
        }
      }
    });

    setFilteredRoutes(filtered);
  };

  const handleSubmit = async (routeData) => {
    try {
      if (editingRoute) {
        await TransportationEntity.update(editingRoute.id, routeData);
      } else {
        await TransportationEntity.create(routeData);
      }
      setShowForm(false);
      setEditingRoute(null);
      await loadRoutes(); // Refresh data after CUD operations
    } catch (error) {
      console.error('Error saving route:', error);
    }
  };

  const handleEdit = (route) => {
    setEditingRoute(route);
    setShowForm(true);
  };

  const getStats = () => {
    const totalRoutes = routes.length;
    const activeRoutes = routes.filter(r => r.active).length;
    const totalCapacity = routes.reduce((sum, r) => sum + (r.capacity || 0), 0);
    const totalBookings = routes.reduce((sum, r) => sum + (r.current_bookings || 0), 0);
    
    return { totalRoutes, activeRoutes, totalCapacity, totalBookings };
  };

  const stats = getStats();

  const handleImportData = async (data) => {
    try {
      const createdRoutes = [];
      for (const routeData of data) {
        try {
          const created = await TransportationEntity.create(routeData);
          createdRoutes.push(created);
        } catch (error) {
          console.error(`Error creating route ${routeData.route_name}:`, error);
        }
      }
      
      if (createdRoutes.length > 0) {
        await loadRoutes();
        alert(`Successfully imported ${createdRoutes.length} routes.`);
      } else {
        alert('No new routes were imported.');
      }
    } catch (error) {
      console.error('Error importing routes:', error);
      alert('Error importing routes. Please try again.');
    } finally {
      setShowImporter(false);
    }
  };

  const getTransportationTemplate = () => [
    {
      route_name: "Compound to Office",
      departure_location: "Staff Compound",
      destination: "Main Office Building",
      departure_time: "07:30",
      arrival_time: "08:00",
      vehicle_type: "bus",
      capacity: 40,
      current_bookings: 0,
      schedule_days: ["monday", "tuesday", "wednesday", "thursday", "friday"],
      driver_name: "Ahmed Al-Rahman",
      driver_contact: "+966501234567",
      active: true,
      notes: "Regular office shuttle"
    }
  ];

  return (
    <div className="p-4 md:p-6 w-full">
      <div className="max-w-7xl mx-auto space-y-8 w-full">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
        >
          <div>
            <h1 className={`text-3xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'} mb-2`}>{t('transportation')}</h1>
            <p className={isDarkMode ? 'text-slate-400' : 'text-slate-600'}>{t('viewTransportationRoutes')}</p>
          </div>
          {userRole === 'administrator' && (
            <div className="flex gap-3">
              <Button
                onClick={() => setShowImporter(true)}
                variant="outline"
                className={`border-green-300 text-green-700 hover:bg-green-50 ${isDarkMode ? 'dark:border-green-600 dark:text-green-300 dark:hover:bg-green-900/40' : ''}`}
              >
                <Upload className="w-4 h-4 mr-2" />
                {t('importExcel')}
              </Button>
              <Button 
                onClick={() => setShowForm(true)}
                className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 shadow-lg"
              >
                <Plus className="w-4 h-4 mr-2" />
                {t('addRoute')}
              </Button>
            </div>
          )}
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className={`${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/80 border-0'} backdrop-blur-sm shadow-xl`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 ${isDarkMode ? 'bg-slate-700' : 'bg-blue-100'} rounded-xl`}>
                    <Car className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{stats.totalRoutes}</p>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{t('totalRoutes')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className={`${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/80 border-0'} backdrop-blur-sm shadow-xl`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 ${isDarkMode ? 'bg-slate-700' : 'bg-green-100'} rounded-xl`}>
                    <MapPin className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{stats.activeRoutes}</p>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{t('activeRoutes')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card className={`${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/80 border-0'} backdrop-blur-sm shadow-xl`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 ${isDarkMode ? 'bg-slate-700' : 'bg-purple-100'} rounded-xl`}>
                    <Users className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{stats.totalCapacity}</p>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{t('totalCapacity')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <Card className={`${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/80 border-0'} backdrop-blur-sm shadow-xl`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 ${isDarkMode ? 'bg-slate-700' : 'bg-orange-100'} rounded-xl`}>
                    <Calendar className="w-6 h-6 text-orange-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{stats.totalBookings}</p>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{t('totalBookings')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Search */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col md:flex-row gap-4 items-center justify-between w-full"
        >
          <div className="flex-1 max-w-md w-full">
            <div className="relative">
              <Search className="absolute start-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <Input
                placeholder={t('searchRoutes')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`ps-10 backdrop-blur-sm shadow-lg w-full ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white/80 border-0'}`}
              />
            </div>
          </div>
        </motion.div>

        <TransportationFilters filters={filters} onFiltersChange={setFilters} />

        {/* Transportation Form Modal */}
        <AnimatePresence>
          {showForm && userRole === 'administrator' && (
            <TransportationForm
              route={editingRoute}
              onSubmit={handleSubmit}
              onCancel={() => {
                setShowForm(false);
                setEditingRoute(null);
              }}
            />
          )}
        </AnimatePresence>

        {/* Excel Importer Modal */}
        <AnimatePresence>
          {showImporter && userRole === 'administrator' && (
            <ExcelImporter
              isOpen={showImporter}
              onClose={() => setShowImporter(false)}
              onImport={handleImportData}
              entityName="Transportation"
              jsonSchema={{
                type: "object",
                properties: {
                  route_name: { type: "string", description: "Name of the transportation route, e.g., 'Campus Shuttle A'" },
                  departure_location: { type: "string", description: "Starting point of the route, e.g., 'Main Gate'" },
                  destination: { type: "string", description: "Ending point of the route, e.g., 'Library'" },
                  departure_time: { type: "string", format: "time", description: "Scheduled departure time (HH:MM), e.g., '07:30'" },
                  arrival_time: { type: "string", format: "time", description: "Scheduled arrival time (HH:MM), e.g., '08:00'" },
                  vehicle_type: { type: "string", enum: ["bus", "van", "car", "shuttle"], description: "Type of vehicle used, e.g., 'bus'" },
                  capacity: { type: "integer", description: "Maximum passenger capacity of the vehicle, e.g., 40" },
                  current_bookings: { type: "integer", description: "Current number of bookings for this route (usually starts at 0 for new routes), e.g., 0" },
                  schedule_days: { 
                    type: "array", 
                    items: { type: "string", enum: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] },
                    description: "Days of the week this route operates, e.g., ['monday', 'wednesday', 'friday']"
                  },
                  driver_name: { type: "string", description: "Name of the assigned driver, e.g., 'John Doe'" },
                  driver_contact: { type: "string", description: "Contact number for the driver, e.g., '+1234567890'" },
                  active: { type: "boolean", description: "Is the route currently active? (true/false), e.g., true" },
                  notes: { type: "string", description: "Any additional notes or remarks about the route, e.g., 'Only operates during peak hours'" }
                },
                required: ["route_name", "departure_location", "destination", "departure_time", "vehicle_type", "capacity", "schedule_days"]
              }}
              templateData={getTransportationTemplate()}
            />
          )}
        </AnimatePresence>


        {/* Transportation Display */}
        <TransportationGrid 
          routes={filteredRoutes}
          isLoading={isLoading}
          onEdit={handleEdit}
          userRole={userRole}
        />
      </div>
    </div>
  );
}
