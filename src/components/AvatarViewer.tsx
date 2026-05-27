/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";

interface AvatarViewerProps {
  xp: number;
  activeCosmetic: string | null;
  battleStance?: boolean;
  hasSphinxPet?: boolean;
}

export function AvatarViewer({ xp, activeCosmetic, battleStance = false, hasSphinxPet: propHasSphinxPet }: AvatarViewerProps) {
  // Determine level of protagonist
  let level = 1;
  if (xp >= 4001) level = 5;
  else if (xp >= 2501) level = 4;
  else if (xp >= 1201) level = 3;
  else if (xp >= 501) level = 2;

  // Fur color based on cosmetics list
  // Black Cat skin turns fur black/dark grey
  const isBlackCat = activeCosmetic === "bastet_black_cat_skin";
  const furColor = isBlackCat ? "#282835" : (level === 5 ? "#FCD34D" : "#E29C4A");
  const stripeColor = isBlackCat ? "#11111A" : "#B45309";
  const earInner = isBlackCat ? "#4B5563" : "#F87171";
  const eyeColor = isBlackCat ? "#10B981" : "#06B6D4"; // green eyes for black cat, turquoise for gold

  // Crown & wearables
  const hasGoldenHeaddress = activeCosmetic === "golden_ankha_headdress" || level >= 4;
  const hasAnubisMask = activeCosmetic === "anubis_jackal_mask";
  const hasCleopatraDress = activeCosmetic === "cleopatras_linen_dress";
  const hasScarabWings = activeCosmetic === "scarab_wing_cloak";
  const hasMummyWraps = activeCosmetic === "mummified_wraps";
  const hasSphinxPet = propHasSphinxPet !== undefined ? propHasSphinxPet : activeCosmetic === "mini_sphinx_pet";

  return (
    <div className="relative w-full aspect-square flex flex-col items-center justify-center p-3 rounded-2xl overflow-hidden bg-[#1A1A2E]" style={{
      border: '1px solid #D4A373',
      boxShadow: '0 0 0 1px #F8ED62, 0 0 0 3px #1E3A8A'
    }}>
      {/* Sun disk with cobra (uraeus) above avatar */}
      <div className="absolute top-1 flex items-center gap-1 text-[10px] text-[#F8ED62] font-semibold tracking-wider z-20">
        <span>𓆗</span>
        <span className="w-2.5 h-2.5 rounded-full bg-red-600 border border-[#F8ED62] inline-block animate-pulse" />
        <span>𓆗</span>
      </div>
      
      {/* Visual FX background based on Level */}
      {level >= 3 && (
        <div className="absolute inset-0 bg-cyan-500/5 animate-pulse filter blur-xl pointer-events-none" />
      )}
      {level >= 5 && (
        <div className="absolute inset-0 bg-amber-500/10 animate-pulse pointer-events-none" />
      )}

      {/* Floating Sparkles & Hieroglyphs */}
      {level >= 4 && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden select-none text-[10px] font-serif font-bold text-amber-300/40">
          <span className="absolute top-4 left-6 animate-bounce">𓃠</span>
          <span className="absolute top-1/3 right-8 animate-pulse delay-100">𓆣</span>
          <span className="absolute bottom-6 left-10 animate-bounce delay-300">𓂀</span>
          <span className="absolute bottom-1/4 right-6 animate-pulse delay-200">𓋹</span>
        </div>
      )}

      {/* Main Vector Character */}
      <svg
        viewBox="0 0 160 160"
        className={`w-full h-full max-h-56 filter drop-shadow(0 4px 8px rgba(0,0,0,0.5)) ${battleStance ? 'animate-pulse' : 'animate-float'}`}
        shapeRendering="crispEdges"
      >
        <defs>
          <linearGradient id="divineGlow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D4A373" stopOpacity="0.8"/>
            <stop offset="50%" stopColor="#F8ED62" stopOpacity="0.4"/>
            <stop offset="100%" stopColor="#D4A373" stopOpacity="0.1"/>
          </linearGradient>
        </defs>

        {/* Aura Circle for gods */}
        {level >= 3 && (
          <circle 
            cx="80" 
            cy="80" 
            r="60" 
            fill="none" 
            stroke={level === 5 ? "#F8ED62" : "#06B6D4"} 
            strokeWidth="2" 
            strokeDasharray="4 2"
            opacity="0.4"
            className="origin-center animate-[spin_30s_linear_infinite]"
          />
        )}

        {level === 5 ? (
          <image
            href="https://res.cloudinary.com/df3ygiocn/image/upload/Screenshot_2026-05-26_at_11.18.13_iljbuz"
            x="20"
            y="20"
            width="120"
            height="120"
            referrerPolicy="no-referrer"
          />
        ) : level === 1 ? (
          <image
            href="https://res.cloudinary.com/df3ygiocn/image/upload/Screenshot_2026-05-26_at_11.16.21_ckvif9"
            x="20"
            y="20"
            width="120"
            height="120"
            referrerPolicy="no-referrer"
          />
        ) : level === 2 ? (
          <image
            href="https://res.cloudinary.com/df3ygiocn/image/upload/Screenshot_2026-05-26_at_11.17.29_q0fkg2"
            x="20"
            y="20"
            width="120"
            height="120"
            referrerPolicy="no-referrer"
          />
        ) : level === 3 ? (
          <image
            href="https://res.cloudinary.com/df3ygiocn/image/upload/Screenshot_2026-05-26_at_11.17.56_iimwrk"
            x="20"
            y="20"
            width="120"
            height="120"
            referrerPolicy="no-referrer"
          />
        ) : level === 4 ? (
          <image
            href="https://res.cloudinary.com/df3ygiocn/image/upload/Screenshot_2026-05-26_at_11.18.04_xb10iu"
            x="20"
            y="20"
            width="120"
            height="120"
            referrerPolicy="no-referrer"
          />
        ) : (
          <>
            {/* Scarab Beetle Wings behind body */}
            {hasScarabWings && (
              <g opacity="0.85">
                {/* Left wing */}
                <path d="M 45,70 C 10,60 15,110 45,95 Z" fill="#059669" stroke="#F8ED62" strokeWidth="1" />
                <line x1="25" y1="75" x2="43" y2="85" stroke="#F8ED62" strokeWidth="0.8" />
                {/* Right wing */}
                <path d="M 115,70 C 150,60 145,110 115,95 Z" fill="#059669" stroke="#F8ED62" strokeWidth="1" />
                <line x1="135" y1="75" x2="117" y2="85" stroke="#F8ED62" strokeWidth="0.8" />
              </g>
            )}

            {/* --- TAIL --- */}
            <g id="tail" className={battleStance ? "" : "animate-tail-flow"}>
              {/* Base Tail Curve */}
              <path
                d="M 105,115 C 130,120 140,90 135,70 C 133,62 120,65 125,50"
                fill="none"
                stroke={furColor}
                strokeWidth="8"
                strokeLinecap="round"
              />
              {/* Tail stripes */}
              <path
                d="M 117,110 Q 128,112 135,95"
                fill="none"
                stroke={stripeColor}
                strokeWidth="3"
              />
              <path
                d="M 134,80 Q 128,70 125,55"
                fill="none"
                stroke={stripeColor}
                strokeWidth="3"
              />
              {/* Glowing particle emitter on tail tip */}
              {level >= 2 && (
                <circle cx="125" cy="46" r="4" fill="#F8ED62" className="animate-ping" />
              )}
            </g>

            {/* --- LEGS & LOWER BODY --- */}
            <g id="legs">
              {/* Sphynx sitting wrap or battle standing */}
              {battleStance ? (
                // Standing pose
                <g>
                  <rect x="62" y="105" width="12" height="35" fill={furColor} />
                  <rect x="86" y="105" width="12" height="35" fill={furColor} />
                  {/* Mummy wraps on legs */}
                  {hasMummyWraps && (
                    <g>
                      <rect x="62" y="112" width="12" height="4" fill="#ECE9D8" />
                      <rect x="62" y="122" width="12" height="4" fill="#ECE9D8" />
                      <rect x="86" y="115" width="12" height="4" fill="#ECE9D8" />
                      <rect x="86" y="125" width="12" height="4" fill="#ECE9D8" />
                    </g>
                  )}
                  {/* Feet (Bare or Sandals or golden armor) */}
                  {level >= 3 ? (
                    <g>
                      {/* Sandals */}
                      <rect x="58" y="137" width="18" height="4" fill="#78350F" />
                      <rect x="84" y="137" width="18" height="4" fill="#78350F" />
                      <rect x="64" y="137" width="4" height="4" fill="#F59E0B" />
                      <rect x="90" y="137" width="4" height="4" fill="#F59E0B" />
                    </g>
                  ) : (
                    <g>
                      {/* Bare matted paws */}
                      <rect x="58" y="137" width="16" height="4" fill="#B45309" opacity="0.4" />
                    </g>
                  )}
                </g>
              ) : (
                // Sitting Sphinx pose (hind legs tucked, front legs forward)
                <g>
                  {/* Tucked hind thigh */}
                  <circle cx="100" cy="120" r="16" fill={furColor} />
                  <rect x="90" y="132" width="22" height="6" fill={stripeColor} opacity="0.4" />
                  
                  {/* Feet front paws */}
                  <rect x="50" y="134" width="18" height="6" fill={furColor} rx="3" />
                  <rect x="80" y="134" width="18" height="6" fill={furColor} rx="3" />
                  
                  {/* Mummy wraps for legs */}
                  {hasMummyWraps && (
                    <g>
                      <rect x="54" y="134" width="4" height="6" fill="#ECE9D8" />
                      <rect x="84" y="134" width="4" height="6" fill="#ECE9D8" />
                    </g>
                  )}
                </g>
              )}
            </g>

            {/* --- CLOTHING WRAP / ARMOR --- */}
            <g id="torso" className={battleStance ? "" : "animate-cat-torso"}>
              <ellipse cx="80" cy="100" rx="20" ry="18" fill={furColor} />
              
              {/* Dress styles */}
              {hasCleopatraDress ? (
                // White sheer Cleopatra robes with gold accessories
                <g>
                  <path d="M 60,95 Q 80,90 100,95 L 100,125 Q 80,135 60,125 Z" fill="#F3F4F6" opacity="0.9" />
                  <rect x="60" y="95" width="40" height="4" fill="#D4A373" />
                  <circle cx="80" cy="115" r="3" fill="#06B6D4" />
                </g>
              ) : level === 1 ? (
                // Dusty matted grey wrap
                <path d="M 62,98 Q 80,95 98,98 L 95,122 Q 80,125 65,122 Z" fill="#78716C" opacity="0.8" />
              ) : level === 2 ? (
                // Clean white linen with gold
                <path d="M 61,96 Q 80,93 99,96 L 98,126 Q 80,130 62,126 Z" fill="#FFFFFF" stroke="#D4A373" strokeWidth="1" />
              ) : level === 3 ? (
                // Premium turquoise Blue Faience overlay
                <g>
                  <path d="M 61,96 Q 80,93 99,96 L 98,128 Q 80,132 62,128 Z" fill="#06B6D4" opacity="0.8" />
                  <path d="M 61,102 Q 80,105 99,102" fill="none" stroke="#D4A373" strokeWidth="1.5" />
                </g>
              ) : level === 4 ? (
                // flowing cape + white linen tunic
                <g>
                  {/* Cape backing */}
                  <path d="M 50,95 L 42,130 Q 80,135 118,130 L 110,95 Z" fill="#1E3A8A" opacity="0.9" />
                  <path d="M 61,96 H 99 L 98,128 H 62 Z" fill="#FFFFFF" />
                  <rect x="62" y="96" width="36" height="4" fill="#D4A373" />
                </g>
              ) : (
                // Level 5 Gold & Lapis Pharaoh Chestplate
                <g>
                  {/* Royal cape */}
                  <path d="M 48,93 L 38,138 Q 80,145 122,138 L 112,93 Z" fill="#0284C7" stroke="#F8ED62" strokeWidth="1.5" />
                  <path d="M 60,93 H 100 L 98,126 H 62 Z" fill="#F59E0B" />
                  {/* Lapis lazuli inlays */}
                  <rect x="68" y="100" width="24" height="6" fill="#1E3A8A" />
                  <rect x="72" y="112" width="16" height="6" fill="#06B6D4" />
                  <circle cx="80" cy="103" r="3.5" fill="#EF4444" />
                </g>
              )}

              {/* Golden/Bronze Collar neck accessory */}
              {level >= 2 ? (
                <path
                  d="M 66,90 Q 80,100 94,90 Q 94,96 80,102 Q 66,96 66,90"
                  fill={level === 5 ? "#F59E0B" : "#B45309"}
                  stroke="#F8ED62"
                  strokeWidth="1"
                />
              ) : (
                // Broken hanging bronze hoop collar
                <path d="M 69,92 Q 80,100 89,92" fill="none" stroke="#78350F" strokeWidth="1.5" strokeDasharray="3 2" />
              )}

              {/* Small ankh or scarab necklace pendant */}
              {level >= 2 && (
                <g id="pendant" transform="translate(80, 102)">
                  <circle cx="0" cy="-2" r="2.5" fill="#F8ED62" />
                  <line x1="0" y1="0.5" x2="0" y2="6" stroke="#F8ED62" strokeWidth="1.5" />
                  <line x1="-3" y1="2" x2="3" y2="2" stroke="#F8ED62" strokeWidth="1.5" />
                </g>
              )}
            </g>

            {/* --- HEAD & FACE --- */}
            <g id="head" className={battleStance ? "" : "animate-cat-head"}>
              {/* Base head circle/shield */}
              <path
                d="M 60,65 Q 80,50 100,65 Q 102,82 80,90 Q 58,82 60,65 Z"
                fill={furColor}
              />

              {/* Ears with pink interior */}
              <g id="ears">
                {/* Left Ear */}
                <path
                  d="M 62,56 L 46,32 L 68,52 Z"
                  fill={furColor}
                  className={level === 1 ? "origin-[62px_56px] rotate-10" : ""}
                />
                <path
                  d="M 60,53 L 50,37 L 64,50 Z"
                  fill={earInner}
                  className={level === 1 ? "origin-[62px_56px] rotate-10" : ""}
                />
                {/* Right Ear */}
                <path
                  d="M 98,56 L 114,32 L 92,52 Z"
                  fill={furColor}
                  className={level === 1 ? "origin-[98px_56px] -rotate-10" : ""}
                />
                <path
                  d="M 100,53 L 110,37 L 96,50 Z"
                  fill={earInner}
                  className={level === 1 ? "origin-[98px_56px] -rotate-10" : ""}
                />

                {/* Earrings */}
                {level >= 2 ? (
                  <g>
                    <circle cx="45" cy="40" r="2.5" fill="none" stroke="#F8ED62" strokeWidth="1.5" />
                    <circle cx="115" cy="40" r="2.5" fill="none" stroke="#F8ED62" strokeWidth="1.5" />
                  </g>
                ) : (
                  // One earring missing, other bent
                  <g opacity="0.6">
                    <path d="M 113,40 Q 115,44 113,46" fill="none" stroke="#B45309" strokeWidth="1.2" />
                  </g>
                )}
              </g>

              {/* Royal Forehead Markings */}
              <path d="M 78,51 L 80,68 L 82,51 Z" fill={stripeColor} />
              {/* Cheek stripes */}
              <path d="M 62,70 H 70 M 61,74 H 67 M 63,78 H 68" stroke={stripeColor} strokeWidth="1.5" />
              <path d="M 98,70 H 90 M 99,74 H 93 M 97,78 H 92" stroke={stripeColor} strokeWidth="1.5" />

              {/* Nemes alignment overlay / Headdress */}
              {hasGoldenHeaddress ? (
                <g id="nemes">
                  <path
                    d="M 58,54 Q 80,36 102,54 L 105,74 L 100,76 L 98,58 Q 80,44 62,58 L 60,76 L 55,74 Z"
                    fill="#1E3A8A"
                    stroke="#F8ED62"
                    strokeWidth="1.2"
                  />
                  {/* Stripes */}
                  <path d="M 68,45 Q 80,39 92,45" fill="none" stroke="#F8ED62" strokeWidth="2" />
                  <path d="M 72,49 Q 80,44 88,49" fill="none" stroke="#F8ED62" strokeWidth="2" />
                  {/* Cobra Uraeus (faded or glowing jewel) */}
                  {level === 5 ? (
                    <rect x="78" y="34" width="4" height="6" fill="#EF4444" className="animate-sky-glow" />
                  ) : (
                    <rect x="78" y="36" width="4" height="5" fill="#EF4444" />
                  )}
                </g>
              ) : level === 1 ? (
                // Cracked matted headdress
                <g opacity="0.6">
                  <path
                    d="M 60,56 Q 80,40 100,56"
                    fill="none"
                    stroke="#B45309"
                    strokeWidth="2.5"
                    strokeDasharray="4 2 1"
                  />
                </g>
              ) : null}

              {/* Wearable Anubis Jackal Mask overlay */}
              {hasAnubisMask && (
                <g id="anubis-mask" transform="translate(56, 40)">
                  <rect x="12" y="10" width="24" height="24" fill="#11111A" rx="2" />
                  {/* Snout */}
                  <polygon points="18,22 30,22 24,36" fill="#11111A" />
                  {/* Glowing eyes */}
                  <circle cx="18" cy="18" r="2.5" fill="#EF4444" />
                  <circle cx="30" cy="18" r="2.5" fill="#EF4444" />
                  {/* Jackal Tall ears */}
                  <polygon points="10,12 18,12 10,-8" fill="#11111A" />
                  <polygon points="38,12 30,12 38,-8" fill="#11111A" />
                  <polygon points="12,10 16,10 12,0" fill="#EF4444" opacity="0.5" />
                </g>
              )}

              {/* --- CAT EYES (Brilliant Turquoise Blue / vertical slit) --- */}
              {!hasAnubisMask && (
                <g id="eyes">
                  {/* Left Eye outline & Winged Eyebrow */}
                  <path d="M 62,68 C 65,62 73,62 76,68 C 73,73 65,73 62,68 Z" fill="#FFFFFF" stroke="#11111F" strokeWidth="1.2" />
                  <path d="M 59,64 Q 69,59 78,67" fill="none" stroke="#11111F" strokeWidth="2.2" strokeLinecap="round" />
                  {/* Pupil */}
                  <ellipse cx="69" cy="68" rx="3.5" ry="3.5" fill={eyeColor} />
                  <line x1="69" y1="65.5" x2="69" y2="70.5" stroke="#11111F" strokeWidth="1.5" />
                  
                  {/* Right Eye outline & Winged Eyebrow */}
                  <path d="M 84,68 C 87,62 95,62 98,68 C 95,73 87,73 84,68 Z" fill="#FFFFFF" stroke="#11111F" strokeWidth="1.2" />
                  <path d="M 101,64 Q 91,59 82,67" fill="none" stroke="#11111F" strokeWidth="2.2" strokeLinecap="round" />
                  {/* Pupil */}
                  <ellipse cx="91" cy="68" rx="3.5" ry="3.5" fill={eyeColor} />
                  <line x1="91" y1="65.5" x2="91" y2="70.5" stroke="#11111F" strokeWidth="1.5" />

                  {/* Eye of Horus forehead markings on Level 5 */}
                  {level === 5 && (
                    <text x="80" y="58" textAnchor="middle" fill="#F8ED62" fontSize="10" className="font-serif animate-pulse">𓂀</text>
                  )}
                </g>
              )}

              {/* Sleek Nose, snout & small fanged cat smile */}
              {!hasAnubisMask && (
                <g id="nose-mouth" transform="translate(80, 77)">
                  <polygon points="-2.5,0 2.5,0 0,2.2" fill="#F87171" stroke="#11111F" strokeWidth="0.8" />
                  {/* Mouth curls */}
                  <path d="M -4,4 Q -2,6 0,4 Q 2,6 4,4" fill="none" stroke="#11111F" strokeWidth="1" />
                  {/* Small cute fangs on Level 5 or idle battle */}
                  {(battleStance || level >= 4) && (
                    <g>
                      <polygon points="-2,4 -1,4 -1.5,6" fill="white" />
                      <polygon points="1,4 2,4 1.5,6" fill="white" />
                    </g>
                  )}
                </g>
              )}
            </g>

            {/* --- WEAPONRY (Raised high or at arm) --- */}
            <g className={battleStance ? "" : "animate-cat-weapon-idle"}>
              <g id="weapon" transform={battleStance ? "translate(30, 40) rotate(-35)" : "translate(110, 85)"}>
                {/* Level 1: Rusted chipped Khopesh */}
                {level === 1 && (
                  <g>
                    {/* Handle */}
                    <rect x="0" y="10" width="3" height="15" fill="#78350F" />
                    {/* Curved chipped blade */}
                    <path d="M 1.5,10 C 10,5 12,-15 -2,-20 C -4,-12 -1,-5 1.5,10 Z" fill="#9CA3AF" stroke="#485563" strokeWidth="0.8" />
                    {/* Chips */}
                    <polygon points="2,-3 5,-2 4,-5" fill="#1A1A24" />
                  </g>
                )}

                {/* Level 2: Polished Bronze Khopesh */}
                {level === 2 && (
                  <g>
                    <rect x="0" y="10" width="3" height="16" fill="#92400E" />
                    <path d="M 1.5,10 C 11,5 13,-18 -3,-22 C -5,-13 -1,-5 1.5,10 Z" fill="#D97706" stroke="#D4A373" strokeWidth="1" />
                  </g>
                )}

                {/* Level 3: Glowing Sun Khopesh */}
                {level === 3 && (
                  <g className="animate-gold-glow">
                    <rect x="0" y="10" width="3.5" height="18" fill="#78350F" />
                    <path d="M 1.7,10 C 12,5 14,-21 -4,-25 C -6,-15 -1,-5 1.7,10 Z" fill="#F59E0B" stroke="#F8ED62" strokeWidth="1.5" />
                    <circle cx="3" cy="-10" r="3.5" fill="#F8ED62" className="animate-ping" />
                  </g>
                )}

                {/* Level 4: Staff of Bastet with Crystal Cat Eye */}
                {level === 4 && (
                  <g>
                    {/* Long Golden shaft */}
                    <rect x="0" y="-15" width="4" height="42" fill="#D97706" rx="1" />
                    {/* Staff top Cat head framing */}
                    <circle cx="2" cy="-19" r="6" fill="#F59E0B" stroke="#F8ED62" strokeWidth="1" />
                    {/* Inner Turquoise Jewel */}
                    <circle cx="2" cy="-19" r="3" fill="#06B6D4" className="animate-pulse" />
                  </g>
                )}

                {/* Level 5: Dual Sun Blaster Khopeshes of Ra */}
                {level === 5 && (
                  <g className="animate-sky-glow">
                    <rect x="0" y="8" width="4" height="20" fill="#EF4444" />
                    <path d="M 2,8 C 15,3 17,-25 -5,-29 C -7,-18 -1,-5 2,8 Z" fill="#F59E0B" stroke="#EF4444" strokeWidth="1.8" />
                    {/* Secondary spectral twin blade backing */}
                    <path d="M 2,8 C -11,3 -13,-25 9,-29 Z" fill="#EF4444" opacity="0.3" />
                  </g>
                )}
              </g>
            </g>
          </>
        )}

        {/* --- PET: Mini Sphinx floating beside --- */}
        {hasSphinxPet && (
          <g transform="translate(18, 55)" className="animate-pet-hover">
            {/* Winged kitten head */}
            <circle cx="10" cy="10" r="8" fill="#D4A373" />
            {/* Crown */}
            <polygon points="6,4 14,4 10,-1" fill="#1E3A8A" />
            {/* Small eyes */}
            <circle cx="8" cy="10" r="1.5" fill="#06B6D4" />
            <circle cx="12" cy="10" r="1.5" fill="#06B6D4" />
            {/* Little wings */}
            <path d="M 2,10 Q -6,2 4,6 Z" fill="#10B981" />
            <text x="10" y="22" textAnchor="middle" fill="#F8ED62" fontSize="7" className="font-serif">𓃠</text>
          </g>
        )}
      </svg>

      {/* Level status overlay badge - Pyramid representation */}
      <div className="absolute right-2 bottom-2 w-10 h-10 flex items-center justify-center select-none z-20">
        <svg className="absolute inset-0 w-full h-full filter drop-shadow(0 2px 4px rgba(0,0,0,0.5))" viewBox="0 0 40 40">
          <polygon points="20,2 38,34 2,34" fill="#131424" stroke="#D4A373" strokeWidth="1.5" />
          <polygon points="20,2 20,34 38,34" fill="none" stroke="#F8ED62" strokeWidth="0.8" opacity="0.6" />
        </svg>
        <div className="relative flex flex-col items-center justify-center text-center mt-3 leading-none z-10">
          <span className="text-[6.5px] font-cinzel text-accent font-bold">LVL</span>
          <span className="text-[11px] font-mono font-bold text-accent">{level}</span>
        </div>
      </div>

      <span className="absolute bottom-2 left-2 bg-slate-900/90 border border-[#D4A373]/70 font-cinzel text-[8.5px] font-black text-[#F8ED62] tracking-widest px-2.5 py-0.5 rounded-full uppercase" style={{
        boxShadow: "inset 0 0 4px rgba(30, 58, 138, 0.4)"
      }}>
        {level === 5 ? "Bastet Divine" : level === 4 ? "Temple Scribe" : level === 3 ? "Acolyte" : level === 2 ? "Initiate" : "Fallen Queen"}
      </span>
    </div>
  );
}
