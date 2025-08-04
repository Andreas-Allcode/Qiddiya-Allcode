
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, Save, Upload, Paperclip, Eye } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { useTranslations } from "@/components/translations";
import { UploadFile } from "@/api/integrations";
import { format, addDays, isValid } from "date-fns";

export default function EmployeeForm({ employee, onSubmit, onCancel }) {
  const { language } = useLanguage();
  const { t } = useTranslations(language);

  const [formData, setFormData] = useState({
    employee_id: employee?.employee_id || "",
    full_name: employee?.full_name || "",
    job_grade: employee?.job_grade || "grade_1",
    nationality: employee?.nationality || "",
    city: employee?.city || "",
    gender: employee?.gender || "male",
    department: employee?.department || "",
    contact_number: employee?.contact_number || "",
    email: employee?.email || "",
    hire_date: employee?.hire_date || "",
    check_in_date: employee?.check_in_date || "",
    free_days: employee?.free_days || "", // Changed default to "" for unselected state
    housing_status: employee?.housing_status || "pending",
    priority_score: employee?.priority_score || 0,
    documents: employee?.documents || []
  });

  const [isUploading, setIsUploading] = useState(false);

  // Automatically update check-in date when hire date changes, now timezone-safe
  useEffect(() => {
    if (formData.hire_date && /^\d{4}-\d{2}-\d{2}$/.test(formData.hire_date)) {
      // Parse the date string as UTC to avoid timezone issues
      const [year, month, day] = formData.hire_date.split('-').map(Number);
      const hireDate = new Date(Date.UTC(year, month - 1, day));
      
      if (isValid(hireDate)) {
        const checkInDate = addDays(hireDate, 3);
        
        // Format the date back to YYYY-MM-DD string from UTC parts
        const checkInYear = checkInDate.getUTCFullYear();
        const checkInMonth = (checkInDate.getUTCMonth() + 1).toString().padStart(2, '0');
        const checkInDay = checkInDate.getUTCDate().toString().padStart(2, '0');
        const formattedCheckInDate = `${checkInYear}-${checkInMonth}-${checkInDay}`;
        
        if (formData.check_in_date !== formattedCheckInDate) {
          setFormData(prev => ({
            ...prev,
            check_in_date: formattedCheckInDate
          }));
        }
      }
    } else {
      // Clear check-in date if hire date is cleared
      if (formData.check_in_date !== "") {
        setFormData(prev => ({
          ...prev,
          check_in_date: ""
        }));
      }
    }
  }, [formData.hire_date]);

  // List of nationalities
  const nationalities = [
    "Saudi", "Egyptian", "Pakistani", "Indian", "Bangladeshi", "Filipino",
    "Jordanian", "Lebanese", "Syrian", "Sudanese", "Yemeni", "Palestinian",
    "Moroccan", "Tunisian", "Algerian", "Iraqi", "Turkish", "Iranian", "Afghan",
    "American", "British", "Canadian", "Australian", "German", "French",
    "Italian", "Spanish", "Russian", "Chinese", "Japanese", "Korean"
  ];

  // Saudi cities
  const saudiCities = [
    "Riyadh", "Jeddah", "Mecca", "Medina", "Dammam", "Khobar", "Dhahran",
    "Taif", "Buraidah", "Tabuk", "Hail", "Khamis Mushait", "Hofuf", "Mubarraz",
    "Jubail", "Yanbu", "Abha", "Najran", "Jazan", "Arar", "Sakakah", "Qurayyat",
    "Bisha", "Hafar Al-Batin", "Dawadmi", "Zulfi", "Afif", "Wadi Al-Dawasir"
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => {
      const newData = { ...prev, [field]: value };
      // Reset city when nationality changes to non-Saudi
      if (field === 'nationality' && value !== 'Saudi') {
        newData.city = '';
      }
      return newData;
    });
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const { file_url } = await UploadFile({ file });
      const newDocument = {
        name: file.name,
        url: file_url,
        type: file.type,
        uploaded_date: new Date().toISOString()
      };

      setFormData(prev => ({
        ...prev,
        documents: [...prev.documents, newDocument]
      }));
    } catch (error) {
      console.error('Error uploading file:', error);
    } finally {
      setIsUploading(false);
    }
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
        exit={{ scale: 0.9, y: 20 }}
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto"
      >
        <Card className="bg-white border-0 shadow-2xl">
          <CardHeader className="flex flex-row items-center justify-between p-6 border-b">
            <CardTitle className="text-xl font-bold text-slate-900">
              {employee ? t('editEmployee') : t('createNewEmployee')}
            </CardTitle>
            <Button variant="ghost" size="icon" onClick={onCancel}>
              <X className="w-4 h-4" />
            </Button>
          </CardHeader>

          <form onSubmit={handleSubmit}>
            <CardContent className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="employee_id">{t('employeeId')}</Label>
                  <Input
                    id="employee_id"
                    value={formData.employee_id}
                    onChange={(e) => handleInputChange("employee_id", e.target.value)}
                    placeholder={t('enterEmployeeId')}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="full_name">{t('fullName')}</Label>
                  <Input
                    id="full_name"
                    value={formData.full_name}
                    onChange={(e) => handleInputChange("full_name", e.target.value)}
                    placeholder={t('enterFullName')}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="job_grade">{t('jobGrade')}</Label>
                  <Select
                    value={formData.job_grade}
                    onValueChange={(value) => handleInputChange("job_grade", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t('selectGrade')} />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({length: 10}, (_, i) => i + 1).map(grade => (
                        <SelectItem key={grade} value={`grade_${grade}`}>{t(`grade_${grade}`)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="nationality">{t('nationality')}</Label>
                  <Select
                    value={formData.nationality}
                    onValueChange={(value) => handleInputChange("nationality", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t('selectNationality')} />
                    </SelectTrigger>
                    <SelectContent className="max-h-60">
                      {nationalities.map(nationality => (
                        <SelectItem key={nationality} value={nationality}>
                          {t(nationality)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* City field - only show for Saudi nationality */}
                {formData.nationality === 'Saudi' && (
                  <div className="space-y-2">
                    <Label htmlFor="city">{t('city')}</Label>
                    <Select
                      value={formData.city}
                      onValueChange={(value) => handleInputChange("city", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={t('selectCity')} />
                      </SelectTrigger>
                      <SelectContent className="max-h-60">
                        {saudiCities.map(city => (
                          <SelectItem key={city} value={city}>
                            {city}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="gender">{t('gender')}</Label>
                  <Select
                    value={formData.gender}
                    onValueChange={(value) => handleInputChange("gender", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t('selectGender')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">{t('male')}</SelectItem>
                      <SelectItem value="female">{t('female')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="department">{t('department')}</Label>
                  <Input
                    id="department"
                    value={formData.department}
                    onChange={(e) => handleInputChange("department", e.target.value)}
                    placeholder={t('department')}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contact_number">{t('contactNumber')}</Label>
                  <Input
                    id="contact_number"
                    value={formData.contact_number}
                    onChange={(e) => handleInputChange("contact_number", e.target.value)}
                    placeholder={t('contactNumber')}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">{t('emailAddress')}</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    placeholder={t('emailAddress')}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="hire_date">{t('hireDate')}</Label>
                  <Input
                    id="hire_date"
                    type="date"
                    value={formData.hire_date}
                    onChange={(e) => handleInputChange("hire_date", e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="check_in_date">Check-in Date (Auto-calculated)</Label>
                  <Input
                    id="check_in_date"
                    type="date"
                    value={formData.check_in_date}
                    readOnly
                    className="bg-slate-100 cursor-not-allowed"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="free_days">Free Days</Label>
                  <Select
                    value={formData.free_days.toString()}
                    onValueChange={(value) => handleInputChange("free_days", parseInt(value))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select free days" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({length: 30}, (_, i) => i + 1).map(days => (
                        <SelectItem key={days} value={days.toString()}>
                          {days} {days === 1 ? 'day' : 'days'}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="housing_status">{t('housingStatus')}</Label>
                  <Select
                    value={formData.housing_status}
                    onValueChange={(value) => handleInputChange("housing_status", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t('selectStatus')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="assigned">{t('assigned')}</SelectItem>
                      <SelectItem value="pending">{t('pending')}</SelectItem>
                      <SelectItem value="not_required">{t('notRequired')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="priority_score">{t('priorityScore')} (0-100)</Label>
                  <Input
                    id="priority_score"
                    type="number"
                    min="0"
                    max="100"
                    value={formData.priority_score}
                    onChange={(e) => handleInputChange("priority_score", parseInt(e.target.value) || 0)}
                    placeholder={t('priorityScorePlaceholder')}
                  />
                </div>
              </div>

              {/* Document Management */}
              <div className="space-y-3 pt-4 border-t">
                <div className="flex justify-between items-center">
                  <Label className="font-semibold text-slate-800">{t('documents')}</Label>
                  <Button asChild variant="outline" size="sm">
                    <label htmlFor="file-upload" className="cursor-pointer flex items-center">
                      <Upload className="w-3 h-3 mr-2" />
                      {t('uploadDocument')}
                      <input id="file-upload" type="file" className="hidden" onChange={handleFileUpload} disabled={isUploading} />
                    </label>
                  </Button>
                </div>
                {isUploading && <p className="text-sm text-blue-600">{t('uploading')}</p>}
                {formData.documents?.length > 0 ? (
                  <div className="space-y-2 max-h-48 overflow-y-auto p-2 bg-slate-50/80 rounded-lg">
                    {formData.documents.map((doc, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-white rounded-md shadow-sm">
                        <div className="flex items-center gap-2">
                          <Paperclip className="w-4 h-4 text-blue-500" />
                          <div>
                            <p className="font-semibold text-slate-800 truncate max-w-xs">{doc.name}</p>
                            <p className="text-xs text-slate-500">{t('uploadedOn')} {format(new Date(doc.uploaded_date), 'dd MMM yyyy')}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <a href={doc.url} target="_blank" rel="noopener noreferrer">
                            <Button variant="ghost" size="icon" className="text-blue-500 hover:text-blue-700 w-6 h-6">
                              <Eye className="w-4 h-4" />
                            </Button>
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-center text-slate-500 py-4">{t('noDocuments')}</p>
                )}
              </div>
            </CardContent>

            <div className="flex justify-end gap-3 p-6 border-t">
              <Button type="button" variant="outline" onClick={onCancel}>
                {t('cancel')}
              </Button>
              <Button type="submit" className="bg-gradient-to-r from-blue-500 to-blue-600">
                <Save className="w-4 h-4 mr-2" />
                {employee ? t('update') : t('create')}
              </Button>
            </div>
          </form>
        </Card>
      </motion.div>
    </motion.div>
  );
}
