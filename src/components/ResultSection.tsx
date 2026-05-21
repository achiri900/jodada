import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';
import { Download, Copy, Check, Loader2, FileDown, Share2, MessageCircle, ClipboardList, Network, Sparkles, RefreshCw, Bookmark } from 'lucide-react';
import { useState } from 'react';
import { MindMap } from './MindMap';
import { toPng } from 'html-to-image';
import download from 'downloadjs';
import { jsPDF } from 'jspdf';

const PRESETS = [
  { label: 'تبسيط لغة الشرح لتلاميذ الدعم', text: 'يرجى تبسيط لغة الشرح والشروحات والتعليمات الواردة لتكون يسيرة الفهم ومناسبة للتعثرات والتلاميذ ذوي الصعوبات بشكل أكبر.', icon: '💡' },
  { label: 'إدماج مقاربة اللعب والأنشطة الترفيهية', text: 'يرجى إدماج ألعاب تربوية تفاعلية وأنشطة حركية أو مسابقات ذهنية مسلية في جذاذات بناء المفهوم أو التطبيق.', icon: '🎲' },
  { label: 'صياغة وضعية مشكلة من الواقع المعيش', text: 'يرجى صياغة وضعية الانطلاق بأسلوب وضعية مشكلة دالة مستوحاة بالكامل من المحيط الاجتماعي واليومي الواقعي للتلاميذ.', icon: '🏫' },
  { label: 'تكثيف الأسئلة والتقويم التشخيصي والتكويني', text: 'يرجى تزويد الجذاذة بمزيد من الأسئلة التفاعلية المركزة، والتقويم التشخيصي الأولي والدعم الفوري الموجه.', icon: '❓' },
  { label: 'تلخيص المحتوى وجعله مقتضباً ومركزاً', text: 'يرجى تفتيت أو تلخيص المحتوى المولد واختصاره بشكل مركز جداً ومقتضب لتسهيل قراءته وفهمه بسرعة.', icon: '✂️' },
];

interface ResultSectionProps {
  result: string | null;
  mindMapData: any | null;
  type: 'lesson' | 'mindmap';
  schoolType?: 'standard' | 'pioneering';
  onRegenerate?: () => void;
  onEdit?: (instruction: string) => Promise<void>;
  editing?: boolean;
  onSave?: () => void;
  isSaved?: boolean;
}

export function ResultSection({ 
  result, 
  mindMapData, 
  type, 
  schoolType,
  onRegenerate,
  onEdit,
  editing = false,
  onSave,
  isSaved = false
}: ResultSectionProps) {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState<null | 'png' | 'pdf' | 'md' | 'word'>(null);
  const [showShareOptions, setShowShareOptions] = useState(false);
  const [customInstruction, setCustomInstruction] = useState('');

  const handlePresetClick = (presetText: string) => {
    if (onEdit && !editing) {
      onEdit(presetText);
    }
  };

  const handleCustomSubmit = () => {
    if (customInstruction.trim() && onEdit && !editing) {
      onEdit(customInstruction.trim());
      setCustomInstruction('');
    }
  };

  const handleCopy = () => {
    const text = result || JSON.stringify(mindMapData, null, 2);
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = async (format: 'png' | 'pdf' | 'md' | 'word') => {
    if (format === 'word') {
      if (!result) return;
      setDownloading('word');
      try {
        const bodyHtml = markdownToHtml(result);
        const fullHtml = `
          <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
          <head>
            <meta charset="utf-8">
            <title>جذاذة تربوية - المعلم الآلي</title>
            <!--[if gte mso 9]>
            <xml>
              <w:WordDocument>
                <w:View>Print</w:View>
                <w:Zoom>100</w:Zoom>
                <w:DoNotOptimizeForBrowser/>
              </w:WordDocument>
            </xml>
            <![endif]-->
            <style>
              @page {
                size: A4;
                margin: 1.0in 1.0in 1.0in 1.0in;
              }
              body {
                font-family: 'Arial', 'Calibri', 'Times New Roman', sans-serif;
                direction: rtl;
                unicode-bidi: embed;
                text-align: right;
                background-color: #ffffff;
                margin: 0;
                padding: 0;
              }
              table {
                border-collapse: collapse;
                width: 100%;
                margin: 15px 0;
                direction: rtl;
                border: 1px solid #BDC3C7;
              }
              th {
                background-color: #F8F9F9;
                font-weight: bold;
                color: #1A252F;
                border: 1px solid #BDC3C7;
                padding: 10px;
                text-align: right;
              }
              td {
                border: 1px solid #BDC3C7;
                padding: 10px;
                text-align: right;
              }
              h1 {
                font-size: 20pt;
                color: #133E7C;
                border-bottom: 2px solid #D4AF37;
                padding-bottom: 5px;
                margin-top: 25px;
              }
              h2 {
                font-size: 16pt;
                color: #133E7C;
                margin-top: 20px;
              }
              h3 {
                font-size: 13pt;
                color: #2980B9;
                margin-top: 15px;
              }
              p, li {
                font-size: 11pt;
                line-height: 1.6;
                color: #2C3E50;
              }
            </style>
          </head>
          <body>
            <div style="padding: 24px;">
              ${bodyHtml}
            </div>
          </body>
          </html>
        `;
        
        const blob = new Blob(['\ufeff' + fullHtml], { type: 'application/msword;charset=utf-8' });
        download(blob, `جذاذة_تربوية_${Date.now()}.doc`);
      } catch (error) {
        console.error('Word download failed', error);
      } finally {
        setDownloading(null);
      }
    } else if (format === 'pdf') {
      const node = type === 'mindmap' 
        ? document.getElementById('mindmap-capture') 
        : document.getElementById('lesson-content-capture');
        
      if (!node) return;
      
      setDownloading('pdf');
      try {
        const dataUrl = await toPng(node, { 
          backgroundColor: '#ffffff',
          style: { borderRadius: '0', padding: type === 'lesson' ? '24px' : '0' }
        });

        const isLandscape = type === 'mindmap';
        const pdf = new jsPDF(isLandscape ? 'l' : 'p', 'px', [node.offsetWidth + (type === 'lesson' ? 48 : 0), node.offsetHeight + (type === 'lesson' ? 48 : 0)]);
        pdf.addImage(dataUrl, 'PNG', type === 'lesson' ? 24 : 0, type === 'lesson' ? 24 : 0, node.offsetWidth, node.offsetHeight);
        pdf.save(type === 'lesson' ? `جذاذة-تربوية-${Date.now()}.pdf` : `خطاطة-ذهنية-${Date.now()}.pdf`);
      } catch (error) {
        console.error('PDF download failed', error);
      } finally {
        setDownloading(null);
      }
    } else if (format === 'png') {
      const node = document.getElementById('mindmap-capture');
      if (!node) return;
      
      setDownloading('png');
      try {
        const dataUrl = await toPng(node, { 
          backgroundColor: '#ffffff',
          style: { borderRadius: '0' }
        });
        download(dataUrl, `خطاطة-ذهنية-${Date.now()}.png`);
      } catch (error) {
        console.error('PNG download failed', error);
      } finally {
        setDownloading(null);
      }
    } else if (format === 'md') {
      setDownloading('md');
      const blob = new Blob([result || ''], { type: 'text/markdown' });
      download(blob, `جذاذة-تربوية-${Date.now()}.md`);
      setDownloading(null);
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: 'المعلم الآلي الذكي',
      text: `لقد قمت بتوليد ${type === 'lesson' ? 'جذاذة تربوية' : 'خطاطة ذهنية'} لموضوع: ${result?.split('\n')[0] || 'درس جديد'} عبر تطبيق المعلم الآلي.`,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.log('Share error:', err);
        setShowShareOptions(!showShareOptions);
      }
    } else {
      setShowShareOptions(!showShareOptions);
    }
  };

  const shareViaWhatsApp = () => {
    const text = `ألقِ نظرة على هذه ${type === 'lesson' ? 'الجذاذة' : 'الخطاطة'}: ${window.location.href}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.4 }}
      className="bg-white rounded-3xl shadow-xl border border-[#F2F4F4] overflow-hidden"
    >
      <div className="bg-[#FBFCFC] border-b border-[#F2F4F4] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-xl ${schoolType === 'pioneering' ? 'bg-[#FEF9E7] text-[#D4AF37]' : 'bg-[#EBF2FA] text-[#133E7C]'}`}>
            {type === 'lesson' ? <ClipboardList size={22} /> : <Network size={22} />}
          </div>
          <h3 className="font-bold text-[#133E7C]">
            {type === 'lesson' ? 'الجذاذة التربوية المقترحة' : 'الخطاطة الذهنية التفاعلية'}
          </h3>
        </div>
        
        <div className="flex flex-wrap items-center gap-2">
          {/* Share Button Group */}
          <div className="relative">
            <button
              onClick={handleShare}
              className="p-2 text-[#5D6D7E] hover:text-[#133E7C] hover:bg-[#EBF2FA] rounded-lg transition-all flex items-center gap-2 border border-transparent hover:border-[#E2ECF8]"
              title="مشاركة"
            >
              <Share2 size={20} />
              <span className="text-sm font-medium hidden sm:inline">مشاركة</span>
            </button>

            {showShareOptions && (
              <div className="absolute top-full left-0 mt-2 w-48 bg-white border border-[#F2F4F4] shadow-xl rounded-xl p-2 z-50">
                <button 
                  onClick={shareViaWhatsApp}
                  className="w-full flex items-center gap-3 p-3 hover:bg-[#FEF9E7] text-[#D4AF37] rounded-lg transition-colors text-sm"
                >
                  <MessageCircle size={18} />
                  واتساب
                </button>
                <button 
                  onClick={handleCopy}
                  className="w-full flex items-center gap-3 p-3 hover:bg-[#F2F4F4] text-[#5D6D7E] rounded-lg transition-colors text-sm"
                >
                  <Copy size={18} />
                  نسخ الرابط
                </button>
              </div>
            )}
          </div>

          <div className="w-px h-6 bg-[#F2F4F4] mx-1" />

          {/* Conditional rendering for mindmap controls */}
          {type === 'mindmap' && (
            <>
              <button 
                onClick={() => handleDownload('pdf')}
                disabled={!!downloading}
                className="p-2 text-[#5D6D7E] hover:text-[#E74C3C] hover:bg-[#FDEDEC] rounded-lg transition-all disabled:opacity-50 flex items-center gap-1.5 border border-transparent hover:border-[#FADBD8] cursor-pointer" 
                title="تحميل كخريطة ذهنية PDF"
              >
                {downloading === 'pdf' ? <Loader2 size={16} className="animate-spin text-[#E74C3C]" /> : <FileDown size={16} className="text-[#E74C3C]" />}
                <span className="text-xs font-bold hidden sm:inline">تحميل PDF</span>
              </button>

              <button 
                onClick={() => handleDownload('png')}
                disabled={!!downloading}
                className="p-2 text-[#5D6D7E] hover:text-[#3498DB] hover:bg-[#EBF5FB] rounded-lg transition-all disabled:opacity-50 flex items-center gap-1.5 border border-transparent hover:border-[#AED6F1] cursor-pointer" 
                title="تحميل كصورة PNG"
              >
                {downloading === 'png' ? <Loader2 size={16} className="animate-spin text-[#3498DB]" /> : <Download size={16} className="text-[#3498DB]" />}
                <span className="text-xs font-bold hidden sm:inline">حفظ كصورة</span>
              </button>
            </>
          )}

          {/* Conditional rendering for lesson (جذاذة) controls */}
          {type === 'lesson' && (
            <>
              {/* Word Button */}
              <button 
                onClick={() => handleDownload('word')}
                disabled={!!downloading}
                className="p-2 text-[#5D6D7E] hover:text-[#2B579A] hover:bg-[#EAF2F8] rounded-lg transition-all disabled:opacity-50 flex items-center gap-1.5 border border-transparent hover:border-[#D4E6F1] cursor-pointer" 
                title="تصدير كـ Word (مستند مكتب)"
              >
                {downloading === 'word' ? <Loader2 size={16} className="animate-spin text-[#2B579A]" /> : <FileDown size={16} className="text-[#2B579A]" />}
                <span className="text-xs font-bold hidden sm:inline">مستند Word</span>
              </button>

              {/* PDF Button */}
              <button 
                onClick={() => handleDownload('pdf')}
                disabled={!!downloading}
                className="p-2 text-[#5D6D7E] hover:text-[#E74C3C] hover:bg-[#FDEDEC] rounded-lg transition-all disabled:opacity-50 flex items-center gap-1.5 border border-transparent hover:border-[#FADBD8] cursor-pointer" 
                title="تحميل كملف جاهز للطباعة PDF"
              >
                {downloading === 'pdf' ? <Loader2 size={16} className="animate-spin text-[#E74C3C]" /> : <Download size={16} className="text-[#E74C3C]" />}
                <span className="text-xs font-bold hidden sm:inline">وثيقة PDF</span>
              </button>

              {/* MD Button */}
              <button 
                onClick={() => handleDownload('md')}
                disabled={!!downloading}
                className="p-2 text-[#5D6D7E] hover:text-[#133E7C] hover:bg-[#EBF2FA] rounded-lg transition-all disabled:opacity-50 flex items-center gap-1.5 border border-transparent hover:border-[#E2ECF8] cursor-pointer" 
                title="تنزيل كملف نصي Markdown"
              >
                {downloading === 'md' ? <Loader2 size={16} className="animate-spin text-[#133E7C]" /> : <Download size={16} className="text-[#133E7C]" />}
                <span className="text-xs font-bold hidden sm:inline">نص Markdown</span>
              </button>
            </>
          )}

          {onSave && (
            <button
              onClick={onSave}
              className={`p-2.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer border text-xs font-bold ${
                isSaved 
                  ? 'text-[#D4AF37] bg-[#FEF9E7] border-[#FBE6A2] shadow-sm shadow-[#D4AF37]/5' 
                  : 'text-[#5D6D7E] hover:text-[#D4AF37] hover:bg-[#FEF9E7] border-transparent hover:border-[#FBE6A2]'
              }`}
              title={isSaved ? 'إزالة من المحفوظات' : 'حفظ في المحفوظات'}
            >
              <Bookmark size={18} fill={isSaved ? '#D4AF37' : 'none'} className={isSaved ? 'text-[#D4AF37]' : ''} />
              <span>{isSaved ? 'محفوظ' : 'حفظ النتيجة'}</span>
            </button>
          )}

          <button
            onClick={handleCopy}
            className="p-2 text-[#5D6D7E] hover:text-[#133E7C] hover:bg-[#EBF2FA] rounded-lg transition-all sm:ml-2 cursor-pointer"
            title="نسخ المحتوى"
          >
            {copied ? <Check size={20} className="text-[#133E7C]" /> : <Copy size={20} />}
          </button>
        </div>
      </div>

      <div className="p-6 md:p-10">
        {type === 'lesson' ? (
          <div id="lesson-content-capture" className="prose prose-slate max-w-none prose-h1:text-[#133E7C] prose-h2:text-[#133E7C] prose-p:text-[#5D6D7E] markdown-body bg-white p-4 rounded-2xl">
            <ReactMarkdown>{result || ''}</ReactMarkdown>
          </div>
        ) : (
          <div className="min-h-[400px] flex items-center justify-center overflow-x-auto pb-8">
            {mindMapData ? (
              <MindMap data={mindMapData} schoolType={schoolType} />
            ) : (
              <div className="text-[#5D6D7E] italic">
                <ReactMarkdown>{result || ''}</ReactMarkdown>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Revision, Fine-Tuning & Regeneration controls at the bottom of the card */}
      <div className="border-t border-[#F2F4F4] bg-[#FBFCFC] p-6 md:p-8 flex flex-col gap-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h4 className="font-extrabold text-[#133E7C] text-base flex items-center gap-2">
              <Sparkles size={18} className="text-[#D4AF37]" />
              <span>تحسين وتطوير وتعديل الجذاذة بذكاء</span>
            </h4>
            <p className="text-xs text-[#7F8C8D] mt-1">هل تريد إضافة بيداغوجية لعب، تبسيط الشرح، أو مراجعة مخصصة؟ اختر من الاقتراحات السريعة أو اكتب تعديلك الخاص.</p>
          </div>

          {onRegenerate && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onRegenerate}
              disabled={editing}
              className="flex items-center gap-2 bg-white hover:bg-[#F8F9F9] text-[#5D6D7E] hover:text-[#133E7C] px-4 py-2.5 rounded-xl border border-gray-200 text-xs font-black transition-all cursor-pointer shadow-sm self-start md:self-center disabled:opacity-40"
            >
              <RefreshCw size={14} className={editing ? "animate-spin text-[#133E7C]" : ""} />
              <span>إعادة توليد بالكامل</span>
            </motion.button>
          )}
        </div>

        {/* Quick adjustments/presets */}
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((pst, index) => (
            <motion.button
              key={index}
              whileHover={{ y: -1, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={editing}
              onClick={() => handlePresetClick(pst.text)}
              className="px-3.5 py-2.5 bg-white hover:bg-[#FEF9E7] text-xs font-bold text-[#5D6D7E] hover:text-[#D4AF37] border border-gray-100 hover:border-[#FBE6A2] rounded-2xl transition-all flex items-center gap-1.5 shadow-xs disabled:opacity-40 cursor-pointer"
            >
              <span className="text-sm select-none">{pst.icon}</span>
              <span>{pst.label}</span>
            </motion.button>
          ))}
        </div>

        {/* Custom refinement prompt input */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={customInstruction}
              onChange={(e) => setCustomInstruction(e.target.value)}
              placeholder="اكتب التعديل المطلوب هنا... (مثال: أضف أنشطة باللعب، بسّط وضعية الانطلاق، أضف أسئلة تقويمية)"
              className="w-full bg-white border border-[#E5E8E8] rounded-xl py-3 px-4 pr-10 text-sm focus:border-[#133E7C] focus:ring-1 focus:ring-[#133E7C]/20 outline-none transition-all placeholder:text-gray-400 font-medium text-right"
              dir="rtl"
              disabled={editing}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && customInstruction.trim() && !editing) {
                  handleCustomSubmit();
                }
              }}
            />
            <MessageCircle size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          </div>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleCustomSubmit}
            disabled={editing || !customInstruction.trim()}
            className="bg-[#133E7C] hover:bg-[#0D2C59] text-white px-6 py-3 rounded-xl text-xs font-black shadow-md flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {editing ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                <span>جاري التعديل...</span>
              </>
            ) : (
              <>
                <Sparkles size={14} className="text-[#F1C40F]" />
                <span>تعديل ذكي</span>
              </>
            )}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

function parseInlineMarkdown(text: string): string {
  let content = text;
  // Bold **word**
  content = content.replace(/\*\*(.*?)\*\*/g, '<strong style="color: #1A252F;">$1</strong>');
  // Italic *word*
  content = content.replace(/\*(.*?)\*/g, '<em style="color: #7F8C8D;">$1</em>');
  // Inline code `code`
  content = content.replace(/`(.*?)`/g, '<code style="background-color: #F8F9F9; padding: 2px 4px; border: 1px solid #E5E8E8; border-radius: 4px; font-family: Courier New; font-size: 9.5pt;">$1</code>');
  return content;
}

function markdownToHtml(md: string): string {
  let html = md;
  
  // Clean carriage returns
  html = html.replace(/\r\n/g, '\n');
  
  // Format tables first (since they are block structures)
  const lines = html.split('\n');
  let inTable = false;
  let tableHeaders: string[] = [];
  let tableRows: string[][] = [];
  let newLines: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.startsWith('|') && line.endsWith('|')) {
      // It's a table line
      const cells = line.split('|').map(c => c.trim()).filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);
      
      // Check if it is a separator line like |---|---|
      const isSeparator = cells.every(c => /^:?-+:?$/.test(c));
      
      if (isSeparator) {
        continue;
      }
      
      if (!inTable) {
        inTable = true;
        tableHeaders = cells;
      } else {
        tableRows.push(cells);
      }
    } else {
      if (inTable) {
        // Emit table HTML
        let tableHtml = '<table border="1" style="border-collapse: collapse; width: 100%; margin: 15px 0; font-size: 11pt; border-color: #BDC3C7; text-align: right;" dir="rtl">\n';
        // Header
        tableHtml += '  <tr style="background-color: #F2F4F4; font-weight: bold; color: #1A252F;">\n';
        tableHeaders.forEach(cell => {
          tableHtml += `    <th style="padding: 10px; border: 1px solid #BDC3C7; text-align: right;">${parseInlineMarkdown(cell)}</th>\n`;
        });
        tableHtml += '  </tr>\n';
        // Rows
        tableRows.forEach((row, idx) => {
          const bg = idx % 2 === 0 ? '#FFFFFF' : '#FAFAFA';
          tableHtml += `  <tr style="background-color: ${bg};">\n`;
          row.forEach(cell => {
            tableHtml += `    <td style="padding: 10px; border: 1px solid #BDC3C7; text-align: right;">${parseInlineMarkdown(cell)}</td>\n`;
          });
          tableHtml += '  </tr>\n';
        });
        tableHtml += '</table>\n';
        newLines.push(tableHtml);
        
        inTable = false;
        tableHeaders = [];
        tableRows = [];
      }
      newLines.push(line);
    }
  }
  
  if (inTable) {
    let tableHtml = '<table border="1" style="border-collapse: collapse; width: 100%; margin: 15px 0; font-size: 11pt; border-color: #BDC3C7; text-align: right;" dir="rtl">\n';
    tableHtml += '  <tr style="background-color: #F2F4F4; font-weight: bold; color: #1A252F;">\n';
    tableHeaders.forEach(cell => {
      tableHtml += `    <th style="padding: 10px; border: 1px solid #BDC3C7; text-align: right;">${parseInlineMarkdown(cell)}</th>\n`;
    });
    tableHtml += '  </tr>\n';
    tableRows.forEach((row, idx) => {
      const bg = idx % 2 === 0 ? '#FFFFFF' : '#FAFAFA';
      tableHtml += `  <tr style="background-color: ${bg};">\n`;
      row.forEach(cell => {
        tableHtml += `    <td style="padding: 10px; border: 1px solid #BDC3C7; text-align: right;">${parseInlineMarkdown(cell)}</td>\n`;
      });
      tableHtml += '  </tr>\n';
    });
    tableHtml += '</table>\n';
    newLines.push(tableHtml);
  }

  // Joint back to string
  let processedHtml = newLines.join('\n');

  // Replace headings
  processedHtml = processedHtml.replace(/^# (.*?)$/gm, '<h1 style="font-family: Arial; font-size: 20pt; color: #133E7C; margin-top: 20px; margin-bottom: 10px; border-bottom: 2px solid #D4AF37; padding-bottom: 5px;">$1</h1>');
  processedHtml = processedHtml.replace(/^## (.*?)$/gm, '<h2 style="font-family: Arial; font-size: 16pt; color: #133E7C; margin-top: 18px; margin-bottom: 8px;">$1</h2>');
  processedHtml = processedHtml.replace(/^### (.*?)$/gm, '<h3 style="font-family: Arial; font-size: 13pt; color: #D4AF37; margin-top: 12px; margin-bottom: 6px;">$1</h3>');
  processedHtml = processedHtml.replace(/^#### (.*?)$/gm, '<h4 style="font-family: Arial; font-size: 11pt; color: #34495E; margin-top: 10px; margin-bottom: 4px; font-weight: bold;">$1</h4>');

  // Replace blockquotes
  processedHtml = processedHtml.replace(/^> (.*?)$/gm, '<div style="background-color: #FAF7F0; border-right: 4px solid #D4AF37; padding: 10px 15px; margin: 10px 0; color: #133E7C; font-style: italic;">$1</div>');

  // Replace lines/horizontal rules
  processedHtml = processedHtml.replace(/^---$/gm, '<hr style="border: 0; border-top: 1px solid #BDC3C7; margin: 20px 0;" />');

  // Parse Lists (Unordered & Ordered)
  processedHtml = processedHtml.replace(/^\s*[-*+]\s+(.*?)$/gm, '<li style="margin-right: 20px; margin-bottom: 4px;">$1</li>');
  processedHtml = processedHtml.replace(/^\s*\d+\.\s+(.*?)$/gm, '<li style="margin-right: 20px; list-style-type: decimal; margin-bottom: 4px;">$1</li>');

  // Group continuous <li> blocks inside <ul> or <ol>
  processedHtml = processedHtml.replace(/(<li.*?>.*?<\/li>\n?)+/g, (match) => {
    const isDecimal = match.includes('list-style-type: decimal');
    const tag = isDecimal ? 'ol' : 'ul';
    const cleanMatch = match.replace(/ list-style-type: decimal;/g, '');
    return `<${tag} style="margin: 10px 0; padding-right: 20px; direction: rtl;">\n${cleanMatch}</${tag}>\n`;
  });

  // Highlight inline styling
  processedHtml = parseInlineMarkdown(processedHtml);

  // Wrap double newlines in paragraphs
  const paragraphs = processedHtml.split('\n\n');
  const finalContent = paragraphs.map(p => {
    const trimmed = p.trim();
    if (!trimmed) return '';
    if (trimmed.startsWith('<h') || trimmed.startsWith('<table') || trimmed.startsWith('<div') || trimmed.startsWith('<ul') || trimmed.startsWith('<ol') || trimmed.startsWith('<hr') || trimmed.startsWith('<li')) {
      return trimmed;
    }
    return `<p style="line-height: 1.6; margin-bottom: 12px; color: #2C3E50; font-size: 11pt;">${trimmed}</p>`;
  }).join('\n');

  return finalContent;
}
