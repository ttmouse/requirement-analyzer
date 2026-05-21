import React, { useCallback, useState } from 'react';
import { Upload, CheckCircle } from 'lucide-react';
import { cn } from '@/utils/helpers';
import { parseExcel, parseCSV } from '@/services/excel';
import { useAppStore } from '@/stores/appStore';

interface UploadZoneProps {
  onFileSelected: (file: File) => void;
}

export function UploadZone({ onFileSelected }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const { uploadStatus, setUploadStatus, setExcelData, columnNames } = useAppStore();

  const handleFile = useCallback(
    async (file: File) => {
      const isExcel = file.name.match(/\.(xlsx|xls)$/i);
      const isCSV = file.name.match(/\.csv$/i);

      if (!isExcel && !isCSV) {
        alert('请上传 Excel 文件 (.xlsx, .xls) 或 CSV 文件 (.csv)');
        return;
      }

      setUploadStatus('uploading');

      try {
        let data, columns;
        if (isCSV) {
          ({ data, columns } = await parseCSV(file));
        } else {
          ({ data, columns } = await parseExcel(file));
        }
        setExcelData(data, columns);
        setUploadStatus('ready');
        onFileSelected(file);
      } catch (error: any) {
        console.error('Parse error:', error);
        setUploadStatus('error');
        alert('文件解析失败: ' + error.message);
      }
    },
    [setExcelData, setUploadStatus, onFileSelected]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const isReady = uploadStatus === 'ready';
  const isUploading = uploadStatus === 'uploading';

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl border-2 transition-all duration-300 cursor-pointer',
        isDragging && 'scale-[1.02]',
        isDragging ? 'border-primary/50 bg-primary/5' : 'border-border',
        isReady && 'border-emerald-500/50 bg-emerald-50/50',
        isUploading && 'border-amber-500/50'
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        type="file"
        accept=".xlsx,.xls,.csv"
        onChange={handleChange}
        className="absolute inset-0 w-full h-full cursor-pointer opacity-0 z-10"
      />

      {isUploading && (
        <div className="absolute inset-0 skeleton-shimmer" />
      )}

      <div className="flex flex-col items-center justify-center gap-[16px] p-10 text-center relative z-0">
        {isReady ? (
          <>
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center">
              <CheckCircle className="h-7 w-7 text-emerald-600" />
            </div>
            <div>
              <p className="font-semibold text-foreground">文件已加载</p>
              <p className="text-[14px] text-muted-foreground mt-1">
                {columnNames.length} 个字段，{useAppStore.getState().excelData?.length || 0} 条数据
              </p>
            </div>
          </>
        ) : isUploading ? (
          <>
            <div className="w-14 h-14 rounded-2xl bg-amber-100 flex items-center justify-center">
              <svg className="h-7 w-7 text-amber-600 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray="31.416" strokeDashoffset="10" />
              </svg>
            </div>
            <div>
              <p className="font-semibold text-foreground">解析中...</p>
              <p className="text-[14px] text-muted-foreground mt-1">正在读取文件内容</p>
            </div>
          </>
        ) : (
          <>
            <div className={cn(
              'w-14 h-14 rounded-2xl flex items-center justify-center transition-colors duration-300',
              isDragging ? 'bg-primary/10' : 'bg-muted'
            )}>
              <Upload className={cn(
                'h-7 w-7 transition-colors duration-300',
                isDragging ? 'text-primary' : 'text-muted-foreground'
              )} />
            </div>
            <div>
              <p className="font-semibold text-foreground">点击或拖拽上传 Excel/CSV 文件</p>
              <p className="text-[14px] text-muted-foreground mt-1">支持 .xlsx, .xls, .csv 格式</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
