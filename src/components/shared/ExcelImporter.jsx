import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Upload, X, CheckCircle, AlertCircle, Download } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ExtractDataFromUploadedFile, UploadFile } from "@/api/integrations";
import { useLanguage } from "@/components/LanguageProvider";
import { useDarkMode } from "@/components/DarkModeProvider";
import { useTranslations } from "@/components/translations";

export default function ExcelImporter({ 
  isOpen, 
  onClose, 
  onImport, 
  entityName, 
  jsonSchema, 
  templateData = [] 
}) {
  const { language } = useLanguage();
  const { t } = useTranslations(language);
  const { isDarkMode } = useDarkMode();
  
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResults, setUploadResults] = useState(null);
  const [extractedData, setExtractedData] = useState(null);

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      const validTypes = [
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'text/csv'
      ];
      
      if (validTypes.includes(selectedFile.type) || selectedFile.name.endsWith('.csv')) {
        setFile(selectedFile);
        setUploadResults(null);
        setExtractedData(null);
      } else {
        alert('Please select a valid Excel (.xlsx, .xls) or CSV file.');
      }
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setIsUploading(true);
    try {
      // Upload file first
      const uploadResponse = await UploadFile({ file });
      
      // Extract data using the schema
      const extractResponse = await ExtractDataFromUploadedFile({
        file_url: uploadResponse.file_url,
        json_schema: {
          type: "array",
          items: jsonSchema
        }
      });

      if (extractResponse.status === 'success') {
        setExtractedData(extractResponse.output);
        setUploadResults({
          success: true,
          totalRows: extractResponse.output.length,
          validRows: extractResponse.output.length
        });
      } else {
        setUploadResults({
          success: false,
          error: extractResponse.details
        });
      }
    } catch (error) {
      console.error('Import error:', error);
      setUploadResults({
        success: false,
        error: 'Failed to process file. Please check the format and try again.'
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleImport = async () => {
    if (!extractedData) return;
    
    try {
      await onImport(extractedData);
      handleClose();
    } catch (error) {
      console.error('Error importing data:', error);
      alert('Error importing data. Please try again.');
    }
  };

  const handleClose = () => {
    setFile(null);
    setUploadResults(null);
    setExtractedData(null);
    onClose();
  };

  const downloadTemplate = () => {
    if (templateData.length === 0) return;
    
    // Convert template data to CSV
    const headers = Object.keys(templateData[0]);
    const csvContent = [
      headers.join(','),
      ...templateData.map(row =>
        headers.map(header => {
          const value = row[header] || '';
          const stringValue = String(value);
          return stringValue.includes(',') || stringValue.includes('"')
            ? `"${stringValue.replace(/"/g, '""')}"`
            : stringValue;
        }).join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${entityName.toLowerCase()}_template.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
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
          <Card className={`${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white'} shadow-2xl`}>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className={`${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
                Import {entityName} Data
              </CardTitle>
              <Button variant="ghost" size="icon" onClick={handleClose}>
                <X className="w-4 h-4" />
              </Button>
            </CardHeader>
            
            <CardContent className="space-y-6">
              {templateData.length > 0 && (
                <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-slate-700' : 'bg-blue-50'} border ${isDarkMode ? 'border-slate-600' : 'border-blue-200'}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className={`font-semibold ${isDarkMode ? 'text-slate-200' : 'text-blue-900'}`}>
                        Download Template
                      </h4>
                      <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-blue-700'}`}>
                        Download a sample file with the correct format
                      </p>
                    </div>
                    <Button variant="outline" onClick={downloadTemplate} size="sm">
                      <Download className="w-4 h-4 mr-2" />
                      Template
                    </Button>
                  </div>
                </div>
              )}

              <div>
                <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                  Select Excel or CSV File
                </label>
                <Input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleFileSelect}
                  className={isDarkMode ? 'bg-slate-700 border-slate-600' : ''}
                />
                {file && (
                  <p className={`text-sm mt-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                    Selected: {file.name}
                  </p>
                )}
              </div>

              {file && !extractedData && (
                <Button
                  onClick={handleUpload}
                  disabled={isUploading}
                  className="w-full"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  {isUploading ? 'Processing...' : 'Process File'}
                </Button>
              )}

              {uploadResults && (
                <div className={`p-4 rounded-lg ${
                  uploadResults.success 
                    ? (isDarkMode ? 'bg-green-900/30 border-green-700' : 'bg-green-50 border-green-200')
                    : (isDarkMode ? 'bg-red-900/30 border-red-700' : 'bg-red-50 border-red-200')
                } border`}>
                  <div className="flex items-start gap-3">
                    {uploadResults.success ? (
                      <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
                    )}
                    <div className="flex-1">
                      {uploadResults.success ? (
                        <div>
                          <h4 className={`font-semibold ${isDarkMode ? 'text-green-400' : 'text-green-900'}`}>
                            File Processed Successfully
                          </h4>
                          <p className={`text-sm ${isDarkMode ? 'text-green-300' : 'text-green-700'}`}>
                            Found {uploadResults.totalRows} rows ready for import
                          </p>
                        </div>
                      ) : (
                        <div>
                          <h4 className={`font-semibold ${isDarkMode ? 'text-red-400' : 'text-red-900'}`}>
                            Error Processing File
                          </h4>
                          <p className={`text-sm ${isDarkMode ? 'text-red-300' : 'text-red-700'}`}>
                            {uploadResults.error}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {extractedData && (
                <div className="space-y-4">
                  <div>
                    <h4 className={`font-semibold mb-2 ${isDarkMode ? 'text-slate-200' : 'text-slate-900'}`}>
                      Preview Data ({extractedData.length} records)
                    </h4>
                    <div className={`max-h-40 overflow-y-auto border rounded ${isDarkMode ? 'border-slate-600' : 'border-gray-200'}`}>
                      <table className="w-full text-sm">
                        <thead className={`${isDarkMode ? 'bg-slate-700' : 'bg-gray-50'} sticky top-0`}>
                          <tr>
                            {Object.keys(extractedData[0] || {}).map(key => (
                              <th key={key} className={`px-3 py-2 text-left ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                                {key}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {extractedData.slice(0, 5).map((row, index) => (
                            <tr key={index} className={isDarkMode ? 'border-slate-600' : 'border-gray-200'}>
                              {Object.values(row).map((value, cellIndex) => (
                                <td key={cellIndex} className={`px-3 py-2 border-t ${isDarkMode ? 'text-slate-300 border-slate-600' : 'text-slate-700 border-gray-200'}`}>
                                  {String(value || '')}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {extractedData.length > 5 && (
                      <p className={`text-xs mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                        Showing first 5 rows of {extractedData.length} total
                      </p>
                    )}
                  </div>

                  <div className="flex gap-3">
                    <Button variant="outline" onClick={handleClose} className="flex-1">
                      Cancel
                    </Button>
                    <Button onClick={handleImport} className="flex-1">
                      Import {extractedData.length} Records
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}