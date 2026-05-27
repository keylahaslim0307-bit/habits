/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";

interface EnemyViewerProps {
  xp: number;
  habitsCompletedTodayCount: number;
  totalHabitsCount: number;
  hasMissedHabitsYesterday: boolean;
}

export function EnemyViewer({
  xp,
  habitsCompletedTodayCount,
  totalHabitsCount = 3,
  hasMissedHabitsYesterday,
}: EnemyViewerProps) {
  // Determine boss details
  let enemyName = "The Crooked Serpent";
  let enemyLvl = 1;
  let maxHp = 100;
  let description = "A sneaky, red-eyed snake wrapped around a broken sundial. Slithers and hisses.";
  let attackName = "Curse of Lethargy";
  let attackDesc = "UI turns sepia/brown for 4 hours. Daily XP offerings to the gods are reduced by 20%.";

  if (xp > 1500) {
    enemyName = "Apep, The Chaos Serpent";
    enemyLvl = 3;
    description = "A massive, shadowy multi-headed serpent devouring the solar barque of Ra. Eyes like burning coals.";
    attackName = "The Eclipse";
    attackDesc = "Entire screen dims. Core habit counters are hidden. Shop is sealed away by darkness.";
  } else if (xp > 500) {
    enemyName = "The Tomb Guardian (False Mummy)";
    enemyLvl = 2;
    description = "A towering, bandage-wrapped figure with fractured tomb stone fragments for shoulders and glowing green eyes.";
    attackName = "Curse of Confusion";
    attackDesc = "Core habits scramble. Shop coin treasures are locked away.";
  }

  // HP reduces as user completes today's tasks
  const hpPercent = Math.max(
    0,
    Math.round(((totalHabitsCount - habitsCompletedTodayCount) / totalHabitsCount) * 100)
  );

  const isDefeated = hpPercent === 0;

  return (
    <div className="rounded-2xl p-4.5 bg-[#1A1A2E]/95 flex flex-col gap-3.5 relative overflow-hidden" style={{
      border: '1px solid #D4A373',
      boxShadow: '0 0 0 1px #F8ED62, 0 0 0 3px #1E3A8A, 0 10px 30px rgba(0,0,0,0.8)'
    }}>
      
      {/* Background Egyptian template stone wall texture */}
      <div className="absolute inset-0 opacity-5 pointer-events-none select-none font-serif text-[11px] leading-relaxed p-4 overflow-hidden break-all text-accent">
        𓋹 𓂀 𓆣 𓇳 𓃠 𓆗 𓅓 𓎡 𓏏 𓆞 𓄿 𓀀 𓋹 𓂀 𓆣 𓇳 𓃠 𓆗 𓅓 𓎡 𓏏 𓆞 𓄿 𓀀
        𓋹 𓂀 𓆣 𓇳 𓃠 𓆗 𓅓 𓎡 𓏏 𓆞 𓄿 𓀀 𓋹 𓂀 𓆣 𓇳 𓃠 𓆗 𓅓 𓎡 𓏏 𓆞 𓄿 𓀀
      </div>

      <div className="flex justify-between items-center relative z-10 border-b border-[#D4A373]/30 pb-2">
        <div className="flex items-center gap-2">
          <span className="text-xl text-accent animate-spin-slow">𓇳</span>
          <div>
            <h3 className="font-cinzel text-[15px] font-black tracking-widest text-[#F8ED62] uppercase" style={{
              textShadow: '0 2px 4px rgba(248, 237, 98, 0.4)'
            }}>
              {enemyName}
            </h3>
            <p className="text-[10px] text-amber-100/75 font-sans leading-tight mt-0.5">{description}</p>
          </div>
        </div>
        <div className="cartouche flex items-center justify-center py-0.5 px-2 border border-[#F8ED62] shrink-0">
          <span className="font-cinzel font-bold text-[10px] text-[#F8ED62] tracking-wider">
            TIER {enemyLvl}
          </span>
        </div>
      </div>

      {/* Sarcophagus Lid HP Bar */}
      <div className="mt-1 relative z-10 bg-black/40 p-2.5 rounded-xl border border-[#D4A373]/35">
        <div className="flex justify-between text-[11px] mb-1.5 font-mono">
          <span className="text-red-400 font-bold tracking-wider flex items-center gap-1">
            𓆗 {isDefeated ? "DEFEATED" : `HP: ${hpPercent}%`}
          </span>
          <span className="text-[#D4A373]">
            {habitsCompletedTodayCount}/{totalHabitsCount} Pillars Guarded
          </span>
        </div>
        
        {/* Sarcophagus lid shaped bar */}
        <div 
          className="w-full h-5 bg-[#0D0E1A] overflow-hidden relative border-2 border-double border-[#D4A373]"
          style={{
            borderRadius: "12px 12px 6px 6px",
            boxShadow: "0 0 10px rgba(0,0,0,0.6)"
          }}
        >
          <div
            className={`h-full transition-all duration-700 ease-out relative ${
              hpPercent > 50
                ? "bg-gradient-to-r from-red-700 via-red-500 to-[#F8ED62]"
                : hpPercent > 20
                ? "bg-gradient-to-r from-orange-600 via-amber-500 to-[#F8ED62]"
                : "bg-gradient-to-r from-amber-600 to-[#F8ED62]"
            }`}
            style={{ 
              width: `${hpPercent}%`,
              backgroundImage: 'repeating-linear-gradient(45deg, rgba(26,26,46,0.15) 0px, rgba(26,26,46,0.15) 4px, transparent 4px, transparent 8px)'
            }}
          />
          
          {/* Sarcophagus lid crack overlay lines that intensify as HP drops */}
          {hpPercent < 100 && (
            <div className="absolute inset-0 pointer-events-none">
              <svg className="w-full h-full opacity-80" viewBox="0 0 100 10" preserveAspectRatio="none">
                {hpPercent <= 70 && (
                  <path d="M 25,0 L 28,10 M 28,10 L 32,4" stroke="#7f1d1d" strokeWidth="1.2" fill="none" />
                )}
                {hpPercent <= 40 && (
                  <path d="M 60,10 L 63,2 L 67,8" stroke="#7f1d1d" strokeWidth="1.2" fill="none" />
                )}
                {hpPercent <= 15 && (
                  <path d="M 10,2 L 15,8 L 18,2" stroke="#7f1d1d" strokeWidth="1.5" fill="none" />
                )}
              </svg>
            </div>
          )}

          {/* Sarcophagus lid decorative engraving text */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none text-[8.5px] font-serif text-[#FDE68A]/25 tracking-widest">
            𓆗 𓇳 𓋹 𓂀 𓆣
          </div>
        </div>
      </div>

      {/* Action / Graphics Area */}
      <div className="w-full aspect-video bg-[#03040B]/90 border border-[#D4A373]/25 rounded-xl relative flex items-center justify-center overflow-hidden" style={{
        backgroundImage: 'radial-gradient(circle at center, #1E3A8A 0%, #03040B 90%)'
      }}>
        
        {/* Underlay Sand particle grains simulation */}
        <div className="absolute inset-0 opacity-15 pointer-events-none select-none" style={{
          backgroundImage: "radial-gradient(#F8ED62 1px, transparent 0)",
          backgroundSize: "16px 16px"
        }} />

        {isDefeated ? (
          /* Gold Sand dust & beams for divine victory */
          <div className="flex flex-col items-center gap-1.5 p-4 text-center animate-gold-glow relative z-10 bg-black/30 w-full h-full justify-center">
            {/* Visual Ankh Rain & Beams */}
            <div className="absolute inset-0 flex flex-col justify-between p-2 select-none text-accent/20 text-xs font-serif leading-none overflow-hidden">
              <div className="flex justify-around"><span>☥</span><span>☥</span><span>☥</span><span>☥</span><span>☥</span></div>
              <div className="flex justify-around ml-4"><span>☥</span><span>☥</span><span>☥</span><span>☥</span></div>
              <div className="flex justify-around mr-4"><span>☥</span><span>☥</span><span>☥</span><span>☥</span></div>
            </div>
            
            <span className="text-4xl text-accent animate-bounce">𓋹</span>
            <span className="font-cinzel text-sm text-[#F8ED62] font-black tracking-widest uppercase">
              Pharaoh Victorious
            </span>
            <span className="text-[10px] text-amber-100 max-w-xs mt-1 leading-relaxed">
              The malicious serpent retreats! RA sanctions your daily offerings and floods your empire with golden beams.
            </span>
          </div>
        ) : (
          /* SVG Render of current Boss */
          <svg
            viewBox="0 0 120 70"
            className="w-full h-full max-h-36 object-contain"
            shapeRendering="crispEdges"
          >
            {/* Crooked Serpent Render */}
            {enemyLvl === 1 && (
              <g className="animate-bounce">
                {/* Sundial broken in background */}
                <circle cx="60" cy="45" r="16" fill="none" stroke="#334155" strokeWidth="1.5" strokeDasharray="4 2" />
                <line x1="60" y1="45" x2="68" y2="35" stroke="#334155" strokeWidth="1.5" />
                
                {/* Snake Body coils */}
                <path
                  d="M 40,55 Q 50,40 60,55 Q 70,70 80,55 Q 90,40 95,48"
                  fill="none"
                  stroke="#DC2626"
                  strokeWidth="6.5"
                  strokeLinecap="round"
                />
                <path
                  d="M 42,55 Q 50,42 60,55 Q 70,68 80,55"
                  fill="none"
                  stroke="#991B1B"
                  strokeWidth="2.5"
                />
                
                {/* Snake Head */}
                <path d="M 33,52 L 44,46 L 40,58 Z" fill="#DC2626" />
                {/* Glowing red slot eyes */}
                <circle cx="36" cy="51" r="1" fill="#F8ED62" />
                {/* Forked tongue */}
                <path d="M 33,53 L 26,53 L 23,51 M 26,53 L 23,55" fill="none" stroke="#F43F5E" strokeWidth="1" />
              </g>
            )}

            {/* Tomb Guardian Mummy Render */}
            {enemyLvl === 2 && (
              <g className="animate-pulse">
                {/* Sarcophagus silhouette backing */}
                <path d="M 48,15 L 72,15 L 78,55 L 70,65 L 50,65 L 42,55 Z" fill="#292524" stroke="#DC2626" strokeWidth="0.8" />
                
                {/* Bandages Wrap layers */}
                <rect x="52" y="18" width="16" height="5" fill="#E7E5E4" />
                <rect x="48" y="25" width="24" height="6" fill="#D6D3D1" />
                <rect x="46" y="33" width="28" height="6" fill="#E7E5E4" />
                <rect x="48" y="41" width="24" height="12" fill="#D6D3D1" />

                {/* Sarcophagus cracks red */}
                <line x1="48" y1="20" x2="56" y2="28" stroke="#DC2626" strokeWidth="1.2" />
                <line x1="68" y1="40" x2="60" y2="48" stroke="#DC2626" strokeWidth="1.2" />

                {/* Glowing neon green mummy eyes */}
                <circle cx="56" cy="21" r="1.5" fill="#22C55E" />
                <circle cx="64" cy="21" r="1.5" fill="#22C55E" />
                <path d="M 52,20 L 68,20" stroke="#783121" strokeWidth="1" />
              </g>
            )}

            {/* Apep Chaos Serpent Render */}
            {enemyLvl === 3 && (
              <g className="animate-bounce">
                {/* Yellow Swallow Sun disk of Ra */}
                <circle cx="60" cy="22" r="12" fill="#EF4444" className="animate-pulse" />
                <circle cx="60" cy="22" r="8" fill="#F59E0B" />

                {/* Massive shadow serpent bodies */}
                <path
                  d="M 30,55 C 30,35 50,30 60,38 C 70,30 90,35 90,55"
                  fill="none"
                  stroke="#1E1B4B"
                  strokeWidth="10"
                  strokeLinecap="round"
                />
                <path
                  d="M 30,55 C 30,38 50,34 60,40"
                  fill="none"
                  stroke="#475569"
                  strokeWidth="3.5"
                />

                {/* Three Serpent heads wrapping around solar boat */}
                {/* Left Head */}
                <g transform="translate(32, 28) rotate(-10)">
                  <polygon points="0,0 12,-6 8,10" fill="#111827" />
                  <circle cx="4" cy="2" r="1" fill="#DC2626" />
                </g>
                {/* Centre Head devouring */}
                <g transform="translate(60, 16)">
                  <polygon points="-6,-6 6,-6 0,8" fill="#1E1B4B" />
                  <circle cx="-2" cy="-2" r="1.2" fill="#DC2626" />
                  <circle cx="2" cy="-2" r="1.2" fill="#DC2626" />
                </g>
                {/* Right Head */}
                <g transform="translate(88, 28) rotate(10)">
                  <polygon points="0,0 -12,-6 -8,10" fill="#111827" />
                  <circle cx="-4" cy="2" r="1" fill="#DC2626" />
                </g>
              </g>
            )}
          </svg>
        )}
      </div>

      {/* Warning Curse Banner if Active */}
      {hasMissedHabitsYesterday && (
        <div className="p-2.5 rounded-lg bg-red-950/80 border border-red-500/40 text-red-200 mt-1">
          <div className="flex items-center gap-1.5 text-xs font-cinzel font-bold text-red-400">
            <span>⚠ ACTIVE ATTACK:</span>
            <span>{attackName}</span>
          </div>
          <p className="text-[10px] text-gray-300 font-sans mt-0.5 leading-relaxed">
            {attackDesc}
          </p>
        </div>
      )}
    </div>
  );
}
