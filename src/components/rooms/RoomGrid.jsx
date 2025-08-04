
import React from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Building2,
  Users,
  MapPin,
  DollarSign,
  Sun,
  Edit,
  User,
  CheckCircle,
  Wrench,
  Trash2,
  Eye // Add Eye icon for viewing occupants
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { useTranslations } from "@/components/translations";

const getRoomCostText = (quality, t) => {
  let cost;
  switch (parseInt(quality, 10)) {
    case 1:
      cost = 800;
      break;
    case 2:
      cost = 1200;
      break;
    case 3:
      cost = 1800;
      break;
    default:
      // Fallback for any undefined or unexpected quality values
      cost = 800;
  }
  return `${cost} ${t('sar')} / ${t('month')}`;
};

const getStatusBadge = (status, t) => {
  const statusConfig = {
    available: 'bg-green-100 text-green-700 border-green-200',
    occupied: 'bg-red-100 text-red-700 border-red-200',
    maintenance: 'bg-orange-100 text-orange-700 border-orange-200',
    reserved: 'bg-blue-100 text-blue-700 border-blue-200'
  };
  return <Badge className={statusConfig[status] || 'bg-gray-100'}>{t(status)}</Badge>;
};

const getQualityBadge = (quality, t) => {
  const qualityConfig = {
    1: 'bg-amber-100 text-amber-700 border-amber-200',
    2: 'bg-blue-100 text-blue-700 border-blue-200',
    3: 'bg-purple-100 text-purple-700 border-purple-200'
  };
  const qualityText = {
    1: t('basic'),
    2: t('standard'),
    3: t('premium')
  };
  return <Badge className={qualityConfig[quality] || 'bg-gray-100'}>{qualityText[quality] || 'N/A'}</Badge>;
};

const RoomCard = ({ room, onEdit, onDelete, onViewOccupants, userRole, t }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
  >
    <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300 h-full flex flex-col">
      <CardHeader className="p-4">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg font-bold text-slate-900">
              {t('roomNumber')}: {room.room_number}
            </CardTitle>
            <p className="text-sm text-slate-600">{t(room.room_type)} - {room.block}</p>
          </div>
          <div className="flex flex-col gap-2">
            {getStatusBadge(room.status, t)}
            {getQualityBadge(room.room_quality, t)}
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4 flex-grow space-y-3">
        <div className="flex items-center gap-2 text-sm text-slate-700">
          <Users className="w-4 h-4 text-green-600" />
          <span>{room.current_occupancy} / {room.capacity} {t('capacity')}</span>
          {room.current_occupancy > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onViewOccupants(room)}
              className="ml-auto text-blue-600 hover:text-blue-800 hover:bg-blue-50 p-1 h-6"
            >
              <Eye className="w-3 h-3" />
            </Button>
          )}
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-700">
          <User className="w-4 h-4 text-green-600" />
          <span>{t(room.gender_restriction)}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-700">
          <DollarSign className="w-4 h-4 text-green-600" />
          <span>{getRoomCostText(room.room_quality, t)}</span>
        </div>
        {room.amenities && room.amenities.length > 0 && (
          <div className="flex items-start gap-2 text-sm text-slate-700">
            <Sun className="w-4 h-4 text-green-600 mt-0.5" />
            <div className="flex flex-wrap gap-1">
              {room.amenities.slice(0, 3).map((amenity, index) => (
                <Badge key={index} variant="secondary" className="bg-green-50 text-green-800">
                  {amenity}
                </Badge>
              ))}
              {room.amenities.length > 3 && <Badge variant="secondary" className="bg-green-50 text-green-800">...</Badge>}
            </div>
          </div>
        )}
      </CardContent>
      {userRole === 'administrator' && (
        <CardFooter className="p-4 pt-0">
          <div className="flex gap-2 w-full">
            <Button variant="outline" size="sm" className="flex-1" onClick={() => onEdit(room)}>
              <Edit className="w-3 h-3 me-2" />
              {t('edit')}
            </Button>
            <Button variant="outline" size="sm" className="flex-1 border-red-300 text-red-700 hover:bg-red-50" onClick={() => onDelete(room)}>
              <Trash2 className="w-3 h-3 me-2" />
              {t('delete')}
            </Button>
          </div>
        </CardFooter>
      )}
    </Card>
  </motion.div>
);

const RoomRow = ({ room, onEdit, onDelete, onViewOccupants, userRole, t }) => (
  <motion.tr
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
  >
    <TableCell className="font-medium">{room.room_number}</TableCell>
    <TableCell>{t(room.room_type)}</TableCell>
    <TableCell>{room.block}</TableCell>
    <TableCell>{room.floor}</TableCell>
    <TableCell>
      <div className="flex items-center gap-2">
        <span>{room.current_occupancy} / {room.capacity}</span>
        {room.current_occupancy > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onViewOccupants(room)}
            className="text-blue-600 hover:text-blue-800 hover:bg-blue-50 p-1 h-6"
          >
            <Eye className="w-3 h-3" />
          </Button>
        )}
      </div>
    </TableCell>
    <TableCell>{t(room.gender_restriction)}</TableCell>
    <TableCell>{getStatusBadge(room.status, t)}</TableCell>
    <TableCell>{getQualityBadge(room.room_quality, t)}</TableCell>
    {userRole === 'administrator' && (
      <TableCell className="text-right">
        <div className="flex gap-1 justify-end">
          <Button variant="ghost" size="icon" onClick={() => onEdit(room)}>
            <Edit className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => onDelete(room)} className="text-red-500 hover:text-red-700 hover:bg-red-50">
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </TableCell>
    )}
  </motion.tr>
);

export default function RoomGrid({ rooms, isLoading, viewMode, onEdit, onDelete, onViewOccupants, userRole }) {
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

  if (rooms.length === 0) {
    return (
      <div className="text-center py-12">
        <Building2 className="w-16 h-16 mx-auto text-slate-300 mb-4" />
        <h3 className="text-lg font-semibold text-slate-900 mb-2">{t('noRoomsFound')}</h3>
        <p className="text-slate-500">{t('tryAdjustingFilters')}</p>
      </div>
    );
  }

  if (viewMode === 'list') {
    return (
      <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('roomNumber')}</TableHead>
              <TableHead>{t('roomType')}</TableHead>
              <TableHead>{t('block')}</TableHead>
              <TableHead>{t('floor')}</TableHead>
              <TableHead>{t('capacity')}</TableHead>
              <TableHead>{t('genderRestriction')}</TableHead>
              <TableHead>{t('status')}</TableHead>
              <TableHead>{t('roomQuality')}</TableHead>
              {userRole === 'administrator' && <TableHead className="text-right">{t('actions')}</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rooms.map(room => (
              <RoomRow key={room.id} room={room} onEdit={onEdit} onDelete={onDelete} onViewOccupants={onViewOccupants} userRole={userRole} t={t} />
            ))}
          </TableBody>
        </Table>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {rooms.map(room => (
        <RoomCard key={room.id} room={room} onEdit={onEdit} onDelete={onDelete} onViewOccupants={onViewOccupants} userRole={userRole} t={t} />
      ))}
    </div>
  );
}
