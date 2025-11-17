
import React, { useRef, useState } from 'react';
import { FileSpreadsheet, Upload } from 'lucide-react';
import { importExcel } from '@/utils/excelUtils';
import { Project } from '@/types';
import { Button } from '@/components/ui/button';

interface ExcelUploadProps {
  onImport: (projects: Project[]) => void;
}

export function ExcelUpload({ onImport }: ExcelUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const handleFileChange = async (file: File) => {
    if (!file) return;
    
    try {
      setIsProcessing(true);
      const projects = await importExcel(file);
      onImport(projects);
    } catch (error) {
      console.error("Error importing Excel file:", error);
    } finally {
      setIsProcessing(false);
    }
  };
  
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };
  
  const handleDragLeave = () => {
    setIsDragging(false);
  };
  
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files.length > 0) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };
  
  return (
    <div 
      className={`
        border-2 border-dashed rounded-lg p-8 text-center
        transition-colors duration-200 ease-in-out
        ${isDragging ? 'border-primary bg-primary/5' : 'border-gray-300 hover:border-primary/70'}
      `}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept=".xlsx,.xls"
        onChange={(e) => e.target.files?.[0] && handleFileChange(e.target.files[0])}
      />
      
      <div className="flex flex-col items-center gap-4">
        <div className="rounded-full bg-primary/10 p-4">
          <FileSpreadsheet size={36} className="text-primary" />
        </div>
        <div>
          <h3 className="text-xl font-medium mb-2">Import Projects from Excel</h3>
          <p className="text-gray-500 mb-4">
            Drag and drop your Excel file, or click to browse
          </p>
          <Button 
            variant="outline" 
            onClick={() => fileInputRef.current?.click()}
            disabled={isProcessing}
          >
            <Upload size={16} className="mr-2" />
            {isProcessing ? 'Processing...' : 'Select Excel File'}
          </Button>
        </div>
      </div>
    </div>
  );
}
