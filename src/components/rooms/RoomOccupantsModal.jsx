import React from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X, User, Calendar, Phone, Mail } from "lucide-react";
import { format } from "date-fns";
import { useLanguage } from "@/components/LanguageProvider";
import { useTranslations } from "@/components/translations";

export default function RoomOccupantsModal({ room, occupants, onClose }) {
  const { language } = useLanguage();
  const { t } = useTranslations(language);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        <Card className="bg-white border-0 shadow-2xl">
          <CardHeader className="flex flex-row items-center justify-between p-6 border-b">
            <div>
              <CardTitle className="text-xl font-bold text-slate-900">
                {t('roomNumber')} {room.room_number} - {t('occupants')}
              </CardTitle>
              <p className="text-sm text-slate-600 mt-1">
                {t(room.room_type)} • {room.block} • {t('floor')} {room.floor}
              </p>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </CardHeader>
          
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <span className="text-lg font-semibold text-slate-900">
                  {occupants.length} / {room.capacity} {t('capacity')}
                </span>
                {occupants.length > room.capacity && (
                  <Badge variant="destructive" className="animate-pulse">
                    {t('overCapacity')}
                  </Badge>
                )}
              </div>
              <Badge className="bg-blue-100 text-blue-700">
                {t(room.gender_restriction)} {t('only')}
              </Badge>
            </div>

            {occupants.length > 0 ? (
              <div className="space-y-4">
                {occupants.map((occupant, index) => (
                  <motion.div
                    key={occupant.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center gap-4 p-4 bg-slate-50 rounded-lg"
                  >
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                      {occupant.full_name?.charAt(0).toUpperCase()}
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-slate-900">{occupant.full_name}</h3>
                        <Badge variant="outline" className="text-xs">
                          {occupant.employee_id}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-slate-600">
                        <div className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          <span>{t(occupant.department)}</span>
                        </div>
                        
                        {occupant.contact_number && (
                          <div className="flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            <span>{occupant.contact_number}</span>
                          </div>
                        )}
                        
                        {occupant.email && (
                          <div className="flex items-center gap-1">
                            <Mail className="w-3 h-3" />
                            <span className="truncate">{occupant.email}</span>
                          </div>
                        )}
                        
                        {occupant.move_in_date && (
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            <span>
                              {t('moveInDate')}: {format(new Date(occupant.move_in_date.replace(/-/g, '/')), 'dd MMM yyyy')}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <User className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                <p className="text-slate-600">{t('noOccupants')}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}