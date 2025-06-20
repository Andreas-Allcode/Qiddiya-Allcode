import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Building2, 
  Users, 
  MapPin, 
  Edit, 
  Bed,
  Home,
  CheckCircle,
  AlertCircle,
  Wrench
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const RoomCard = ({ room, onEdit, index }) => {
  const getStatusIcon = (status) => {
    switch (status) {
      case 'available':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'occupied':
        return <Users className="w-4 h-4 text-blue-500" />;
      case 'maintenance':
        return <Wrench className="w-4 h-4 text-orange-500" />;
      default:
        return <AlertCircle className="w-4 h-4 text-slate-400" />;
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'available': 'bg-green-100 text-green-700 border-green-200',
      'occupied': 'bg-blue-100 text-blue-700 border-blue-200',
      'maintenance': 'bg-orange-100 text-orange-700 border-orange-200',
      'reserved': 'bg-purple-100 text-purple-700 border-purple-200'
    };
    
    return (
      <Badge className={statusConfig[status] || 'bg-slate-100 text-slate-700'}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getRoomTypeIcon = (type) => {
    switch (type) {
      case 'single':
        return <Bed className="w-4 h-4" />;
      case 'suite':
        return <Home className="w-4 h-4" />;
      default:
        return <Building2 className="w-4 h-4" />;
    }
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
                {getRoomTypeIcon(room.room_type)}
                Room {room.room_number}
              </CardTitle>
              <p className="text-sm text-slate-600 mt-1">{room.block} - Floor {room.floor}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onEdit(room)}
              className="opacity-0 group-hover:opacity-100 transition-opacity duration-200"
            >
              <Edit className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-6 pt-0">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              {getStatusBadge(room.status)}
              <div className="flex items-center gap-1 text-sm text-slate-600">
                <Users className="w-4 h-4" />
                {room.current_occupancy}/{room.capacity}
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-600">Type:</span>
                <span className="font-medium text-slate-900 capitalize">
                  {room.room_type.replace('_', ' ')}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-600">Gender:</span>
                <span className="font-medium text-slate-900 capitalize">{room.gender_restriction}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-600">Monthly Cost:</span>
                <span className="font-bold text-green-600">{room.monthly_cost} SAR</span>
              </div>
            </div>

            {room.amenities && room.amenities.length > 0 && (
              <div>
                <p className="text-xs text-slate-500 mb-2">Amenities:</p>
                <div className="flex flex-wrap gap-1">
                  {room.amenities.slice(0, 3).map((amenity, i) => (
                    <Badge key={i} variant="outline" className="text-xs">
                      {amenity}
                    </Badge>
                  ))}
                  {room.amenities.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{room.amenities.length - 3} more
                    </Badge>
                  )}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default function RoomGrid({ rooms, isLoading, viewMode, onEdit }) {
  if (isLoading) {
    return (
      <div className={viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" : "space-y-4"}>
        {Array(6).fill(0).map((_, i) => (
          <Card key={i} className="p-6">
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <Skeleton className="h-6 w-24 mb-2" />
                  <Skeleton className="h-4 w-32" />
                </div>
                <Skeleton className="h-8 w-8" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-6 w-20" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            </div>
          </Card>
        ))}
      </div>
    );
  }

  if (rooms.length === 0) {
    return (
      <div className="text-center py-12">
        <Building2 className="w-16 h-16 mx-auto text-slate-300 mb-4" />
        <h3 className="text-lg font-semibold text-slate-900 mb-2">No rooms found</h3>
        <p className="text-slate-600">Try adjusting your search or filter criteria</p>
      </div>
    );
  }

  return (
    <div className={viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" : "space-y-4"}>
      <AnimatePresence>
        {rooms.map((room, index) => (
          <RoomCard
            key={room.id}
            room={room}
            onEdit={onEdit}
            index={index}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}