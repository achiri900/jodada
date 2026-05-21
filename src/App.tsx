import { Header } from './components/Header';
import { GeneratorForm } from './components/GeneratorForm';
import { ResultSection } from './components/ResultSection';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ClipboardList, Network, School, FolderHeart, Calendar, Trash2, Bookmark } from 'lucide-react';
import { SavedItem } from './types';

export default function App() {
  const [result, setResult] = useState<string | null>(null);
  const [mindMapData, setMindMapData] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [type, setType] = useState<'lesson' | 'mindmap'>('lesson');
  const [schoolType, setSchoolType] = useState<'standard' | 'pioneering'>('standard');
  const [lastTopic, setLastTopic] = useState<string>('');
  const [lastLevel, setLastLevel] = useState<string>('');
  const [lastSubject, setLastSubject] = useState<string>('');

  const [savedItems, setSavedItems] = useState<SavedItem[]>(() => {
    try {
      const items = localStorage.getItem('mouallim_saved_results');
      return items ? JSON.parse(items) : [];
    } catch {
      return [];
    }
  });

  const isCurrentSaved = savedItems.some(item => 
    (type === 'lesson' && item.result === result) || 
    (type === 'mindmap' && item.mindMapData && JSON.stringify(item.mindMapData) === JSON.stringify(mindMapData))
  );

  const scrollToForm = () => {
    const element = document.getElementById('generator-form-container');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleGenerate = async (
    topic: string, 
    generationType: 'lesson' | 'mindmap', 
    selectedSchoolType: 'standard' | 'pioneering',
    level?: string,
    subject?: string
  ) => {
    setLoading(true);
    setLastTopic(topic);
    setLastLevel(level || 'المستوى الرابع (4ème AEP)');
    setLastSubject(subject || 'اللغة العربية');
    setResult(null);
    setMindMapData(null);
    setType(generationType);
    setSchoolType(selectedSchoolType);

    const schoolContext = selectedSchoolType === 'pioneering' ? 'لمؤسسات الريادة' : 'لمدرسة عادية';

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          prompt: `موضوع الدرس: ${topic} (${schoolContext})`,
          type: generationType 
        }),
      });

      const data = await response.json();
      if (generationType === 'lesson') {
        setResult(data.result);
      } else {
        try {
          setMindMapData(JSON.parse(data.result));
        } catch (e) {
          console.error("Failed to parse JSON result", data.result);
          setResult(data.result);
        }
      }
    } catch (error) {
      console.error('Error generating content:', error);
      setResult('حدث خطأ أثناء التوليد. يرجى المحاولة مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (instruction: string) => {
    setEditing(true);
    try {
      const response = await fetch('/api/edit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          previousContent: type === 'lesson' ? result : mindMapData,
          instruction,
          type,
          schoolType
        }),
      });

      const data = await response.json();
      if (type === 'lesson') {
        setResult(data.result);
      } else {
        try {
          setMindMapData(JSON.parse(data.result));
        } catch (e) {
          console.error("Failed to parse edit JSON", data.result);
          setResult(data.result);
        }
      }
    } catch (error) {
      console.error('Error updating content:', error);
    } finally {
      setEditing(false);
    }
  };

  const handleSaveResult = () => {
    if (!result && !mindMapData) return;

    if (isCurrentSaved) {
      const updated = savedItems.filter(item => 
        !( (type === 'lesson' && item.result === result) || 
           (type === 'mindmap' && item.mindMapData && JSON.stringify(item.mindMapData) === JSON.stringify(mindMapData)) )
      );
      setSavedItems(updated);
      localStorage.setItem('mouallim_saved_results', JSON.stringify(updated));
      return;
    }

    let displayTitle = lastTopic;
    if (lastTopic.includes(' - درس: ')) {
      displayTitle = lastTopic.split(' - lesson: ')[1] || lastTopic.split(' - درس: ')[1];
    } else if (lastTopic.includes('درس: ')) {
      displayTitle = lastTopic.split('درس: ')[1];
    }

    const newItem: SavedItem = {
      id: Date.now().toString(),
      topic: lastTopic,
      displayTitle,
      level: lastLevel || 'المستوى الرابع (4ème AEP)',
      subject: lastSubject || 'اللغة العربية',
      type,
      schoolType,
      result,
      mindMapData,
      date: new Date().toLocaleDateString('ar-EG', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    };

    const updated = [newItem, ...savedItems];
    setSavedItems(updated);
    localStorage.setItem('mouallim_saved_results', JSON.stringify(updated));
  };

  const handleDeleteSavedItem = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const updated = savedItems.filter(item => item.id !== id);
    setSavedItems(updated);
    localStorage.setItem('mouallim_saved_results', JSON.stringify(updated));
  };

  const handleLoadSavedItem = (item: SavedItem) => {
    setResult(item.result);
    setMindMapData(item.mindMapData);
    setType(item.type);
    setSchoolType(item.schoolType);
    setLastTopic(item.topic);
    setLastLevel(item.level);
    setLastSubject(item.subject);

    setTimeout(() => {
      const element = document.getElementById('result-section-container');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  return (
    <div className="min-h-screen bg-[#FDFCF9] text-[#2C3E50] font-sans rtl" dir="rtl">
      <Header />
      
      <main className="max-w-5xl mx-auto px-4 py-12" id="app-hero">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold text-[#133E7C] mb-4">
              مساعد المعلم الذكي
            </h2>
            <p className="text-[#D4AF37] font-bold mb-4 tracking-wider">بإشراف الأستاذ محمد العشيري</p>
            <p className="text-lg text-[#5D6D7E] max-w-2xl mx-auto">
              أنشئ جذاذاتك التربوية وخطاطاتك الذهنية في ثوانٍ باستخدام أحدث تقنيات الذكاء الاصطناعي.
            </p>
          </div>

          {/* Interactive Feature Cards with Rich Hover Animation */}
          <div id="features-container" className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12 max-w-4xl mx-auto">
            <motion.div
              whileHover={{ y: -8, scale: 1.03, boxShadow: "0 20px 25px -5px rgba(19,62,124,0.1), 0 10px 10px -5px rgba(19,62,124,0.04)" }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
              onClick={scrollToForm}
              className="bg-white rounded-3xl p-6 border-2 border-[#F2F4F4] cursor-pointer relative overflow-hidden group hover:border-[#133E7C] transition-colors"
            >
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#EBF2FA] rounded-full blur-2xl group-hover:bg-[#EBF2FA]/80 transition-colors" />
              <div className="p-4 bg-[#EBF2FA] text-[#133E7C] rounded-2xl w-fit mb-5 group-hover:bg-[#133E7C] group-hover:text-white transition-all duration-300 shadow-sm shadow-[#133E7C]/10">
                <ClipboardList size={26} />
              </div>
              <h3 className="font-extrabold text-xl text-[#1A252F] mb-3 group-hover:text-[#133E7C] transition-colors">جذاذات تربوية متكاملة</h3>
              <p className="text-sm text-[#5D6D7E] leading-relaxed">
                توليد جذاذات بيداغوجية احترافية ومفصلة تتبع التوجيهات الرسمية بوزارة التربية الوطنية في ثوانٍ.
              </p>
              <div className="mt-4 flex items-center gap-1 text-xs font-bold text-[#133E7C] opacity-0 group-hover:opacity-100 transition-opacity">
                <span>ابدأ الآن</span>
                <span>←</span>
              </div>
            </motion.div>

            <motion.div
              whileHover={{ y: -8, scale: 1.03, boxShadow: "0 20px 25px -5px rgba(212,175,55,0.1), 0 10px 10px -5px rgba(212,175,55,0.04)" }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
              onClick={scrollToForm}
              className="bg-white rounded-3xl p-6 border-2 border-[#F2F4F4] cursor-pointer relative overflow-hidden group hover:border-[#D4AF37] transition-colors"
            >
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#FEF9E7] rounded-full blur-2xl group-hover:bg-[#FEF9E7]/80 transition-colors" />
              <div className="p-4 bg-[#FEF9E7] text-[#D4AF37] rounded-2xl w-fit mb-5 group-hover:bg-[#D4AF37] group-hover:text-white transition-all duration-300 shadow-sm shadow-[#D4AF37]/10">
                <Network size={26} />
              </div>
              <h3 className="font-extrabold text-xl text-[#1A252F] mb-3 group-hover:text-[#D4AF37] transition-colors">خطاطات ذهنية تفاعلية</h3>
              <p className="text-sm text-[#5D6D7E] leading-relaxed">
                تصميم خرائط مفاهيمية ذكية بصرياً ومصنفة لتوضيح الهيكل البيداغوجي بشكل سلس للأستاذ والتلميذ.
              </p>
              <div className="mt-4 flex items-center gap-1 text-xs font-bold text-[#D4AF37] opacity-0 group-hover:opacity-100 transition-opacity">
                <span>ابدأ الآن</span>
                <span>←</span>
              </div>
            </motion.div>
          </div>

          {/* My Saved Results Section */}
          <AnimatePresence>
            {savedItems.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="mb-12 bg-white rounded-3xl p-6 md:p-8 border border-[#F2F4F4] shadow-xl shadow-[#133E7C]/5 relative"
              >
                <div className="flex items-center justify-between mb-6 border-b border-[#F2F4F4] pb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 sm:p-2.5 bg-[#FEF9E7] text-[#D4AF37] rounded-xl shadow-xs">
                      <FolderHeart size={24} />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-lg sm:text-xl text-[#133E7C]">نتائجي المحفوظة</h3>
                      <p className="text-xs text-[#7F8C8D]">الجذاذات والخطاطات الذهنية التي قمت بحفظها للعودة إليها لاحقاً</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold bg-[#EBF2FA] text-[#133E7C] px-3 py-1.5 rounded-full">
                    {savedItems.length} عناصر محفوظة
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[360px] overflow-y-auto pr-1">
                  {savedItems.map((item) => (
                    <motion.div
                      key={item.id}
                      whileHover={{ y: -2, scale: 1.01 }}
                      onClick={() => handleLoadSavedItem(item)}
                      className="bg-[#FBFCFC] border border-[#F2F4F4] hover:bg-white rounded-2xl p-5 cursor-pointer relative transition-all group duration-300 shadow-xs hover:shadow-md hover:border-[#FBE6A2]"
                    >
                      <div className="flex justify-between items-start gap-3">
                        <div className="space-y-2 flex-1 text-right">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[10px] px-2 py-0.5 bg-[#EBF2FA] text-[#133E7C] rounded-md font-bold">
                              {item.subject}
                            </span>
                            <span className="text-[10px] px-2 py-0.5 bg-[#FEF9E7] text-[#D4AF37] rounded-md font-bold">
                              {item.level.split(' ')[0]} {item.level.split(' ')[1] || ''}
                            </span>
                            <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold ${
                              item.schoolType === 'pioneering' ? 'bg-[#D4AF37]/10 text-[#D4AF37]' : 'bg-[#133E7C]/10 text-[#133E7C]'
                            }`}>
                              {item.schoolType === 'pioneering' ? 'ريادة' : 'عادية'}
                            </span>
                          </div>
                          <h4 className="font-extrabold text-base text-[#1A252F] group-hover:text-[#133E7C] transition-colors leading-snug">
                            {item.displayTitle}
                          </h4>
                          <div className="flex items-center gap-1.5 text-[11px] text-[#AAB7B8]">
                            <Calendar size={12} />
                            <span>{item.date}</span>
                          </div>
                        </div>

                        <div className="flex flex-col items-end justify-between h-full min-h-[70px] gap-2">
                          <div className={`p-2.5 rounded-xl ${
                            item.type === 'lesson' ? 'bg-[#EBF2FA] text-[#133E7C]' : 'bg-[#FEF9E7] text-[#D4AF37]'
                          }`} title={item.type === 'lesson' ? 'جذاذة تربوية' : 'خطاطة ذهنية'}>
                            {item.type === 'lesson' ? <ClipboardList size={18} /> : <Network size={18} />}
                          </div>

                          <button
                            onClick={(e) => handleDeleteSavedItem(item.id, e)}
                            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                            title="حذف من المحفوظات"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div id="generator-form-container">
            <GeneratorForm onGenerate={handleGenerate} isLoading={loading} />
          </div>

          <div id="result-section-container">
            <AnimatePresence mode="wait">
              {(result || mindMapData) && (
                <ResultSection 
                  result={result} 
                  mindMapData={mindMapData} 
                  type={type} 
                  schoolType={schoolType}
                  onRegenerate={() => handleGenerate(lastTopic, type, schoolType, lastLevel, lastSubject)}
                  onEdit={handleEdit}
                  editing={editing}
                  onSave={handleSaveResult}
                  isSaved={isCurrentSaved}
                />
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </main>

      <footer className="py-8 text-center text-[#AAB7B8] text-sm border-t border-[#F2F4F4]">
        <div className="mb-2">برمجة وإشراف: <span className="text-[#5D6D7E] font-bold">الأستاذ محمد العشيري</span></div>
        © {new Date().getFullYear()} المعلم الآلي الذكي - جميع الحقوق محفوظة
      </footer>
    </div>
  );
}
