
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { X } from 'lucide-react';
import { useLanguage } from '@/components/LanguageProvider';
import { useDarkMode } from '@/components/DarkModeProvider';
import { useTranslations } from '@/components/translations';

export default function TransportationForm({ route, onSubmit, onCancel }) {
  const { language } = useLanguage();
  const { isDarkMode } = useDarkMode();
  const { t } = useTranslations(language);

  const [currentRoute, setCurrentRoute] = useState({
    route_name: '',
    departure_location: '',
    destination: '',
    departure_time: '08:00',
    arrival_time: '09:00',
    vehicle_type: 'bus',
    capacity: '50',
    current_bookings: '0',
    schedule_days: [],
    driver_name: '',
    driver_contact: '',
    active: true,
    notes: ''
  });

  useEffect(() => {
    if (route) {
      setCurrentRoute({
        ...route,
        capacity: route.capacity?.toString() || '0',
        current_bookings: route.current_bookings?.toString() || '0'
      });
    }
  }, [route]);

  const handleChange = (key, value) => {
    setCurrentRoute(prev => ({ ...prev, [key]: value }));
  };
  
  const handleDayToggle = (day) => {
    const days = currentRoute.schedule_days.includes(day)
      ? currentRoute.schedule_days.filter(d => d !== day)
      : [...currentRoute.schedule_days, day];
    handleChange('schedule_days', days);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const routeData = {
      ...currentRoute,
      capacity: parseInt(currentRoute.capacity, 10) || 0,
      current_bookings: parseInt(currentRoute.current_bookings, 10) || 0,
    };
    onSubmit(routeData);
  };
  
  const vehicleTypes = ["bus", "van", "car", "shuttle"];
  const weekDays = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={onCancel}
    >
      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 50, opacity: 0 }}
        className={`relative w-full max-w-2xl p-6 rounded-2xl shadow-2xl ${isDarkMode ? 'bg-slate-800' : 'bg-slate-50'}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{route ? t('editRoute') : t('createNewRoute')}</h2>
          <Button variant="ghost" size="icon" onClick={onCancel}>
            <X className="w-5 h-5 text-slate-500" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 max-h-[80vh] overflow-y-auto pr-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="route_name" className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>{t('routeName')}</Label>
              <Input id="route_name" value={currentRoute.route_name} onChange={(e) => handleChange('route_name', e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="vehicle_type" className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>{t('vehicleType')}</Label>
              <Select value={currentRoute.vehicle_type} onValueChange={(value) => handleChange('vehicle_type', value)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{vehicleTypes.map(type => <SelectItem key={type} value={type}>{t(type)}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="departure_location" className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>{t('departureLocation')}</Label>
              <Input id="departure_location" value={currentRoute.departure_location} onChange={(e) => handleChange('departure_location', e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="destination" className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>{t('destination')}</Label>
              <Input id="destination" value={currentRoute.destination} onChange={(e) => handleChange('destination', e.target.value)} required />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="departure_time" className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>{t('departureTime')}</Label>
              <Input id="departure_time" type="time" value={currentRoute.departure_time} onChange={(e) => handleChange('departure_time', e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="arrival_time" className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>{t('arrivalTime')}</Label>
              <Input id="arrival_time" type="time" value={currentRoute.arrival_time} onChange={(e) => handleChange('arrival_time', e.target.value)} required />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="capacity" className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>{t('capacity')}</Label>
              <Input id="capacity" type="number" value={currentRoute.capacity} onChange={(e) => handleChange('capacity', e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="current_bookings" className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>{t('totalBookings')}</Label>
              <Input id="current_bookings" type="number" value={currentRoute.current_bookings} onChange={(e) => handleChange('current_bookings', e.target.value)} />
            </div>
          </div>
          <div>
            <Label className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>{t('scheduleDays')}</Label>
            <div className="flex flex-wrap gap-2 mt-2">
                {weekDays.map(day => (
                    <Button 
                        key={day} 
                        type="button"
                        variant={currentRoute.schedule_days.includes(day) ? "default" : "outline"}
                        onClick={() => handleDayToggle(day)}
                        className={currentRoute.schedule_days.includes(day) ? 'bg-blue-600' : ''}
                    >
                        {t(day)}
                    </Button>
                ))}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="driver_name" className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>{t('driverName')}</Label>
              <Input id="driver_name" value={currentRoute.driver_name} onChange={(e) => handleChange('driver_name', e.target.value)} />
            </div>
            <div>
              <Label htmlFor="driver_contact" className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>{t('driverContact')}</Label>
              <Input id="driver_contact" value={currentRoute.driver_contact} onChange={(e) => handleChange('driver_contact', e.target.value)} />
            </div>
          </div>
          <div>
            <Label htmlFor="notes" className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>{t('notes')}</Label>
            <Textarea id="notes" value={currentRoute.notes} onChange={(e) => handleChange('notes', e.target.value)} />
          </div>
          <div className="flex items-center space-x-2 pt-4">
            <Switch id="active" checked={currentRoute.active} onCheckedChange={(checked) => handleChange('active', checked)} />
            <Label htmlFor="active" className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>{t('active')}</Label>
          </div>
          <div className="flex justify-end gap-3 pt-6">
            <Button type="button" variant="ghost" onClick={onCancel}>{t('cancel')}</Button>
            <Button type="submit" className="bg-blue-600 hover:bg-blue-700">{route ? t('update') : t('create')}</Button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
