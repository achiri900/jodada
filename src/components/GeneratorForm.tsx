import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Loader2, Sparkles, ClipboardList, Network, GraduationCap, BookOpen, School, Stars, Eye, X } from 'lucide-react';

const LEVELS = [
  { id: '1', label: 'المستوى الأول', aep: '1er AEP' },
  { id: '2', label: 'المستوى الثاني', aep: '2ème AEP' },
  { id: '3', label: 'المستوى الثالث', aep: '3ème AEP' },
  { id: '4', label: 'المستوى الرابع', aep: '4ème AEP' },
  { id: '5', label: 'المستوى الخامس', aep: '5ème AEP' },
  { id: '6', label: 'المستوى السادس', aep: '6ème AEP' },
];

const SUBJECTS = [
  { id: 'ar', label: 'اللغة العربية', icon: '📝' },
  { id: 'fr', label: 'اللغة الفرنسية', icon: '🗣️' },
  { id: 'math', label: 'الرياضيات', icon: '➕' },
  { id: 'science', label: 'النشاط العلمي', icon: '🔬' },
  { id: 'islamic', label: 'التربية الإسلامية', icon: '🕌' },
];

interface GeneratorFormProps {
  onGenerate: (topic: string, type: 'lesson' | 'mindmap', schoolType: 'standard' | 'pioneering') => void;
  isLoading: boolean;
}

export function GeneratorForm({ onGenerate, isLoading }: GeneratorFormProps) {
  const [topic, setTopic] = useState('');
  const [activeTab, setActiveTab] = useState<'lesson' | 'mindmap'>('lesson');
  const [schoolType, setSchoolType] = useState<'standard' | 'pioneering'>('standard');
  const [showPreview, setShowPreview] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState<string>('المستوى الرابع (4ème AEP)');
  const [selectedSubject, setSelectedSubject] = useState<string>('اللغة العربية');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim()) {
      // Build a beautifully detailed prompt combining level, subject, and lesson title
      const fullPrompt = `المستوى: ${selectedLevel} - مادة: ${selectedSubject} - درس: ${topic.trim()}`;
      onGenerate(fullPrompt, activeTab, schoolType);
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-xl shadow-[#133E7C]/5 border border-[#F2F4F4] p-6 md:p-8 mb-12 relative">
      {/* Quick Preview Modal */}
      <AnimatePresence>
        {showPreview && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
            onClick={() => setShowPreview(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <div className={`p-4 text-white flex justify-between items-center ${schoolType === 'pioneering' ? 'bg-[#D4AF37]' : 'bg-[#133E7C]'}`}>
                <div className="flex items-center gap-2 font-bold">
                  <Eye size={18} />
                  <span>معاينة النموذج المختار</span>
                </div>
                <button onClick={() => setShowPreview(false)} className="hover:bg-white/20 p-1 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>
              <div className="p-6 text-right" dir="rtl">
                <div className="flex items-center gap-3 mb-4">
                   <div className={`p-2 rounded-xl ${schoolType === 'pioneering' ? 'bg-[#FEF9E7] text-[#D4AF37]' : 'bg-[#EBF2FA] text-[#133E7C]'}`}>
                      {activeTab === 'lesson' ? <ClipboardList size={22} /> : <Network size={22} />}
                   </div>
                   <div>
                      <h4 className="font-bold text-[#1A252F]">
                        {activeTab === 'lesson' ? 'جذاذة تربوية' : 'خطاطة ذهنية'} - {schoolType === 'pioneering' ? 'مؤسسات الريادة' : 'مدرسة عادية'}
                      </h4>
                      <p className="text-xs text-[#AAB7B8]">سيتم بناء المحتوى بناءً على هذا الهيكل</p>
                   </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-6">
                   <span className="text-xs px-3 py-1 bg-[#F2F4F4] text-[#5D6D7E] rounded-full font-bold">
                     📚 {selectedSubject}
                   </span>
                   <span className="text-xs px-3 py-1 bg-[#F2F4F4] text-[#5D6D7E] rounded-full font-bold">
                     🎓 {selectedLevel}
                   </span>
                </div>
                
                <div className="border-2 border-dashed border-[#D5DBDB] rounded-xl p-4 bg-[#FBFCFC] space-y-3">
                   {activeTab === 'lesson' ? (
                     <>
                        <div className={`h-4 rounded w-3/4 mb-4 ${schoolType === 'pioneering' ? 'bg-[#FEF9E7]' : 'bg-[#EBF2FA]'}`}></div>
                        <div className="grid grid-cols-3 gap-2">
                           <div className="h-3 bg-gray-100 rounded"></div>
                           <div className="h-3 bg-gray-100 rounded"></div>
                           <div className="h-3 bg-gray-100 rounded"></div>
                        </div>
                        <div className="h-20 bg-white border border-gray-100 rounded p-2">
                           <div className="h-2 bg-gray-50 rounded w-full mb-1"></div>
                           <div className="h-2 bg-gray-50 rounded w-5/6 mb-1"></div>
                           <div className="h-2 bg-gray-50 rounded w-4/6"></div>
                        </div>
                     </>
                   ) : (
                     <div className="flex flex-col items-center gap-4 py-4">
                        <div className={`w-16 h-12 rounded-[1rem] border-2 flex items-center justify-center ${schoolType === 'pioneering' ? 'bg-[#FEF9E7] border-[#D4AF37]' : 'bg-[#EBF2FA] border-[#133E7C]'}`}>
                           <div className={`w-8 h-2 rounded ${schoolType === 'pioneering' ? 'bg-[#D4AF37]' : 'bg-[#133E7C]'}`}></div>
                        </div>
                        <div className="flex gap-8">
                           <div className="w-12 h-10 bg-gray-50 border border-gray-200 rounded-lg"></div>
                           <div className="w-12 h-10 bg-gray-50 border border-gray-200 rounded-lg"></div>
                        </div>
                     </div>
                   )}
                </div>
                
                <div className="mt-6">
                   <div className="text-xs text-[#5D6D7E] flex items-center justify-end gap-1">
                      <span>سيتم استخدام الذكاء الاصطناعي لملء هذه الخانات بالمعلومات التربوية الصحيحة.</span>
                      <Sparkles size={12} className="text-[#F1C40F]" />
                   </div>
                </div>
              </div>
              <div className="p-4 bg-[#F9FBFC] border-t border-[#F2F4F4] flex justify-end gap-2">
                 <button 
                   onClick={() => setShowPreview(false)}
                   className={`px-6 py-2 text-white rounded-xl font-bold shadow-md transition-all ${schoolType === 'pioneering' ? 'bg-[#D4AF37] hover:bg-[#B89742]' : 'bg-[#133E7C] hover:bg-[#0D2C59]'}`}
                 >
                   فهمت، استكمال التوليد
                 </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* School Type Selection at the Top */}
      <div className="flex flex-col sm:flex-row gap-4 mb-10">
        <motion.button
          type="button"
          whileHover={{ y: -4, scale: 1.02, boxShadow: "0 10px 15px -3px rgba(19,62,124,0.08)" }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setSchoolType('standard')}
          className={`flex-1 flex items-center justify-between p-5 rounded-2xl border-2 transition-all relative overflow-hidden group text-right ${
            schoolType === 'standard' 
              ? 'border-[#133E7C] bg-[#F4F8FD] shadow-sm' 
              : 'border-[#F2F4F4] bg-[#FBFCFC] hover:border-[#E2ECF8] hover:bg-white'
          }`}
        >
          <div className="flex items-center gap-4 relative z-10 w-full justify-between">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-xl transition-colors ${
                schoolType === 'standard' ? 'bg-[#133E7C] text-white' : 'bg-white border border-[#F2F4F4] text-[#AAB7B8]'
              }`}>
                <School size={28} />
              </div>
              <div className="text-right">
                <span className={`block font-bold text-lg ${schoolType === 'standard' ? 'text-[#133E7C]' : 'text-[#AAB7B8]'}`}>
                  مدرسة عادية
                </span>
                <div className="flex gap-2 mt-1">
                  <ClipboardList size={14} className={schoolType === 'standard' ? 'text-[#133E7C]' : 'text-[#133E7C]/40'} />
                  <Network size={14} className={schoolType === 'standard' ? 'text-[#133E7C]' : 'text-[#133E7C]/40'} />
                </div>
              </div>
            </div>
            <span className={`text-xs px-2 py-1 rounded-md transition-all ${schoolType === 'standard' ? 'bg-[#133E7C]/10 text-[#133E7C] font-bold' : 'text-[#AAB7B8] opacity-0 group-hover:opacity-100'}`}>نشط</span>
          </div>
          {schoolType === 'standard' && (
            <motion.div layoutId="schoolGlow" className="absolute inset-0 bg-[#133E7C]/5 z-0" />
          )}
        </motion.button>

        <motion.button
          type="button"
          whileHover={{ y: -4, scale: 1.02, boxShadow: "0 10px 15px -3px rgba(212,175,55,0.08)" }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setSchoolType('pioneering')}
          className={`flex-1 flex items-center justify-between p-5 rounded-2xl border-2 transition-all relative overflow-hidden group text-right ${
            schoolType === 'pioneering' 
              ? 'border-[#D4AF37] bg-[#FEF9E7] shadow-sm' 
              : 'border-[#F2F4F4] bg-[#FBFCFC] hover:border-[#FBE6A2] hover:bg-white'
          }`}
        >
          <div className="flex items-center gap-4 relative z-10 w-full justify-between">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-xl transition-colors ${
                schoolType === 'pioneering' ? 'bg-[#D4AF37] text-white' : 'bg-white border border-[#F2F4F4] text-[#AAB7B8]'
              }`}>
                <Stars size={28} />
              </div>
              <div className="text-right">
                <span className={`block font-bold text-lg ${schoolType === 'pioneering' ? 'text-[#D4AF37]' : 'text-[#AAB7B8]'}`}>
                  مدرسة رائدة
                </span>
                <div className="flex gap-2 mt-1">
                  <ClipboardList size={14} className={schoolType === 'pioneering' ? 'text-[#D4AF37]' : 'text-[#D4AF37]/40'} />
                  <Network size={14} className={schoolType === 'pioneering' ? 'text-[#D4AF37]' : 'text-[#D4AF37]/40'} />
                </div>
              </div>
            </div>
            <span className={`text-xs px-2 py-1 rounded-md transition-all ${schoolType === 'pioneering' ? 'bg-[#D4AF37]/10 text-[#D4AF37] font-bold' : 'text-[#AAB7B8] opacity-0 group-hover:opacity-100'}`}>نشط</span>
          </div>
          {schoolType === 'pioneering' && (
            <motion.div layoutId="schoolGlow" className="absolute inset-0 bg-[#D4AF37]/5 z-0" />
          )}
        </motion.button>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8 border-b border-[#F2F4F4] pb-4">
        <div className="flex gap-4">
          <button
            onClick={() => setActiveTab('lesson')}
            className={`pb-4 px-4 text-lg font-semibold transition-all relative flex items-center gap-2 ${
              activeTab === 'lesson' ? 'text-[#133E7C]' : 'text-[#AAB7B8] hover:text-[#5D6D7E]'
            }`}
          >
            <ClipboardList size={22} className={activeTab === 'lesson' ? 'scale-110' : ''} />
            جذاذة تربوية
            {activeTab === 'lesson' && (
              <motion.div 
                layoutId="activeTab"
                className="absolute bottom-[-1px] left-0 right-0 h-1 bg-[#133E7C] rounded-full" 
              />
            )}
          </button>
          <button
            onClick={() => setActiveTab('mindmap')}
            className={`pb-4 px-4 text-lg font-semibold transition-all relative flex items-center gap-2 ${
              activeTab === 'mindmap' ? 'text-[#133E7C]' : 'text-[#AAB7B8] hover:text-[#5D6D7E]'
            }`}
          >
            <Network size={22} className={activeTab === 'mindmap' ? 'scale-110' : ''} />
            خطاطة ذهنية
            {activeTab === 'mindmap' && (
              <motion.div 
                layoutId="activeTab"
                className="absolute bottom-[-1px] left-0 right-0 h-1 bg-[#133E7C] rounded-full" 
              />
            )}
          </button>
        </div>

        <div className="flex items-center gap-2 bg-[#F9FBFC] text-xs font-semibold px-4 py-1.5 rounded-full border border-[#F2F4F4] text-[#7F8C8D]">
          💡 اختر من الخيارات أدناه لتحضير مخصص ذكي للمستوى والمادة
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        {/* Interactive Level and Subject selectors */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 bg-[#FBFCFC] p-6 rounded-3xl border border-[#F2F4F4]">
          {/* Level selection */}
          <div className="space-y-3">
            <h4 className="font-extrabold text-[#1A252F] text-sm flex items-center gap-2">
              <GraduationCap size={24} className={schoolType === 'pioneering' ? 'text-[#D4AF37]' : 'text-[#133E7C]'} />
              <span>المستوى الدراسي:</span>
              <span className={`text-[11px] px-2.5 py-0.5 rounded-md font-bold ${schoolType === 'pioneering' ? 'bg-[#D4AF37]/10 text-[#D4AF37]' : 'bg-[#133E7C]/10 text-[#133E7C]'}`}>
                {selectedLevel.split(' ')[0]} {selectedLevel.split(' ')[1] || ''}
              </span>
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {LEVELS.map((lvl) => {
                const isSelected = selectedLevel === `${lvl.label} (${lvl.aep})`;
                return (
                  <motion.button
                    key={lvl.id}
                    type="button"
                    whileHover={{ y: -1, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setSelectedLevel(`${lvl.label} (${lvl.aep})`)}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all text-center flex flex-col items-center justify-center gap-0.5 ${
                      isSelected
                        ? schoolType === 'pioneering'
                          ? 'bg-[#FEF9E7] border-[#D4AF37] text-[#D4AF37] shadow-sm shadow-[#D4AF37]/5'
                          : 'bg-[#EBF2FA] border-[#133E7C] text-[#133E7C] shadow-sm shadow-[#133E7C]/5'
                        : 'bg-white border-gray-200 text-[#5D6D7E] hover:border-gray-200 hover:bg-[#F9FBFC]'
                    }`}
                  >
                    <span>{lvl.label}</span>
                    <span className="text-[10px] opacity-75 font-mono">{lvl.aep}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Subject selection */}
          <div className="space-y-3">
            <h4 className="font-extrabold text-[#1A252F] text-sm flex items-center gap-2">
              <BookOpen size={24} className={schoolType === 'pioneering' ? 'text-[#D4AF37]' : 'text-[#133E7C]'} />
              <span>المادة الدراسية:</span>
              <span className={`text-[11px] px-2.5 py-0.5 rounded-md font-bold ${schoolType === 'pioneering' ? 'bg-[#D4AF37]/10 text-[#D4AF37]' : 'bg-[#133E7C]/10 text-[#133E7C]'}`}>
                {selectedSubject}
              </span>
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {SUBJECTS.map((sub) => {
                const isSelected = selectedSubject === sub.label;
                return (
                  <motion.button
                    key={sub.id}
                    type="button"
                    whileHover={{ y: -1, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setSelectedSubject(sub.label)}
                    className={`py-3 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                      isSelected
                        ? schoolType === 'pioneering'
                          ? 'bg-[#FEF9E7] border-[#D4AF37] text-[#D4AF37] shadow-sm shadow-[#D4AF37]/10'
                          : 'bg-[#EBF2FA] border-[#133E7C] text-[#133E7C] shadow-sm shadow-[#133E7C]/10'
                        : 'bg-white border-gray-100 text-[#5D6D7E] hover:border-gray-200 hover:bg-[#F9FBFC]'
                    }`}
                  >
                    <span className="text-sm select-none">{sub.icon}</span>
                    <span>{sub.label}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="relative group">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder={
              selectedSubject === 'اللغة الفرنسية' 
                ? "مثال: La phrase minimale et la phrase étendue / Acte de parole..." 
                : `اكتب موضوع درس ${selectedSubject} هنا... (مثال: تقديم الأعداد العشرية)`
            }
            className="w-full bg-[#FBFCFC] border-2 border-[#F2F4F4] rounded-2xl py-5 px-6 pr-14 text-lg focus:border-[#133E7C] focus:bg-white focus:ring-0 outline-none transition-all shadow-sm"
            disabled={isLoading}
          />
          <div className="absolute left-5 top-1/2 -translate-y-1/2 flex items-center gap-2 pointer-events-none">
            <Sparkles className="text-[#D4AF37] opacity-50 group-focus-within:opacity-100 transition-opacity" size={24} />
          </div>
          <div className="absolute right-5 top-1/2 -translate-y-1/2 text-[#AAB7B8]">
            <Search size={24} />
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <motion.button
            type="button"
            whileHover={{ 
              scale: 1.03, 
              y: -2,
              boxShadow: schoolType === 'pioneering'
                ? "0 10px 15px -3px rgba(212,175,55,0.15)"
                : "0 10px 15px -3px rgba(19,62,124,0.15)"
            }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setShowPreview(true)}
            className={`flex-1 md:flex-initial px-6 py-5 rounded-2xl border-2 transition-all flex items-center justify-center gap-2 group font-black ${
              schoolType === 'pioneering'
                ? 'border-[#FEF9E7] hover:border-[#D4AF37] text-[#D4AF37] bg-[#FEF9E7]/30 hover:bg-[#FEF9E7]'
                : 'border-[#EBF2FA] hover:border-[#133E7C] text-[#133E7C] bg-[#EBF2FA]/30 hover:bg-[#EBF2FA]'
            }`}
          >
            <motion.div
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            >
              <Eye size={22} className="group-hover:scale-110 transition-transform" />
            </motion.div>
            <span>معاينة سريعة</span>
          </motion.button>
          
          <motion.button
            type="submit"
            disabled={isLoading || !topic.trim()}
            whileHover={(!isLoading && topic.trim()) ? { 
              scale: 1.02, 
              y: -2,
              boxShadow: schoolType === 'pioneering'
                ? "0 20px 25px -5px rgba(212,175,55,0.3)"
                : "0 20px 25px -5px rgba(19,62,124,0.3)"
            } : {}}
            whileTap={(!isLoading && topic.trim()) ? { scale: 0.98 } : {}}
            className={`flex-1 text-white py-5 rounded-2xl text-xl font-black transition-all flex items-center justify-center gap-3 disabled:opacity-40 disabled:cursor-not-allowed shadow-lg relative overflow-hidden ${
              schoolType === 'pioneering'
                ? 'bg-[#D4AF37] hover:bg-[#B89742] shadow-[#D4AF37]/20'
                : 'bg-[#133E7C] hover:bg-[#0D2C59] shadow-[#133E7C]/20'
            }`}
          >
            {/* Ambient sliding light animation on hover */}
            <div className="absolute inset-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />
            
            {isLoading ? (
              <>
                <Loader2 className="animate-spin" />
                <span>جاري توليد {activeTab === 'lesson' ? 'الجذاذة' : 'الخطاطة'}...</span>
              </>
            ) : (
              <>
                <motion.div
                  whileHover={{ rotate: 360 }}
                  transition={{ duration: 0.5 }}
                >
                  {activeTab === 'lesson' ? <ClipboardList size={24} /> : <Network size={24} />}
                </motion.div>
                <span>توليد {activeTab === 'lesson' ? 'الجذاذة الآن' : 'خطاطة الآن'}</span>
                {topic.trim() && (
                  <motion.div
                    className="absolute left-4 opacity-75"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                  >
                    <Sparkles size={18} className="text-[#F1C40F]" />
                  </motion.div>
                )}
              </>
            )}
          </motion.button>
        </div>
      </form>
    </div>
  );
}
