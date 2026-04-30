/// <reference types="vite/client" />
import { useState } from 'react';
import { Search, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [lang, setLang] = useState<'ar' | 'en'>('ar');
  const [claim, setClaim] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const analyzeClaim = async () => {
    if (!claim.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ claim }),
      });
      
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "حدث خطأ في النظام");
      }

      setResult(data);
    } catch (err: any) {
      setError(err.message || "حدث خطأ أثناء التواصل مع الخادم");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen bg-slate-50 p-6 ${lang === 'ar' ? 'rtl' : 'ltr'}`} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <div className="max-w-2xl mx-auto">
        <header className="flex justify-between items-center mb-8">
            <h1 className="text-2xl font-bold text-indigo-600">كاشف الإشاعات الذكي</h1>
            <button onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} className="bg-white px-4 py-2 rounded-lg shadow-sm text-sm">
                {lang === 'ar' ? 'English' : 'العربية'}
            </button>
        </header>

        <main className="bg-white p-8 rounded-2xl shadow-xl">
          <textarea 
            value={claim} 
            onChange={(e) => setClaim(e.target.value)}
            placeholder={lang === 'ar' ? "اكتب الخبر هنا..." : "Type the news here..."}
            className="w-full h-32 p-4 border rounded-xl mb-4 outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button onClick={analyzeClaim} disabled={loading} className="w-full bg-indigo-600 py-4 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all flex justify-center gap-2">
            {loading ? <Loader2 className="animate-spin" /> : <Search />}
            {loading ? (lang === 'ar' ? 'جاري التحليل...' : 'Analyzing...') : (lang === 'ar' ? 'تحليل المعلومة' : 'Analyze News')}
          </button>
          
          {error && (
            <div className="mt-4 p-4 bg-red-50 text-red-600 rounded-xl text-sm">
              {error}
            </div>
          )}
        </main>

        <AnimatePresence>
          {result && (
            <motion.div 
              initial={{opacity: 0, y: 20}} 
              animate={{opacity: 1, y: 0}} 
              className="mt-8 bg-white p-8 rounded-2xl shadow-xl border-t-4 border-indigo-500"
            >
               <h3 className="text-xl font-bold mb-4">
                 {lang === 'ar' ? 'النتيجة:' : 'Result:'} {result.verdict_ar || result.verdict}
               </h3>
               <p className="text-slate-600 leading-relaxed text-lg">
                 {result.explanation_ar || result.explanation}
               </p>
               
               {result.confidence && (
                 <>
                   <div className="mt-4 h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-500 transition-all" style={{width: `${result.confidence}%`}}></div>
                   </div>
                   <p className="text-xs text-slate-400 mt-2">
                     {lang === 'ar' ? `نسبة التأكد: ${result.confidence}%` : `Confidence: ${result.confidence}%`}
                   </p>
                 </>
               )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}


