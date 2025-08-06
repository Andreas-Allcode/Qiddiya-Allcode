import React, { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, Send, ArrowRight } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { useDarkMode } from "@/components/DarkModeProvider";
import { useTranslations } from "@/components/translations";

export default function TransferRequestModal({ currentRoom, availableRooms, onSubmit, onCancel }) {
  const { language } = useLanguage();
  const { t } = useTranslations(language);
  const { isDarkMode } = useDarkMode();

  const [formData, setFormData] = useState({
    preferred_room: "",
    reason: ""
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate required fields
    if (!currentRoom) {
      alert("Current room information is required.");
      return;
    }
    
    if (!formData.reason.trim()) {
      alert("Please provide a reason for your transfer request.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(formData);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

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
        exit={{ scale: 0.9, y: -20 }}
        className="w-full max-w-2xl"
      >
        <Card className={`${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white'} border-0 shadow-2xl`}>
          <CardHeader className={`flex flex-row items-center justify-between p-6 ${isDarkMode ? 'border-slate-700' : 'border-gray-200'} border-b`}>
            <CardTitle className={`text-xl font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
              Request Room Transfer
            </CardTitle>
            <Button variant="ghost" size="icon" onClick={onCancel}>
              <X className="w-4 h-4" />
            </Button>
          </CardHeader>
          
          <form onSubmit={handleSubmit}>
            <CardContent className="p-6 space-y-6">
              {/* Current Room Info */}
              <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-slate-700' : 'bg-slate-50'}`}>
                <h3 className={`font-semibold mb-2 ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                  Current Room
                </h3>
                <div className="flex items-center gap-2">
                  <span className={`text-lg font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
                    {currentRoom.room_number}
                  </span>
                  <span className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                    {currentRoom.room_type} • Block {currentRoom.block} • Floor {currentRoom.floor}
                  </span>
                </div>
              </div>

              {/* Preferred New Room */}
              <div className="space-y-2">
                <Label htmlFor="preferred_room" className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>
                  Preferred New Room (Optional)
                </Label>
                <Select
                  value={formData.preferred_room}
                  onValueChange={(value) => handleInputChange("preferred_room", value)}
                >
                  <SelectTrigger className={isDarkMode ? 'bg-slate-700 border-slate-600' : ''}>
                    <SelectValue placeholder="Select a specific room (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={null}>Any Available Room</SelectItem>
                    {availableRooms.map(room => (
                      <SelectItem key={room.room_number} value={room.room_number}>
                        {room.room_number} - {room.room_type} (Block {room.block}, Floor {room.floor})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                  Leave blank if you don't have a preference and want any available room
                </p>
              </div>

              {/* Reason for Transfer */}
              <div className="space-y-2">
                <Label htmlFor="reason" className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>
                  Reason for Transfer Request *
                </Label>
                <Textarea
                  id="reason"
                  value={formData.reason}
                  onChange={(e) => handleInputChange("reason", e.target.value)}
                  placeholder="Please explain why you would like to transfer to a different room (e.g., noise issues, roommate conflicts, medical reasons, etc.)"
                  className={`min-h-[120px] ${isDarkMode ? 'bg-slate-700 border-slate-600' : ''}`}
                  required
                />
              </div>

              {/* Transfer Process Info */}
              <div className={`p-4 rounded-lg border ${isDarkMode ? 'bg-slate-700/50 border-slate-600' : 'bg-blue-50 border-blue-200'}`}>
                <div className="flex items-start gap-3">
                  <ArrowRight className={`w-5 h-5 mt-0.5 ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`} />
                  <div>
                    <h4 className={`font-semibold mb-1 ${isDarkMode ? 'text-blue-400' : 'text-blue-700'}`}>
                      What happens next?
                    </h4>
                    <p className={`text-sm ${isDarkMode ? 'text-slate-300' : 'text-blue-600'}`}>
                      Your transfer request will be reviewed by the housing administration. 
                      You will be notified once a decision has been made. Processing typically takes 3-5 business days.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>

            <div className={`flex justify-end gap-3 p-6 ${isDarkMode ? 'border-slate-700' : 'border-gray-200'} border-t`}>
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={isSubmitting || !formData.reason.trim()}
                className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
              >
                <Send className="w-4 h-4 mr-2" />
                {isSubmitting ? 'Submitting...' : 'Submit Request'}
              </Button>
            </div>
          </form>
        </Card>
      </motion.div>
    </motion.div>
  );
}