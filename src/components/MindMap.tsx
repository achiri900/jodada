import { motion, AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { ChevronDown, ChevronUp, Maximize2, Minimize2 } from 'lucide-react';

interface MindMapNode {
  title: string;
  children?: MindMapNode[];
}

interface MindMapProps {
  data: MindMapNode;
  schoolType?: 'standard' | 'pioneering';
}

export function MindMap({ data, schoolType }: MindMapProps) {
  const [collapsedIndices, setCollapsedIndices] = useState<Set<number>>(new Set());

  const expandAll = () => {
    setCollapsedIndices(new Set());
  };

  const collapseAll = () => {
    if (data.children) {
      const allIndices = data.children.map((_, idx) => idx);
      setCollapsedIndices(new Set(allIndices));
    }
  };

  const toggleCollapse = (idx: number) => {
    const newCollapsed = new Set(collapsedIndices);
    if (newCollapsed.has(idx)) {
      newCollapsed.delete(idx);
    } else {
      newCollapsed.add(idx);
    }
    setCollapsedIndices(newCollapsed);
  };

  if (schoolType === 'pioneering') {
    const isFrench = data.children?.some(c => 
      ['Introduction', 'Acte de parole', 'Lecture', 'Ecriture'].some(k => c.title.includes(k))
    );

    if (isFrench) {
      return (
        <div className="w-full relative group/mindmap bg-[#F9FBFC] rounded-2xl p-8 border border-[#D5DBDB]">
          {/* French Controls */}
          <div className="absolute top-4 right-4 flex gap-2 z-30">
            <button onClick={expandAll} className="flex items-center gap-2 px-3 py-1.5 bg-white text-[#D4AF37] rounded-lg border border-[#D5DBDB] hover:bg-[#D4AF37] hover:text-white transition-all text-sm font-medium">
              <Maximize2 size={16} /> <span>Expand All</span>
            </button>
            <button onClick={collapseAll} className="flex items-center gap-2 px-3 py-1.5 bg-white text-[#5D6D7E] rounded-lg border border-[#D5DBDB] hover:bg-[#5D6D7E] hover:text-white transition-all text-sm font-medium">
              <Minimize2 size={16} /> <span>Collapse All</span>
            </button>
          </div>

          <div id="mindmap-capture" className="w-full flex flex-col items-center bg-white p-10 rounded-xl shadow-sm border border-[#D5DBDB] min-h-[1000px]">
             {/* French Header */}
             <div className="flex justify-between w-full mb-8 text-[10px] font-bold text-[#5D6D7E]">
                <div className="space-y-1">
                   <div>Enseignement Explicite</div>
                   <div>2<sup>ème</sup> AEP</div>
                </div>
                <div className="text-center">
                   <div className="border border-[#D5DBDB] px-6 py-2 rounded-lg text-sm bg-[#F9FBFC]">Carte mentale francais</div>
                </div>
                <div className="text-right">
                   <div>Ecole pionnière</div>
                   <div>2025 - 2026</div>
                </div>
             </div>

             <div className="grid grid-cols-5 gap-2 w-full mb-10">
                <div className="border border-[#D5DBDB] p-2 rounded text-[10px]">La période: ....</div>
                <div className="border border-[#D5DBDB] p-2 rounded text-[10px]">La semaine: ....</div>
                <div className="border border-[#D5DBDB] p-2 rounded text-[10px]">La leçon: ....</div>
                <div className="border border-[#D5DBDB] p-2 rounded text-[10px]">Le groupe: ....</div>
                <div className="border border-[#D5DBDB] p-2 rounded text-[10px]">Durée: 55 min</div>
             </div>

             {/* Objectifs Box */}
             <div className="w-full border-2 border-[#D5DBDB] rounded-xl p-4 mb-12 relative flex flex-col items-center">
                <div className="absolute -top-4 bg-white px-4 font-black text-sm uppercase">Objectifs</div>
                <div className="w-full text-xs text-[#5D6D7E] space-y-2 mt-2">
                   <div className="border-b border-dotted border-[#D5DBDB] pb-1">1. Orale / acte de parole : ........................................................................................</div>
                   <div className="border-b border-dotted border-[#D5DBDB] pb-1">2. Lecture : ........................................................................................</div>
                   <div>3. Ecriture : ........................................................................................</div>
                </div>
             </div>

             {/* Steps Flow (Categories left, Content right) */}
             <div className="w-full flex flex-col gap-12">
                {data.children?.map((step, idx) => {
                  const isCollapsed = collapsedIndices.has(idx);
                  return (
                    <div key={idx} className="flex items-center gap-8 relative">
                       {/* Left: Jagged Category Box */}
                       <div 
                         className="w-1/3 relative cursor-pointer group/cat"
                         onClick={() => toggleCollapse(idx)}
                       >
                          <div className="bg-white border-2 border-[#D5DBDB] p-4 rounded-lg relative z-10 text-center font-black text-[#1A252F] hover:border-[#D4AF37] transition-colors">
                             {step.title}
                          </div>
                          {/* Jagged appearance using absolute elements */}
                          <div className="absolute -top-1 -left-1 w-4 h-4 bg-white border-l-2 border-t-2 border-[#D5DBDB] -rotate-12 z-0"></div>
                          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-white border-r-2 border-b-2 border-[#D5DBDB] -rotate-12 z-0"></div>
                          
                          {/* Arrow to right */}
                          <div className="absolute top-1/2 -right-6 -translate-y-1/2 z-0">
                             <svg width="24" height="16" viewBox="0 0 24 16">
                                <path d="M0 8 H20 M14 2 L20 8 L14 14" fill="none" stroke="#D5DBDB" strokeWidth="2" />
                             </svg>
                          </div>
                          
                          {/* Connection Downward */}
                          {idx < (data.children?.length || 0) - 1 && (
                            <div className="absolute top-[100%] left-4 w-4 h-12">
                               <svg width="100%" height="100%">
                                  <path d="M0 0 Q 0 24 -12 48" fill="none" stroke="#D5DBDB" strokeWidth="2" markerEnd="url(#arrow-down)" />
                               </svg>
                            </div>
                          )}
                       </div>

                       {/* Right: Flag-like Content Box */}
                       <motion.div 
                         className="w-2/3"
                         initial={{ opacity: 0, x: 20 }}
                         animate={{ opacity: 1, x: 0 }}
                       >
                          <div className="bg-white border-2 border-[#D5DBDB] p-6 rounded-r-3xl rounded-l-md shadow-sm relative overflow-hidden min-h-[80px] flex flex-col justify-center">
                             <div className="absolute top-0 left-0 w-2 h-full bg-[#D4AF37] opacity-20"></div>
                             
                             <AnimatePresence>
                               {!isCollapsed && (
                                 <motion.ul 
                                   initial={{ opacity: 0 }}
                                   animate={{ opacity: 1 }}
                                   className="space-y-2"
                                 >
                                    {step.children?.map((sub, sIdx) => (
                                      <li key={sIdx} className="text-sm text-[#5D6D7E] border-b border-dotted border-[#F2F4F4] pb-1 italic">
                                         - {sub.title}
                                      </li>
                                    ))}
                                 </motion.ul>
                               )}
                             </AnimatePresence>
                             
                             {isCollapsed && (
                               <div className="text-xs text-[#AAB7B8] italic">Click category to reveal content...</div>
                             )}
                          </div>
                       </motion.div>
                    </div>
                  );
                })}
             </div>

             {/* Footer Banner */}
             <div className="mt-20 w-full">
                <div className="border-4 border-double border-[#D5DBDB] p-4 text-center rounded-xl">
                   <span className="font-black text-xl text-[#1A252F]">الخريطة الذهنية : مادة اللغة الفرنسية</span>
                </div>
                <div className="grid grid-cols-4 gap-2 mt-4">
                   <div className="border border-[#D5DBDB] p-2 rounded text-[10px] text-center">La période: ....</div>
                   <div className="border border-[#D5DBDB] p-2 rounded text-[10px] text-center">La semaine: ....</div>
                   <div className="border border-[#D5DBDB] p-2 rounded text-[10px] text-center">La leçon: ....</div>
                   <div className="border border-[#D5DBDB] p-2 rounded text-[10px] text-center">Le groupe: ....</div>
                </div>
             </div>
          </div>
        </div>
      );
    }

    return (
      <div className="w-full relative group/mindmap">
        {/* Controls */}
        <div className="absolute top-4 right-4 flex gap-2 z-30">
          <button
            onClick={expandAll}
            className="flex items-center gap-2 px-3 py-1.5 bg-[#FEF9E7] text-[#D4AF37] rounded-lg border border-[#FBE6A2] hover:bg-[#D4AF37] hover:text-white transition-all text-sm font-medium shadow-sm"
          >
            <Maximize2 size={16} />
            <span>توسيع الكل</span>
          </button>
          <button
            onClick={collapseAll}
            className="flex items-center gap-2 px-3 py-1.5 bg-[#FBFCFC] text-[#5D6D7E] rounded-lg border border-[#F2F4F4] hover:bg-[#5D6D7E] hover:text-white transition-all text-sm font-medium shadow-sm"
          >
            <Minimize2 size={16} />
            <span>طي الكل</span>
          </button>
        </div>

        <div id="mindmap-capture" className="w-full flex flex-col items-center py-12 bg-[#F9FBFC] rounded-xl overflow-x-auto relative min-h-[1000px]">
          {/* Header Area with Ovals */}
          <div className="flex justify-between w-full max-w-4xl px-8 mb-4">
             {/* Right Oval (Arabic style: Phase/Field/Week) */}
             <div className="bg-white border-2 border-[#D5DBDB] rounded-[2rem] px-8 py-4 text-xs font-bold text-[#5D6D7E] min-w-[200px]">
                <div className="mb-1 border-b border-[#F2F4F4] pb-1">المرحلة: ......................</div>
                <div className="mb-1 border-b border-[#F2F4F4] pb-1">المجال: ......................</div>
                <div>الأسبوع: ......................</div>
             </div>
             
             {/* Left Oval (Arabic style: Level/Session) */}
             <div className="bg-white border-2 border-[#D5DBDB] rounded-[2rem] px-8 py-4 text-xs font-bold text-[#5D6D7E] min-w-[200px]">
                <div className="mb-1 border-b border-[#F2F4F4] pb-1">المستوى: ......................</div>
                <div>الحصة: ......................</div>
             </div>
          </div>

          {/* Objectives Box */}
          <div className="w-[90%] max-w-4xl bg-white border-2 border-[#D5DBDB] rounded-xl p-6 mb-12 text-sm text-[#5D6D7E]">
             <div className="mb-4 border-b-2 border-dashed border-[#F2F4F4] pb-2">
                <span className="font-bold ml-2">الأهداف:</span> ....................................................................................................................
             </div>
             <div>
                <span className="font-bold ml-2">الوسائل:</span> ....................................................................................................................
             </div>
          </div>

          {/* Central Topic in a Cloud */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="relative mb-24"
          >
            <div className="bg-white border-2 border-[#D5DBDB] p-8 rounded-[3rem] shadow-xl relative z-10 min-w-[300px] text-center border-dashed">
              <h4 className="text-xs text-[#AAB7B8] mb-1">خطة ذهنية رقم:</h4>
              <div className="text-2xl font-black text-[#1A252F]">{data.title}</div>
            </div>
            {/* Cloud "puffs" */}
            <div className="absolute -top-6 -right-6 w-16 h-16 bg-white border-2 border-[#D5DBDB] rounded-full z-0 border-dashed"></div>
            <div className="absolute -bottom-4 -left-6 w-20 h-20 bg-white border-2 border-[#D5DBDB] rounded-full z-0 shadow-lg border-dashed"></div>
            <div className="absolute top-1/2 -left-10 w-12 h-12 bg-white border-2 border-[#D5DBDB] rounded-full z-0 border-dashed"></div>
          </motion.div>

          {/* Winding Flow of Cloud Steps */}
          <div className="flex flex-col items-center gap-20 w-full max-w-2xl relative">
            {data.children?.map((step, idx) => {
               const isCollapsed = collapsedIndices.has(idx);
               // Positions for winding effect: Left, Right, Center, etc.
               const positions = [
                 'translate-x-32', // Top Rightish
                 '-translate-x-32', // Mid Leftish
                 'translate-x-40', // Mid Rightish
                 '-translate-x-40', // Bottom Leftish
                 'translate-x-0',   // Center
               ];
               const posClass = positions[idx % positions.length];

               return (
                 <motion.div 
                   key={idx}
                   initial={{ opacity: 0, scale: 0.8 }}
                   animate={{ opacity: 1, scale: 1 }}
                   transition={{ delay: idx * 0.1 }}
                   className={`flex flex-col w-full relative group ${posClass} items-center`}
                 >
                   {/* Connection Path (Curved) */}
                   {idx < (data.children?.length || 0) - 1 && (
                     <div className={`absolute top-full h-24 w-48 z-0 pointer-events-none`}>
                        <svg className="w-full h-full overflow-visible">
                           <path 
                             d={idx % 2 === 0 
                               ? "M 0 0 Q -50 40 0 80" 
                               : "M 0 0 Q 50 40 0 80"
                             } 
                             fill="none" 
                             stroke="#D5DBDB" 
                             strokeWidth="4" 
                             strokeDasharray="8 6"
                             markerEnd="url(#arrowhead-pioneer)" 
                           />
                           <defs>
                             <marker id="arrowhead-pioneer" markerWidth="10" markerHeight="7" refX="0" refY="3.5" orient="auto">
                               <polygon points="0 0, 10 3.5, 0 7" fill="#D5DBDB" />
                             </marker>
                           </defs>
                        </svg>
                     </div>
                   )}

                   {/* Cloud Step Container */}
                   <div className="relative z-10 w-[280px]">
                      <div 
                        className={`bg-white border-2 border-[#D5DBDB] p-6 rounded-[2.5rem] shadow-lg relative border-dashed hover:border-[#D4AF37] transition-colors cursor-pointer group-hover:shadow-xl`}
                        onClick={() => toggleCollapse(idx)}
                      >
                         <div className="font-black text-[#1A252F] text-center mb-1 text-lg">
                            <span className="text-[#D4AF37] ml-1">{idx + 1}-</span>
                            {step.title}
                         </div>
                         
                         <AnimatePresence>
                           {!isCollapsed && (
                             <motion.div 
                               initial={{ opacity: 0, height: 0 }}
                               animate={{ opacity: 1, height: 'auto' }}
                               exit={{ opacity: 0, height: 0 }}
                               className="overflow-hidden"
                             >
                                <div className="h-[2px] bg-[#F2F4F4] my-3" />
                                <ul className="space-y-2">
                                   {step.children?.map((sub, sIdx) => (
                                     <li key={sIdx} className="text-right text-xs text-[#5D6D7E] border-b border-dotted border-[#F2F4F4] pb-1">
                                        {sub.title}
                                     </li>
                                   ))}
                                </ul>
                             </motion.div>
                           )}
                         </AnimatePresence>

                         {/* Cloud Bubbles */}
                         <div className="absolute -top-3 -right-3 w-8 h-8 bg-white border-2 border-[#D5DBDB] rounded-full border-dashed"></div>
                         <div className="absolute -bottom-2 -left-2 w-10 h-10 bg-white border-2 border-[#D5DBDB] rounded-full border-dashed shadow-sm"></div>
                      </div>
                   </div>
                 </motion.div>
               );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full relative group/mindmap">
      {/* Controls */}
      <div className="absolute top-4 right-4 flex gap-2 z-30">
        <button
          onClick={expandAll}
          className="flex items-center gap-2 px-3 py-1.5 bg-[#F4F8FD] text-[#133E7C] rounded-lg border border-[#E2ECF8] hover:bg-[#133E7C] hover:text-white transition-all text-sm font-medium shadow-sm"
          title="توسيع الكل"
        >
          <Maximize2 size={16} />
          <span>توسيع الكل</span>
        </button>
        <button
          onClick={collapseAll}
          className="flex items-center gap-2 px-3 py-1.5 bg-[#FBFCFC] text-[#5D6D7E] rounded-lg border border-[#F2F4F4] hover:bg-[#5D6D7E] hover:text-white transition-all text-sm font-medium shadow-sm"
          title="طي الكل"
        >
          <Minimize2 size={16} />
          <span>طي الكل</span>
        </button>
      </div>

      <div id="mindmap-capture" className="w-full flex flex-col items-center py-12 bg-white rounded-xl overflow-x-auto min-w-[800px] relative">
        {/* Central Topic */}
      <motion.div
        initial={{ scale: 0, boxShadow: "none" }}
        animate={{ scale: 1, boxShadow: "0 20px 25px -5px rgb(0 0 0 / 0.1)" }}
        className="bg-[#133E7C] text-white p-8 rounded-[2rem] font-bold text-3xl min-w-[300px] text-center relative z-20 border-4 border-white shadow-2xl mb-24"
      >
        {data.title}
        
        {/* SVG Connectors Container */}
        <svg className="absolute top-full left-1/2 -translate-x-1/2 w-[1000px] h-24 overflow-visible pointer-events-none z-0">
          {data.children?.map((_, idx) => {
            const count = data.children?.length || 1;
            const xDelta = (idx - (count - 1) / 2) * (1000 / count);
            return (
              <line 
                key={idx}
                x1="500" y1="0" 
                x2={500 + xDelta} y2="96" 
                stroke="#D5DBDB" 
                strokeWidth="2"
                strokeDasharray="4 4"
              />
            );
          })}
        </svg>
      </motion.div>

      {/* Primary Branches Container */}
      <div className="flex justify-center gap-8 w-full">
        {data.children?.map((child, idx) => {
          const isCollapsed = collapsedIndices.has(idx);
          const hasChildren = child.children && child.children.length > 0;

          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
              className="flex flex-col items-center gap-6 w-[220px]"
            >
              {/* Branch Hub */}
              <motion.div 
                whileHover={{ scale: 1.02, y: -2 }}
                className="bg-white border-4 border-[#133E7C] text-[#133E7C] p-5 rounded-2xl font-bold shadow-lg text-center w-full relative z-10 flex flex-col items-center justify-center min-h-[100px]"
              >
                <div className="text-lg leading-tight mb-2">{child.title}</div>
                
                {hasChildren && (
                  <button 
                    onClick={() => toggleCollapse(idx)}
                    className="p-1 hover:bg-[#EBF2FA] rounded-full transition-colors mt-auto text-[#133E7C] cursor-pointer"
                  >
                    {isCollapsed ? <ChevronDown size={20} /> : <ChevronUp size={20} />}
                  </button>
                )}

                {/* Sub-children */}
                <AnimatePresence>
                  {!isCollapsed && hasChildren && (
                    <motion.div 
                      key="sub-children"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden w-full"
                    >
                      <div className="mt-4 pt-4 border-t border-dashed border-[#D5DBDB] flex flex-col gap-2">
                        {child.children?.map((sub, sIdx) => (
                          <motion.div 
                            key={sIdx} 
                            whileHover={{ x: -4, color: "#133E7C" }}
                            className="text-xs text-[#7F8C8D] text-right pr-3 relative before:content-[''] before:absolute before:right-0 before:top-1/2 before:-translate-y-1/2 before:w-1.5 before:h-1.5 before:bg-[#133E7C] before:rounded-full"
                          >
                            {sub.title}
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </motion.div>
          );
        })}
      </div>
    </div>
  </div>
  );
}
