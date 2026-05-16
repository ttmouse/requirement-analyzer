import * as XLSX from 'xlsx';
import type { ExcelRow, AnalysisResult } from '../types';

export function parseExcel(file: File): Promise<{ data: ExcelRow[]; columns: string[] }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json<ExcelRow>(sheet, { defval: null });
        const columns = jsonData.length > 0 ? Object.keys(jsonData[0]) : [];
        resolve({ data: jsonData, columns });
      } catch {
        reject(new Error('Excel 解析失败'));
      }
    };

    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsArrayBuffer(file);
  });
}

export function parseCSV(file: File): Promise<{ data: ExcelRow[]; columns: string[] }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const lines = text.split('\n').filter(line => line.trim() !== '');
        if (lines.length === 0) {
          reject(new Error('CSV 文件为空'));
          return;
        }

        // 解析表头
        const headerLine = lines[0];
        const headers = parseCSVLine(headerLine);

        // 解析数据行
        const data: ExcelRow[] = [];
        for (let i = 1; i < lines.length; i++) {
          const values = parseCSVLine(lines[i]);
          const row: ExcelRow = {};
          headers.forEach((header, index) => {
            row[header] = values[index] || null;
          });
          data.push(row);
        }

        const columns = headers.filter(h => h && h.trim() !== '');
        resolve({ data, columns });
      } catch {
        reject(new Error('CSV 解析失败'));
      }
    };

    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsText(file);
  });
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }

  result.push(current.trim());
  return result;
}

export function exportToExcel(
  items: Array<{ raw: ExcelRow; analysis: AnalysisResult | null; sourceType?: string; sourceText?: string }>
): void {
  const exportFields = [
    'ID',
    '数据来源',
    '原始文本',
    '标题',
    '来源',
    '提出人',
    '客户名称',
    '用户角色',
    '原始诉求',
    '原始诉求摘要',
    '诉求类型',
    '是否是真需求',
    '方案污染程度',
    '背后真实问题',
    '业务目标',
    '所属业务模块',
    '影响对象',
    '优先级建议',
    '优先级理由',
    '处理建议',
    '追问问题',
    '产品判断说明',
    '风险提示',
    '建议下一步',
    '反馈时间',
    '备注',
  ];

  const exportData = items.map((item, index) => {
    const raw = item.raw;
    const a = item.analysis;

    const sourceTypeMap: Record<string, string> = {
      excel: 'Excel',
      csv: 'CSV',
      paste: '粘贴',
    };

    return {
      ID: raw['ID'] || index + 1,
      数据来源: item.sourceType ? (sourceTypeMap[item.sourceType] || item.sourceType) : 'Excel',
      原始文本: item.sourceText || '',
      标题: raw['title'] || raw['标题'] || '',
      来源: raw['来源'] || '',
      提出人: raw['提出人'] || '',
      客户名称: raw['客户名称'] || '',
      用户角色: raw['用户角色'] || '',
      原始诉求: raw['description'] || raw['描述'] || raw['原始诉求'] || '',
      原始诉求摘要: a?.summary || '',
      诉求类型: a?.request_type || '',
      是否是真需求: a?.is_real_requirement || '',
      方案污染程度: a?.solution_pollution_level || '',
      背后真实问题: a?.real_problem || '',
      业务目标: a?.business_goal || '',
      所属业务模块: a?.business_module || '',
      影响对象: a?.affected_roles?.join(', ') || '',
      优先级建议: a?.priority || '',
      优先级理由: a?.priority_reason || '',
      处理建议: a?.handling_suggestion || '',
      追问问题: a?.follow_up_questions?.join('\n') || '',
      产品判断说明: a?.product_judgement || '',
      风险提示: a?.risk_warning?.join('\n') || '',
      建议下一步: a?.next_step?.join('\n') || '',
      反馈时间: raw['反馈时间'] || '',
      备注: raw['备注'] || '',
    };
  });

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(exportData);
  ws['!cols'] = exportFields.map(() => ({ wch: 20 }));

  XLSX.utils.book_append_sheet(wb, ws, '诉求分析结果');
  XLSX.writeFile(wb, `诉求分析结果_${new Date().toISOString().slice(0, 10)}.xlsx`);
}
