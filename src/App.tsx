import { useCallback, useEffect, useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAppStore } from './stores/appStore';
import { UploadZone } from './components/upload/UploadZone';
import { PastePanel } from './components/upload/PastePanel';
import { FieldMapper } from './components/upload/FieldMapper';
import { SettingsDialog } from './components/config/SettingsDialog';
import { OverviewCards } from './components/results/OverviewCards';
import { FilterBar } from './components/results/FilterBar';
import { ResultsTable } from './components/results/ResultsTable';
import { DetailDrawer } from './components/results/DetailDrawer';
import PrinciplesManager from './components/principles/PrinciplesManager';
import { Button } from './components/ui/button';
import { Progress } from './components/ui/progress';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card';
import { exportToExcel } from './services/excel';
import { analyzeItem } from './services/api';
import { Badge } from './components/ui/badge';
import Sidebar from './components/layout/Sidebar';

function AnalysisPage() {
  const {
    excelData,
    columnNames,
    fieldMapping,
    config,
    items,
    setItems,
    progress,
    setProgress,
    uploadStatus,
    setUploadStatus,
    updateItem,
    updateItemAnalysis,
  } = useAppStore();

  const handleFileSelected = useCallback(() => {
    if (!excelData || !fieldMapping.description_field) return;

    const newItems = excelData.map((row, index) => ({
      id: String(row['ID'] || index + 1),
      raw: row,
      originalRequest: String(row[fieldMapping.description_field!] || ''),
      analysis: null,
      status: 'pending' as const,
    }));

    setItems(newItems);
  }, [excelData, fieldMapping, setItems]);

  useEffect(() => {
    if (excelData && fieldMapping.description_field && items.length === 0) {
      const newItems = excelData.map((row, index) => ({
        id: String(row['ID'] || index + 1),
        raw: row,
        originalRequest: String(row[fieldMapping.description_field!] || ''),
        analysis: null,
        status: 'pending' as const,
      }));
      setItems(newItems);
    }
  }, [excelData, fieldMapping.description_field, setItems]);

  const handleStartAnalysis = useCallback(async () => {
    if (items.length === 0) return;

    setUploadStatus('analyzing');
    setProgress({ total: items.length, completed: 0, failed: 0 });

    const pendingItems = items.filter((i) => i.status === 'pending');
    let completed = 0;
    let failed = 0;

    const processItem = async (item: typeof items[0]) => {
      const context: Record<string, string> = {};
      if (fieldMapping.sourceColumn && item.raw[fieldMapping.sourceColumn]) {
        context['来源'] = String(item.raw[fieldMapping.sourceColumn]);
      }
      if (fieldMapping.customerColumn && item.raw[fieldMapping.customerColumn]) {
        context['客户名称'] = String(item.raw[fieldMapping.customerColumn]);
      }
      if (fieldMapping.roleColumn && item.raw[fieldMapping.roleColumn]) {
        context['用户角色'] = String(item.raw[fieldMapping.roleColumn]);
      }
      if (fieldMapping.module_field && item.raw[fieldMapping.module_field]) {
        context['业务模块'] = String(item.raw[fieldMapping.module_field]);
      }
      if (fieldMapping.title_field && item.raw[fieldMapping.title_field]) {
        context['标题'] = String(item.raw[fieldMapping.title_field]);
      }
      if (fieldMapping.owner_field && item.raw[fieldMapping.owner_field]) {
        context['负责人'] = String(item.raw[fieldMapping.owner_field]);
      }
      if (fieldMapping.priority_field && item.raw[fieldMapping.priority_field]) {
        context['优先级'] = String(item.raw[fieldMapping.priority_field]);
      }
      if (fieldMapping.status_field && item.raw[fieldMapping.status_field]) {
        context['状态'] = String(item.raw[fieldMapping.status_field]);
      }
      if (fieldMapping.url_field && item.raw[fieldMapping.url_field]) {
        context['链接'] = String(item.raw[fieldMapping.url_field]);
      }
      if (fieldMapping.created_at_field && item.raw[fieldMapping.created_at_field]) {
        context['创建时间'] = String(item.raw[fieldMapping.created_at_field]);
      }

      updateItem(item.id, { status: 'analyzing' });

      for (let retry = 0; retry < config.retryAttempts; retry++) {
        const result = await analyzeItem(item.originalRequest, context, config);

        if (result.success && result.data) {
          updateItemAnalysis(item.id, result.data);
          completed++;
          setProgress({ completed, failed });
          return;
        }

        if (retry === config.retryAttempts - 1) {
          updateItem(item.id, {
            status: 'failed',
            errorMessage: result.error || '分析失败',
          });
          failed++;
          setProgress({ completed, failed });
          return;
        }

        await new Promise((r) => setTimeout(r, 1000));
      }
    };

    const batches: typeof items[] = [];
    for (let i = 0; i < pendingItems.length; i += config.maxConcurrency) {
      batches.push(pendingItems.slice(i, i + config.maxConcurrency));
    }

    for (const batch of batches) {
      await Promise.all(batch.map(processItem));
    }

    setUploadStatus('completed');
  }, [items, fieldMapping, config, updateItem, updateItemAnalysis, setProgress, setUploadStatus]);

  const handleExport = useCallback(() => {
    const itemsWithAnalysis = items.map((item) => ({
      raw: item.raw,
      analysis: item.analysis,
      sourceType: item.sourceType,
      sourceText: item.sourceText,
    }));
    exportToExcel(itemsWithAnalysis);
  }, [items]);

  const progressPercent = progress.total > 0
    ? Math.round((progress.completed / progress.total) * 100)
    : 0;

  return (
    <main className="flex-1 p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>1. 上传 Excel 文件</CardTitle>
        </CardHeader>
        <CardContent>
          <UploadZone onFileSelected={handleFileSelected} />
        </CardContent>
      </Card>

      <PastePanel />

      {(columnNames.length > 0 || items.length > 0) && (
        <Card>
          <CardHeader>
            <CardTitle>2. 字段映射</CardTitle>
          </CardHeader>
          <CardContent>
            <FieldMapper />
          </CardContent>
        </Card>
      )}

      {(columnNames.length > 0 || items.length > 0) && (
        <>
          <div className="flex justify-center">
            <Button
              size="lg"
              onClick={handleStartAnalysis}
              disabled={items.length === 0 || uploadStatus === 'analyzing'}
            >
              {uploadStatus === 'analyzing' ? '分析中...' : '开始分析'}
            </Button>
          </div>
        </>
      )}

      {uploadStatus === 'analyzing' && (
        <Card>
          <CardContent className="py-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>分析进度</span>
                <span>
                  {progress.completed} / {progress.total} ({progressPercent}%)
                  {progress.failed > 0 && (
                    <Badge variant="destructive" className="ml-2">
                      失败 {progress.failed}
                    </Badge>
                  )}
                </span>
              </div>
              <Progress value={progressPercent} />
            </div>
          </CardContent>
        </Card>
      )}

      <OverviewCards />

      {(uploadStatus === 'completed' || uploadStatus === 'analyzing') && items.length > 0 && (
        <>
          <FilterBar />
          <ResultsTable />

          <div className="flex justify-center">
            <Button onClick={handleExport} disabled={uploadStatus === 'analyzing'}>
              导出 Excel
            </Button>
          </div>
        </>
      )}
    </main>
  );
}

function PlaceholderPage({ title }: { title: string }) {
  return (
    <main className="flex-1 p-6">
      <div className="flex items-center justify-center h-full">
        <div className="text-center max-w-sm">
          {/* Coming soon badge */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-600 text-xs font-medium mb-6">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2m6-2a10 10 0 11-20 0 10 10 0 0120 0z" />
            </svg>
            即将上线
          </div>

          {/* Icon placeholder */}
          <div className="w-16 h-16 mx-auto rounded-2xl bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>

          <h1 className="text-2xl font-bold text-gray-800 mb-2">{title}</h1>
          <p className="text-gray-400 text-sm leading-relaxed">
            该功能正在开发中，请期待后续更新。
          </p>

          {/* Decorative dots */}
          <div className="flex items-center justify-center gap-1.5 mt-6">
            <div className="w-1.5 h-1.5 rounded-full bg-gray-300" />
            <div className="w-1.5 h-1.5 rounded-full bg-gray-400" />
            <div className="w-1.5 h-1.5 rounded-full bg-gray-500" />
          </div>
        </div>
      </div>
    </main>
  );
}

function App() {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const location = useLocation();
  const isPrinciplesPage = location.pathname === '/principles';

  return (
    <div className="min-h-screen bg-[#f7f8fb] flex">
      {/* PrinciplesManager has its own complete sidebar - don't render shared Sidebar for /principles */}
      {!isPrinciplesPage && <Sidebar onOpenSettings={() => setSettingsOpen(true)} />}

      <main className={`flex-1 ${isPrinciplesPage ? '' : ''}`}>
        <Routes>
          <Route path="/" element={<Navigate to="/principles" replace />} />
          <Route path="/principles" element={<PrinciplesManager onOpenSettings={() => setSettingsOpen(true)} />} />
          <Route path="/analyze" element={<AnalysisPage />} />
          <Route path="/principle-relations" element={<PlaceholderPage title="原则关系" />} />
          <Route path="/projects" element={<PlaceholderPage title="项目管理" />} />
          <Route path="/business-domains" element={<PlaceholderPage title="业务域管理" />} />
          <Route path="/roles" element={<PlaceholderPage title="角色管理" />} />
          <Route path="/endpoints" element={<PlaceholderPage title="端类型管理" />} />
          <Route path="/review-dimensions" element={<PlaceholderPage title="评审维度管理" />} />
          <Route path="/system-config" element={<PlaceholderPage title="系统配置" />} />
          <Route path="/prompt-versions" element={<PlaceholderPage title="Prompt 版本" />} />
          <Route path="/operation-logs" element={<PlaceholderPage title="操作日志" />} />
        </Routes>
      </main>

      <DetailDrawer />

      <SettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}

export default App;
