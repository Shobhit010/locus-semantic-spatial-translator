import React, { useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, ContactShadows } from '@react-three/drei';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Info, Maximize2, Minimize2, RefreshCw, Layers, Wind, Activity } from 'lucide-react';
import { SpatialForm } from './components/SpatialForm';
import { analyzeText, SemanticProfile } from './services/geminiService';
import { INITIAL_PROFILE } from './types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [inputText, setInputText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSplit, setIsSplit] = useState(false);
  const [showStructure, setShowStructure] = useState(false);
  const [profile, setProfile] = useState<SemanticProfile>(INITIAL_PROFILE);
  const [profileB, setProfileB] = useState<SemanticProfile>(INITIAL_PROFILE);
  const [showInfo, setShowInfo] = useState(false);
  const [history, setHistory] = useState<{ text: string; profile: SemanticProfile }[]>([]);

  const handleTranslate = async (e?: React.FormEvent, target: 'A' | 'B' = 'A') => {
    e?.preventDefault();
    if (!inputText.trim() || isAnalyzing) return;

    setIsAnalyzing(true);
    try {
      const result = await analyzeText(inputText);
      if (target === 'A') setProfile(result);
      else setProfileB(result);
      
      setHistory(prev => [{ text: inputText, profile: result }, ...prev].slice(0, 10));
      setInputText('');
    } catch (error) {
      console.error(error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="relative w-full h-screen bg-[#f5f5f4] text-[#1c1917] font-sans overflow-hidden selection:bg-black selection:text-white">
      {/* 3D Canvas Layer */}
      <div className="absolute inset-0 z-0">
        <Canvas shadows dpr={[1, 2]}>
          <PerspectiveCamera makeDefault position={[0, 0, 8]} fov={45} />
          <ambientLight intensity={0.5} />
          <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />
          <pointLight position={[-10, -10, -10]} intensity={0.5} />
          
          {isSplit ? (
            <>
              <group position={[-2.5, 0, 0]}>
                <SpatialForm profile={profile} showStructure={showStructure} />
              </group>
              <group position={[2.5, 0, 0]}>
                <SpatialForm profile={profileB} showStructure={showStructure} />
              </group>
            </>
          ) : (
            <SpatialForm profile={profile} showStructure={showStructure} />
          )}
          
          <Environment preset="city" />
          <ContactShadows position={[0, -3.5, 0]} opacity={0.4} scale={20} blur={2} far={4.5} />
          <OrbitControls 
            enablePan={false} 
            enableZoom={true} 
            minDistance={4} 
            maxDistance={15}
            autoRotate={!isAnalyzing}
            autoRotateSpeed={0.5}
          />
        </Canvas>
      </div>

      {/* UI Overlay */}
      <div className="relative z-10 w-full h-full flex flex-col pointer-events-none">
        {/* Header */}
        <header className="p-8 flex justify-between items-start pointer-events-auto">
          <div className="space-y-1">
            <h1 className="text-sm font-medium tracking-widest uppercase opacity-40">Locus</h1>
            <p className="text-xl font-light italic serif">Semantic Spatial Translator</p>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setShowStructure(!showStructure)}
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-full border border-black/10 text-[10px] uppercase tracking-widest transition-all",
                showStructure ? "bg-black text-white" : "opacity-40 hover:opacity-100"
              )}
            >
              <Activity size={12} /> {showStructure ? "Abstract" : "Structure"}
            </button>
            <button 
              onClick={() => setIsSplit(!isSplit)}
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-full border border-black/10 text-[10px] uppercase tracking-widest transition-all",
                isSplit ? "bg-black text-white" : "opacity-40 hover:opacity-100"
              )}
            >
              <Maximize2 size={12} /> {isSplit ? "Single" : "Compare"}
            </button>
            <button 
              onClick={() => setShowInfo(!showInfo)}
              className="p-2 rounded-full hover:bg-black/5 transition-colors"
            >
              <Info size={20} className="opacity-40" />
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col justify-end p-8 md:p-12">
          <div className="max-w-2xl w-full space-y-8 pointer-events-auto">
            
            {/* Semantic Feedback (Subtle) */}
            <AnimatePresence mode="wait">
              <motion.div 
                key={JSON.stringify(profile)}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex flex-wrap gap-4"
              >
                {profile.keywords.map((word, i) => (
                  <span key={i} className="text-[10px] uppercase tracking-[0.2em] font-semibold opacity-30">
                    {word}
                  </span>
                ))}
              </motion.div>
            </AnimatePresence>

            {/* Input Section */}
            <form onSubmit={(e) => handleTranslate(e, isSplit ? 'B' : 'A')} className="relative group">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={isSplit ? "Translate into second form..." : "Enter language to translate into space..."}
                className="w-full bg-transparent border-b border-black/10 py-4 pr-12 text-2xl md:text-3xl font-light focus:outline-none focus:border-black transition-all placeholder:opacity-20"
                disabled={isAnalyzing}
              />
              <button 
                type="submit"
                disabled={!inputText.trim() || isAnalyzing}
                className={cn(
                  "absolute right-0 top-1/2 -translate-y-1/2 p-2 transition-all",
                  isAnalyzing ? "animate-spin opacity-40" : "opacity-20 hover:opacity-100"
                )}
              >
                {isAnalyzing ? <RefreshCw size={24} /> : <Send size={24} />}
              </button>
            </form>

            {/* Interpretation Layer (Optional) */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pt-4 opacity-40">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[10px] uppercase tracking-wider font-bold">
                  <Layers size={12} /> Complexity
                </div>
                <div className="h-[1px] w-full bg-black/10 relative overflow-hidden">
                  <motion.div 
                    className="absolute inset-y-0 left-0 bg-black" 
                    animate={{ width: `${profile.complexity * 100}%` }}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[10px] uppercase tracking-wider font-bold">
                  <Activity size={12} /> Sentiment
                </div>
                <div className="h-[1px] w-full bg-black/10 relative overflow-hidden">
                  <motion.div 
                    className="absolute inset-y-0 left-1/2 bg-black" 
                    animate={{ 
                      left: profile.sentiment > 0 ? '50%' : `${50 + profile.sentiment * 50}%`,
                      width: `${Math.abs(profile.sentiment) * 50}%` 
                    }}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[10px] uppercase tracking-wider font-bold">
                  <Wind size={12} /> Flow
                </div>
                <div className="h-[1px] w-full bg-black/10 relative overflow-hidden">
                  <motion.div 
                    className="absolute inset-y-0 left-0 bg-black" 
                    animate={{ width: `${profile.flow * 100}%` }}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[10px] uppercase tracking-wider font-bold">
                  <RefreshCw size={12} /> Certainty
                </div>
                <div className="h-[1px] w-full bg-black/10 relative overflow-hidden">
                  <motion.div 
                    className="absolute inset-y-0 left-0 bg-black" 
                    animate={{ width: `${profile.certainty * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* Footer / History */}
        <footer className="p-8 flex justify-between items-end pointer-events-auto">
          <div className="flex items-center gap-6">
            <button 
              onClick={() => {
                setProfile(INITIAL_PROFILE);
                setProfileB(INITIAL_PROFILE);
                setHistory([]);
              }}
              className="p-2 opacity-20 hover:opacity-100 transition-opacity"
              title="Reset System"
            >
              <RefreshCw size={16} />
            </button>
            <div className="flex gap-4 overflow-x-auto no-scrollbar max-w-md">
              {history.map((item, i) => (
                <button 
                  key={i}
                  onClick={() => setProfile(item.profile)}
                  className="whitespace-nowrap text-[10px] uppercase tracking-widest opacity-20 hover:opacity-100 transition-opacity border border-black/10 px-3 py-1 rounded-full"
                >
                  {item.text.slice(0, 20)}{item.text.length > 20 ? '...' : ''}
                </button>
              ))}
            </div>
          </div>
          <div className="text-[10px] uppercase tracking-[0.3em] font-bold opacity-20">
            Universal Semantic Mapping v1.0
          </div>
        </footer>
      </div>

      {/* Info Overlay */}
      <AnimatePresence>
        {showInfo && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-white/95 backdrop-blur-sm p-8 md:p-24 flex flex-col justify-center items-center text-center overflow-y-auto"
          >
            <button 
              onClick={() => setShowInfo(false)}
              className="absolute top-8 right-8 p-4 opacity-40 hover:opacity-100 transition-opacity"
            >
              <Minimize2 size={32} />
            </button>
            
            <div className="max-w-3xl space-y-12">
              <div className="space-y-4">
                <h2 className="text-4xl font-light italic serif">Language is Spatial</h2>
                <p className="text-xl font-light leading-relaxed opacity-60">
                  Locus is a semantic-to-spatial translation system. It treats words not as strings of characters, but as vectors of meaning, density, and tension.
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-12 text-left">
                <div className="space-y-2">
                  <h3 className="text-[10px] uppercase tracking-widest font-bold">The Philosophy</h3>
                  <p className="text-sm opacity-60 leading-relaxed">
                    Words often fail to capture nuance across cultures. Spatial form is a universal cognitive language that bypasses literal barriers to reveal core intent.
                  </p>
                </div>
                <div className="space-y-2">
                  <h3 className="text-[10px] uppercase tracking-widest font-bold">The Mapping</h3>
                  <p className="text-sm opacity-60 leading-relaxed">
                    Complexity dictates branching. Sentiment shapes curvature. Certainty anchors symmetry. Every form is a deterministic reflection of linguistic structure.
                  </p>
                </div>
                <div className="space-y-2">
                  <h3 className="text-[10px] uppercase tracking-widest font-bold">The Goal</h3>
                  <p className="text-sm opacity-60 leading-relaxed">
                    To enable cross-language intuition. By seeing the shape of a thought, we can understand its weight and direction before we even read its words.
                  </p>
                </div>
              </div>

              <button 
                onClick={() => setShowInfo(false)}
                className="px-8 py-4 border border-black/10 rounded-full text-sm uppercase tracking-widest hover:bg-black hover:text-white transition-all"
              >
                Return to Canvas
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
