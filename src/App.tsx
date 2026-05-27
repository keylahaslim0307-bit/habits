/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Heart,
  Brain,
  Award,
  BookOpen,
  Calendar,
  Gamepad2,
  Settings as SettingsIcon,
  Sparkles,
  ShoppingBag,
  TrendingUp,
  RotateCcw,
  Zap,
  ShieldAlert,
  Moon,
  Sun,
  Crown,
  Share2,
  CheckCircle2,
  ChevronRight,
  User,
  LogOut,
  Clock,
  CircleAlert
} from "lucide-react";
import { Habit, UserState, INITIAL_USER_STATE, ShopItem } from "./types";
import { AvatarViewer } from "./components/AvatarViewer";
import { EnemyViewer } from "./components/EnemyViewer";
import { AIHabitCheckers } from "./components/AIHabitCheckers";
import { sound } from "./utils/audio";
import { auth, db, handleFirestoreError, OperationType } from "./firebase";
import { signInWithPopup, GoogleAuthProvider, signOut as firebaseSignOut, onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, setDoc, collection, getDocs } from "firebase/firestore";

// Preset Habits
const DEFAULT_HABITS: Habit[] = [
  {
    id: "habit_health",
    name: "30-min workout (calisthenics/walk/run)",
    category: "Health",
    difficulty: "Easy",
    xpReward: 10,
    crystalReward: 5,
    specialCondition: "Before 9:00 AM",
    streak: 0,
    completedToday: false,
    history: {}
  },
  {
    id: "habit_mind",
    name: "10-min meditation or deep breathing",
    category: "Mind",
    difficulty: "Medium",
    xpReward: 20,
    crystalReward: 15,
    specialCondition: "7-day weekly streak",
    streak: 0,
    completedToday: false,
    history: {}
  },
  {
    id: "habit_skills",
    name: "45-min focused skill practice (writing/drawing)",
    category: "Skills",
    difficulty: "Hard",
    xpReward: 35,
    crystalReward: 25,
    specialCondition: "No phone distractions",
    streak: 0,
    completedToday: false,
    history: {}
  }
];

// Preset Shop Items
const SHOP_ITEMS: ShopItem[] = [
  {
    id: "papyrus_theme",
    name: "Ancient Papyrus Scroll",
    cost: 60,
    description: "Unlocks an authentic, hand-textured warm papyrus scroll skin for your entire journey.",
    category: "theme"
  },
  {
    id: "anubis_boost",
    name: "Anubis Elixir of Might",
    cost: 80,
    description: "Doubles all XP offerings gained for the next 12 hours (stacks with streak multipliers).",
    category: "utility"
  },
  {
    id: "scarab_shield",
    name: "Scarab Streak Shield",
    cost: 120,
    description: "Instantly absorbs one missed habit this week to protect your streaks from resetting.",
    category: "utility"
  },
  {
    id: "eye_badge",
    name: "Eye of Horus Aura",
    cost: 40,
    description: "Unlocks a glowing sacred Eye of Horus emblem next to your profile tier.",
    category: "cosmetic"
  },
  {
    id: "sands_rewind",
    name: "Sands of Time Rewinder",
    cost: 150,
    description: "Forgot to check in? Rewinds time to instantly complete one unchecked task.",
    category: "utility"
  },
  // Cosmetics section
  {
    id: "golden_ankha_headdress",
    name: "Golden Ankha Crown",
    cost: 80,
    description: "Unlocks the glorious royal blue-and-gold striped headdress immediately.",
    category: "cosmetic"
  },
  {
    id: "bastet_black_cat_skin",
    name: "Sleek Black Cat Aspect",
    cost: 100,
    description: "Transforms your fur into midnight-black with emerald-green eyes of Bastet.",
    category: "cosmetic"
  },
  {
    id: "mini_sphinx_pet",
    name: "Miniature Sphinx Companion",
    cost: 120,
    description: "An adorable flying winged baby sphinx pet that hovers beside you on quests.",
    category: "cosmetic"
  },
  {
    id: "anubis_jackal_mask",
    name: "Aegis Jackal Mask",
    cost: 70,
    description: "A dark wooden mask of Anubis that conceals your cat snout and glares with crimson pride.",
    category: "cosmetic"
  },
  {
    id: "cleopatras_linen_dress",
    name: "Cleopatra's Beaded Gown",
    cost: 90,
    description: "High-noble sheer white linen wrap with gold waist cords and teal beads.",
    category: "cosmetic"
  },
  {
    id: "scarab_wing_cloak",
    name: "Scarab Wing Cloak",
    cost: 130,
    description: "Translucent green, shimmering beetle wings that drape your shoulders in royalty.",
    category: "cosmetic"
  },
  {
    id: "mummified_wraps",
    name: "Embalmed Warrior Bandages",
    cost: 50,
    description: "Retro mummy linen wrappings for your arms and legs to show battle discipline.",
    category: "cosmetic"
  }
];

export default function App() {
  // --- STATE CORE ---
  const [user, setUser] = useState<UserState>({ ...INITIAL_USER_STATE });
  const [habits, setHabits] = useState<Habit[]>(DEFAULT_HABITS);
  const [activeTab, setActiveTab] = useState<"arena" | "habits" | "shop" | "stats" | "settings">("arena");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showPerfectDayAnkh, setShowPerfectDayAnkh] = useState(false);

  // Global AI Processing simulated delay states for App-level toggles
  const [appAnalyzing, setAppAnalyzing] = useState(false);
  const [appAnalysisType, setAppAnalysisType] = useState<"posture" | "meditation" | null>(null);
  const [appAnalysisProgress, setAppAnalysisProgress] = useState(0);
  
  // Simulated Authentication State
  const [usernameInput, setUsernameInput] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [isSigniningIn, setIsSigningIn] = useState(false);

  // Active sandbox controls
  const [isMorningSelection, setIsMorningSelection] = useState(true); // health habit condition demo
  const [noDistractionsSkills, setNoDistractionsSkills] = useState(true); // skills habit condition demo

  // Curse trackers triggered on app-mount
  const [activeCurse, setActiveCurse] = useState<string | null>(null);
  const [curseWarning, setCurseWarning] = useState<string | null>(null);

  // Daily countdown simulation
  const [timeUntilReset, setTimeUntilReset] = useState("19h 42m");
  const [confirmReset, setConfirmReset] = useState(false);

  // Unified state synchronization helpers
  const saveStateToLocalStorage = (newUserState: UserState, newHabits: Habit[]) => {
    localStorage.setItem("khemetquest_user", JSON.stringify(newUserState));
    localStorage.setItem("khemetquest_habits", JSON.stringify(newHabits));
  };

  const saveStateToFirestore = async (newUserProfile: UserState, newHabits: Habit[]) => {
    const currentUid = auth.currentUser?.uid;
    if (!currentUid) return;
    try {
      const userDocRef = doc(db, "users", currentUid);
      await setDoc(userDocRef, newUserProfile);

      for (const h of newHabits) {
        const habitDocRef = doc(db, "users", currentUid, "habits", h.id);
        await setDoc(habitDocRef, h);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${currentUid}`);
    }
  };

  const updateAndSyncState = async (newUser: UserState, newHabits: Habit[]) => {
    setUser(newUser);
    setHabits(newHabits);
    saveStateToLocalStorage(newUser, newHabits);
    if (auth.currentUser) {
      await saveStateToFirestore(newUser, newHabits);
    }
  };

  // Load countdown timers on mount
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);
      const diffMs = endOfDay.getTime() - now.getTime();
      const hours = Math.floor(diffMs / (1000 * 60 * 60));
      const mins = Math.floor((diffMs / (1000 * 60)) % 60);
      setTimeUntilReset(`${hours}h ${mins}m`);
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  // Listen for real Firebase Authentication state changes
  useEffect(() => {
    setIsSigningIn(true);
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        try {
          const userDocRef = doc(db, "users", fbUser.uid);
          const userDocSnap = await getDoc(userDocRef);

          let loadedUser: UserState;
          let loadedHabits: Habit[];

          if (userDocSnap.exists()) {
            loadedUser = userDocSnap.data() as UserState;
            loadedUser.hasLoggedIn = true;
            loadedUser.email = fbUser.email || loadedUser.email || "keylahaslim0307@gmail.com";

            // Active boosts check
            if (loadedUser.isAnubisBoostActive && loadedUser.anubisBoostExpiresAt) {
              if (Date.now() > loadedUser.anubisBoostExpiresAt) {
                loadedUser.isAnubisBoostActive = false;
                loadedUser.anubisBoostExpiresAt = null;
              }
            }

            // Fetch habits
            const habitsCollRef = collection(db, "users", fbUser.uid, "habits");
            const habitsSnap = await getDocs(habitsCollRef);
            if (!habitsSnap.empty) {
              loadedHabits = habitsSnap.docs.map(doc => doc.data() as Habit);
            } else {
              loadedHabits = DEFAULT_HABITS;
              for (const h of DEFAULT_HABITS) {
                await setDoc(doc(db, "users", fbUser.uid, "habits", h.id), h);
              }
            }
          } else {
            // New user profile initialization with default values
            loadedUser = {
              ...INITIAL_USER_STATE,
              hasLoggedIn: true,
              email: fbUser.email || "keylahaslim0307@gmail.com",
              lastActiveDate: new Date().toISOString().split("T")[0]
            };
            loadedHabits = DEFAULT_HABITS;

            // Save new user state to Firestore
            await setDoc(userDocRef, loadedUser);
            for (const h of DEFAULT_HABITS) {
              await setDoc(doc(db, "users", fbUser.uid, "habits", h.id), h);
            }
          }

          setUser(loadedUser);
          setHabits(loadedHabits);
          saveStateToLocalStorage(loadedUser, loadedHabits);
        } catch (error) {
          console.error("Error loading user from Firestore:", error);
          const savedUser = localStorage.getItem("khemetquest_user");
          const savedHabits = localStorage.getItem("khemetquest_habits");
          if (savedUser && savedHabits) {
            setUser(JSON.parse(savedUser));
            setHabits(JSON.parse(savedHabits));
          }
        } finally {
          setIsSigningIn(false);
        }
      } else {
        setUser({ ...INITIAL_USER_STATE });
        setHabits(DEFAULT_HABITS);
        setIsSigningIn(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // Trigger Curses on LogIn or App Refresh
  const evaluateYesterdayCurses = (loadedUser: UserState, currentHabits: Habit[]) => {
    // Let's get yesterday's date
    const todayStr = new Date().toISOString().split("T")[0];
    const lastDate = loadedUser.lastActiveDate;

    if (lastDate && lastDate !== todayStr) {
      // Calculate index of missed habits on the last date
      const missedSome = currentHabits.some(h => !h.completedToday);
      
      if (missedSome) {
        if (loadedUser.hasScarabShield) {
          // Consume shield instead
          showToast("🛡 Scarab Shield absorbed a missed day curse!");
          const updatedUser = {
            ...loadedUser,
            hasScarabShield: false,
            lastActiveDate: todayStr
          };
          updateAndSyncState(updatedUser, currentHabits);
          return;
        }

        // Apply curse based on XP level
        let curseType = "lethargy";
        let message = "Curse of Lethargy: Last active day had unchecked pillars! Base XP gained today is reduced by 20%.";
        
        if (loadedUser.xp > 1500) {
          curseType = "eclipse";
          message = "The Eclipse: apep swallows the sun. screen brightness dims, habit counters hidden until you complete 1 task!";
        } else if (loadedUser.xp > 500) {
          curseType = "scramble";
          message = "Curse of Confusion: Hieroglyphic scroll scrambled your habit list. Crystals rewards of the day are blocked.";
        }

        setActiveCurse(curseType);
        setCurseWarning(message);
        sound.playError();
      }

      // Reset today's habit states for the new day
      const resetHabits = currentHabits.map(h => ({
        ...h,
        completedToday: false
      }));

      // Save new active date
      const updatedUser = {
        ...loadedUser,
        lastActiveDate: todayStr
      };
      updateAndSyncState(updatedUser, resetHabits);
    }
  };

  useEffect(() => {
    if (user.hasLoggedIn) {
      evaluateYesterdayCurses(user, habits);
    }
  }, [user.hasLoggedIn]);

  // --- ACTIONS & GAME MECHANICS ---

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Google Authentication Sign-In
  const handleGoogleSignIn = async () => {
    setIsSigningIn(true);
    sound.playClick();
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const name = result.user.displayName || "Divine Scribe";
      showToast(`𓂀 Authenticated successfully! Persisted data loaded for Scribe ${name}.`);
    } catch (err) {
      console.error("Google Sign-In Error:", err);
      setIsSigningIn(false);
      showToast("🔺 Connection to temple lost. Google sign-in failed.");
    }
  };

  const handleSignOut = async () => {
    sound.playError();
    try {
      await firebaseSignOut(auth);
      const cleanUser = { ...INITIAL_USER_STATE };
      setUser(cleanUser);
      setHabits(DEFAULT_HABITS);
      localStorage.removeItem("khemetquest_user");
      localStorage.removeItem("khemetquest_habits");
      setActiveCurse(null);
      setCurseWarning(null);
      showToast("𓂀 Profile signed out from temple vaults.");
    } catch (err) {
      console.error("Google Sign-Out Error:", err);
    }
  };

  // Actual Toggle Executive logic after any verification/delay checks are approved
  const executeActualToggle = (habitId: string, customToastMsg?: string) => {
    const targetHabit = habits.find((h) => h.id === habitId);
    if (!targetHabit) return;

    const currentlyCompleted = targetHabit.completedToday;
    
    const updatedHabits = habits.map((h) => {
      if (h.id === habitId) {
        const nextCompleted = !h.completedToday;
        let streakDelta = h.streak;

        if (nextCompleted) {
          streakDelta += 1;
        } else {
          streakDelta = Math.max(0, streakDelta - 1);
        }

        return {
          ...h,
          completedToday: nextCompleted,
          streak: streakDelta,
          history: {
            ...h.history,
            [new Date().toISOString().split("T")[0]]: nextCompleted
          }
        };
      }
      return h;
    });

    setHabits(updatedHabits);

    if (!currentlyCompleted) {
      // Habit is now completed! Award rewards.
      sound.playCompletion();

      // XP calculation setup
      let baseXp = targetHabit.xpReward;

      // Apply streak multiplier (1.5x if habit streak >= 3)
      const currentStreak = updatedHabits.find((h) => h.id === habitId)?.streak || 0;
      if (currentStreak >= 3) {
        baseXp = Math.round(baseXp * 1.5);
      }

      // Apply Active Curse of Lethargy (XP reduced 20%)
      if (activeCurse === "lethargy") {
        baseXp = Math.round(baseXp * 0.8);
      }

      // Apply Anubis Double XP Boost
      if (user.isAnubisBoostActive) {
        baseXp = baseXp * 2;
      }

      // Crystals calculation setup
      let earnedCrystals = 0;
      const isConfusedCurse = activeCurse === "scramble";

      if (!isConfusedCurse) {
        if (habitId === "habit_health" && isMorningSelection) {
          earnedCrystals = targetHabit.crystalReward; // +5 Crystals before 9 AM
          showToast(`🏆 Morning Health Bonus! Got ${earnedCrystals} Crystals.`);
        } else if (habitId === "habit_mind" && currentStreak >= 7) {
          earnedCrystals = targetHabit.crystalReward; // +15 on 7-day streak
          showToast(`🏆 Spiritual Streak Reward! Gained ${earnedCrystals} Crystals.`);
        } else if (habitId === "habit_skills" && noDistractionsSkills) {
          earnedCrystals = targetHabit.crystalReward; // +25 no distraction
          showToast(`🏆 Absolute Scribe Focus achieved. Gained ${earnedCrystals} Crystals.`);
        }
      } else {
        showToast("🔺 Curse of Confusion blocks coin rewards today!");
      }

      const newXpTotal = user.xp + baseXp;
      const newCrystalsTotal = user.crystals + earnedCrystals;

      // Determine level progression (each level is 1000 XP bucket)
      let calculatedLvl = 1;
      if (newXpTotal >= 4001) calculatedLvl = 5;
      else if (newXpTotal >= 2501) calculatedLvl = 4;
      else if (newXpTotal >= 1201) calculatedLvl = 3;
      else if (newXpTotal >= 501) calculatedLvl = 2;

      const leveledUp = calculatedLvl > user.levelNum;

      const newUserState = {
        ...user,
        xp: newXpTotal,
        crystals: newCrystalsTotal,
        levelNum: calculatedLvl
      };

      // Check PERFECT DAY BONUS (all 3 completed in one day)
      const allDone = updatedHabits.every(h => h.completedToday);
      if (allDone) {
        newUserState.perfectDaysCount += 1;
        newUserState.crystals += 75; // +75 Ankh Crystals Perfect Day reward!
        setShowPerfectDayAnkh(true);
        sound.playPerfectDay();
        setTimeout(() => {
          setShowPerfectDayAnkh(false);
        }, 5000);
      }

      if (leveledUp) {
        sound.playLevelUp();
        showToast(`✨ CONGRATULATIONS! You ascended to Hieroglyphic Tier Level ${calculatedLvl}!`);
      } else {
        showToast(customToastMsg || `✨ Offering accepted! +${baseXp} XP acquired into divine vaults.`);
      }

      // If they had Eclipse curse, complete 1 habit removes it!
      if (activeCurse === "eclipse") {
        setActiveCurse(null);
        setCurseWarning(null);
        showToast("🌅 The Eclipse is lifted! The Chaos Serpent retreats back to nether vaults.");
      }

      updateAndSyncState(newUserState, updatedHabits);
    } else {
      // Undo completion
      const originalXp = Math.max(0, user.xp - targetHabit.xpReward);
      const originalCrystals = Math.max(0, user.crystals - 5); // simple safe reduction

      const revertedUser = {
        ...user,
        xp: originalXp,
        crystals: originalCrystals
      };
      
      updateAndSyncState(revertedUser, updatedHabits);
      showToast("Undone. Offerings reverted.");
    }
  };

  // Habit Completion Handler
  const toggleHabit = (habitId: string) => {
    sound.playClick();
    const targetHabit = habits.find((h) => h.id === habitId);
    if (!targetHabit) return;

    const currentlyCompleted = targetHabit.completedToday;

    // Undo or instant check-off for Focus / non-AI skills
    if (currentlyCompleted || habitId === "habit_skills") {
      executeActualToggle(habitId);
      return;
    }

    // Camera Posture or Meditation Voice habits trigger simulated delay 2 seconds
    setAppAnalyzing(true);
    setAppAnalysisType(habitId === "habit_health" ? "posture" : "meditation");
    setAppAnalysisProgress(0);

    const duration = 2000;
    const intervalTime = 50;
    const totalSteps = duration / intervalTime;
    let currentStep = 0;

    const timer = setInterval(() => {
      currentStep++;
      const progress = Math.min((currentStep / totalSteps) * 100, 100);
      setAppAnalysisProgress(progress);

      if (currentStep % 6 === 0) {
        sound.playClick();
      }

      if (progress >= 100) {
        clearInterval(timer);
        setTimeout(() => {
          setAppAnalyzing(false);
          setAppAnalysisType(null);
          
          const customToast = habitId === "habit_health" ? "Great posture! +10 XP" : "Calm mind detected! +20 XP";
          executeActualToggle(habitId, customToast);
        }, 120);
      }
    }, intervalTime);
  };

  // AI-Assisted Verifier completions (linked to active simulated scans inside panel)
  const handleAIVerifyPosture = () => {
    const targetHabit = habits.find((h) => h.id === "habit_health");
    const wasCompleted = targetHabit?.completedToday;

    let updatedHabits = [...habits];
    if (targetHabit && !wasCompleted) {
      updatedHabits = habits.map((h) => {
        if (h.id === "habit_health") {
          return {
            ...h,
            completedToday: true,
            streak: h.streak + 1,
            history: {
              ...h.history,
              [new Date().toISOString().split("T")[0]]: true
            }
          };
        }
        return h;
      });
    }

    const updated = {
      ...user,
      xp: user.xp + (wasCompleted ? 0 : 10),
      crystals: user.crystals + (wasCompleted ? 0 : 5),
      aiFeatureStates: { ...user.aiFeatureStates, postureVerified: true }
    };
    updateAndSyncState(updated, updatedHabits);
    showToast("Great posture! +10 XP");
  };

  const handleAIVerifyMeditation = () => {
    const targetHabit = habits.find((h) => h.id === "habit_mind");
    const wasCompleted = targetHabit?.completedToday;

    let updatedHabits = [...habits];
    if (targetHabit && !wasCompleted) {
      updatedHabits = habits.map((h) => {
        if (h.id === "habit_mind") {
          return {
            ...h,
            completedToday: true,
            streak: h.streak + 1,
            history: {
              ...h.history,
              [new Date().toISOString().split("T")[0]]: true
            }
          };
        }
        return h;
      });
    }

    const updated = {
      ...user,
      xp: user.xp + (wasCompleted ? 0 : 15),
      crystals: user.crystals + (wasCompleted ? 0 : 15),
      aiFeatureStates: { ...user.aiFeatureStates, meditationVerified: true }
    };
    updateAndSyncState(updated, updatedHabits);
    showToast("Calm mind detected! +20 XP");
  };

  const handleAIVerifyFocus = (customXp?: number, customCrystals?: number) => {
    const targetHabit = habits.find((h) => h.id === "habit_skills");
    const wasCompleted = targetHabit?.completedToday;

    let updatedHabits = [...habits];
    if (targetHabit && !wasCompleted) {
      updatedHabits = habits.map((h) => {
        if (h.id === "habit_skills") {
          return {
            ...h,
            completedToday: true,
            streak: h.streak + 1,
            history: {
              ...h.history,
              [new Date().toISOString().split("T")[0]]: true
            }
          };
        }
        return h;
      });
    }

    const xpToAdd = customXp !== undefined ? customXp : 25;
    const crystalsToAdd = customCrystals !== undefined ? customCrystals : 25;

    const updated = {
      ...user,
      xp: user.xp + (wasCompleted ? 0 : xpToAdd),
      crystals: user.crystals + (wasCompleted ? 0 : crystalsToAdd),
      aiFeatureStates: { ...user.aiFeatureStates, focusVerified: true }
    };
    updateAndSyncState(updated, updatedHabits);
    showToast("𓂀 Verified! Focus maintained perfectly. 'Scribe Pride' unlocked! +25 XP.");
  };

  // Purchases
  const purchaseItem = (item: ShopItem) => {
    sound.playClick();
    if (user.crystals < item.cost) {
      sound.playError();
      showToast("🔺 Insufficient Crystals. Offer secondary daily prayers to earn more!");
      return;
    }

    // Verify duplicates/owned cosmetics
    if (user.unlockedSkins.includes(item.id)) {
      showToast("You already own this sacred artifact!");
      return;
    }

    const nextCrystals = user.crystals - item.cost;
    const addedSkins = [...user.unlockedSkins, item.id];

    let updatedUser = {
      ...user,
      crystals: nextCrystals,
      unlockedSkins: addedSkins
    };

    if (item.id === "papyrus_theme") {
      updatedUser.activeTheme = "papyrus";
      showToast("📜 Unlocked custom Papyrus Scroll Theme! Visage transmuted.");
    } else if (item.id === "anubis_boost") {
      updatedUser.isAnubisBoostActive = true;
      updatedUser.anubisBoostExpiresAt = Date.now() + 12 * 60 * 60 * 1000; // 12 hours from now
      showToast("💀 Anubis Boost Active! Offering yields are doubled for 12 hours.");
    } else if (item.id === "scarab_shield") {
      updatedUser.hasScarabShield = true;
      showToast("🛡 Scarab Shield active! Protects next missed day streaks safely.");
    } else if (item.id === "eye_badge") {
      updatedUser.hasEyeOfHorusBadge = true;
      showToast("𓂀 Unlocked Glowing Eye of Horus Badge!");
    } else if (item.id === "sands_rewind") {
      // Re-completes any missed yesterday habit
      const nextUser = { ...user, crystals: user.crystals - item.cost };
      const rewoundHabits = habits.map(h => h.id === "habit_skills" ? { ...h, completedToday: true } : h);
      updateAndSyncState(nextUser, rewoundHabits);
      showToast("⏳ Sands of Time turned back. Habits completed!");
      return;
    } else {
      // Cosmetic items
      updatedUser.activeCosmetic = item.id;
      showToast(`👑 Transmuted into ${item.name}! Check your Avatar Chamber.`);
    }

    updateAndSyncState(updatedUser, habits);
    sound.playCompletion();
  };

  const equipCosmetic = (cosmeticId: string | null) => {
    sound.playClick();
    const updatedUser = {
      ...user,
      activeCosmetic: cosmeticId
    };
    updateAndSyncState(updatedUser, habits);
    showToast("Visage updated in the Avatar Chamber.");
  };

  // Quick reset
  const handleFullReset = () => {
    sound.playError();
    const resetUser = {
      ...INITIAL_USER_STATE,
      hasLoggedIn: !!auth.currentUser,
      email: auth.currentUser?.email || "",
      lastActiveDate: new Date().toISOString().split("T")[0]
    };
    updateAndSyncState(resetUser, DEFAULT_HABITS);
    setActiveCurse(null);
    setCurseWarning(null);
    setConfirmReset(false);
    showToast("Sacred progress turned into sand...");
  };

  // Cheat Code: Instant skip to the next level
  const handleSkipLevel = () => {
    sound.playLevelUp();
    let currentLvl = 1;
    if (user.xp >= 4001) currentLvl = 5;
    else if (user.xp >= 2501) currentLvl = 4;
    else if (user.xp >= 1201) currentLvl = 3;
    else if (user.xp >= 501) currentLvl = 2;

    let targetXp = 501;
    let targetLvl = 2;

    if (currentLvl === 1) {
      targetXp = 501;
      targetLvl = 2;
    } else if (currentLvl === 2) {
      targetXp = 1201;
      targetLvl = 3;
    } else if (currentLvl === 3) {
      targetXp = 2501;
      targetLvl = 4;
    } else if (currentLvl === 4) {
      targetXp = 4001;
      targetLvl = 5;
    } else {
      // Loop or go to next level by incrementing by 1000 XP
      targetXp = user.xp + 1000;
      targetLvl = currentLvl + 1;
    }

    const updatedUser = {
      ...user,
      xp: targetXp,
      levelNum: targetLvl
    };

    updateAndSyncState(updatedUser, habits);
    showToast(`🔮 SWIFT ASCENSION: Transmuted into Tier ${targetLvl} via Secret Cheat!`);
  };

  // Calculate stats values
  const totalCompletedCount = habits.reduce((acc, current) => {
    const datesWithCompletion = Object.keys(current.history).filter(k => current.history[k]);
    return acc + datesWithCompletion.length;
  }, 0);

  const activeLevelProgress = Math.min(((user.xp % 1000) / 1000) * 100, 100);

  // --- RENDERING VIEWS ---

  return (
    <div className={`phone-viewport flex flex-col antialiased ${user.activeTheme === "papyrus" ? "papyrus-theme pb-24" : "scroll-bg pb-24 text-white"}`}>
      
      {/* PERFECT DAY GOLDEN ANKH BANNER OVERLAY */}
      {showPerfectDayAnkh && (
        <div className="absolute inset-x-0 top-1/3 z-50 flex flex-col items-center justify-center p-6 text-center bg-black/90 border-y-2 border-accent rounded-xl shadow-2xl animate-bounce">
          <div className="text-6xl text-accent animate-spin">𓋹</div>
          <h2 className="font-cinzel text-xl text-accent font-extrabold tracking-widest mt-2">
            CHOSEN BY RA!
          </h2>
          <p className="text-xs text-amber-100 font-sans mt-1 max-w-xs leading-relaxed">
            Unbelievable! All 3 sacred pillars fulfilled today. Ra awards you <strong>+75 spendable Crystals</strong>. Your empire flourishes!
          </p>
          <div className="flex gap-1.5 mt-2.5">
            <span className="text-xl">𓃠</span>
            <span className="text-xl">𓆣</span>
            <span className="text-xl">𓂀</span>
          </div>
        </div>
      )}

      {/* TOAST SUCCESS BOX */}
      {toastMessage && (
        <div className="absolute top-20 inset-x-4 z-40 p-3 bg-card-dark border border-primary text-white rounded-xl shadow-lg flex items-center gap-2 animate-gold-glow">
          <Sparkles className="w-4 h-4 text-accent shrink-0" />
          <p className="text-[11px] leading-relaxed font-sans">{toastMessage}</p>
        </div>
      )}

      {/* GLOBAL AI PROCESSING OVERLAY FOR LIST TOGGLES */}
      {appAnalyzing && (
        <div 
          className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#0B0C15]/95 backdrop-blur-md p-6 border-2 border-[#D4A373] rounded-2xl animate-fade-in"
          style={{
            boxShadow: "0 0 35px rgba(248, 237, 98, 0.25)"
          }}
        >
          {/* Posture: Scanning laser effect */}
          {appAnalysisType === "posture" && (
            <div 
              className="absolute left-0 right-0 h-1 opacity-75 shadow-lg pointer-events-none" 
              style={{
                background: "linear-gradient(90deg, transparent, #F05252, transparent)",
                textShadow: "0 0 15px #F05252",
                boxShadow: "0 0 15px #F05252",
                animation: "scanLine 2s infinite ease-in-out",
                top: 0
              }}
            />
          )}

          {/* Meditation: Pulsing Ring waves */}
          {appAnalysisType === "meditation" && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
              <div className="absolute w-48 h-48 rounded-full border border-cyan-500/10 animate-ping opacity-30" style={{ animationDuration: "2.5s" }} />
              <div className="absolute w-64 h-64 rounded-full border border-cyan-400/5 animate-ping opacity-20" style={{ animationDuration: "3.5s" }} />
            </div>
          )}

          <style dangerouslySetInnerHTML={{__html: `
            @keyframes scanLine {
              0% { top: 3%; opacity: 0.3; }
              50% { top: 97%; opacity: 1; }
              100% { top: 3%; opacity: 0.3; }
            }
            @keyframes pulseScale {
              0%, 100% { transform: scale(1); opacity: 0.8; }
              50% { transform: scale(1.05); opacity: 1; }
            }
          `}} />

          {/* Holographic Glowing Progress Oracle Grid */}
          <div className="relative flex items-center justify-center w-24 h-24 mb-5">
            {/* Spinning decorative glyph wheel */}
            <div 
              className="absolute inset-0 border border-dashed border-[#D4A373]/30 rounded-full animate-spin"
              style={{ animationDuration: "12s" }}
            />
            {appAnalysisType === "meditation" && (
              <div 
                className="absolute inset-2 border-2 border-dashed border-[#06B6D4]/30 rounded-full animate-spin"
                style={{ animationDuration: "8s", animationDirection: "reverse" }}
              />
            )}

            {/* Pulsing Concentric SVG Progress Circle */}
            <svg className="absolute w-24 h-24 transform -rotate-90">
              <circle
                cx="48"
                cy="48"
                r="42"
                className="stroke-gray-800"
                strokeWidth="4"
                fill="transparent"
              />
              <circle
                cx="48"
                cy="48"
                r="42"
                className={appAnalysisType === "meditation" ? "stroke-[#06B6D4]" : "stroke-[#F8ED62]"}
                strokeWidth="5"
                fill="transparent"
                strokeDasharray="263.8"
                strokeDashoffset={263.8 - (263.8 * appAnalysisProgress) / 100}
                strokeLinecap="round"
                style={{
                  transition: "stroke-dashoffset 0.04s linear",
                  filter: `drop-shadow(0 0 5px ${appAnalysisType === "meditation" ? "#06B6D4" : "#F8ED62"})`
                }}
              />
            </svg>

            {/* Thematic Hieroglyphic Symbol at Center */}
            <div 
              className={`text-3xl font-semibold select-none z-10 ${appAnalysisType === "meditation" ? "text-cyan-400" : "text-[#F8ED62]"}`}
              style={{
                animation: "pulseScale 1.2s ease-in-out infinite"
              }}
            >
              {appAnalysisType === "posture" ? "𓇚" : "𓇳"}
            </div>
          </div>

          {/* Heading & Dynamic Text Status Messages */}
          <div className="flex flex-col items-center text-center max-w-xs px-2 z-10 w-full">
            <h4 
              className={`font-cinzel text-[13px] font-black tracking-widest uppercase mb-1.5 ${appAnalysisType === "meditation" ? "text-cyan-400" : "text-[#F8ED62]"}`}
              style={{
                textShadow: `0 2px 5px ${appAnalysisType === "meditation" ? "rgba(6, 182, 212, 0.3)" : "rgba(248, 237, 98, 0.3)"}`
              }}
            >
              {appAnalysisType === "posture" ? "Checking spinal alignment..." : "Measuring meditation depth..."}
            </h4>
            
            <p className="text-[11.5px] font-sans text-amber-100/90 font-semibold mb-3 tracking-wide h-6 overflow-hidden">
              {appAnalysisType === "posture" ? "AI is analyzing your posture..." : "AI is analyzing your voice for calmness..."}
            </p>

            {/* Simulated live soundwave visualization lines for Meditation */}
            {appAnalysisType === "meditation" && (
              <div className="flex items-end justify-center gap-1 h-6 mb-3">
                <div className="w-[3px] h-3 bg-cyan-400 rounded-full animate-pulse" style={{ animationDelay: "0.1s" }} />
                <div className="w-[3px] h-5 bg-cyan-500 rounded-full animate-pulse" style={{ animationDelay: "0.3s" }} />
                <div className="w-[3px] h-4 bg-cyan-400 rounded-full animate-pulse" style={{ animationDelay: "0.5s" }} />
                <div className="w-[3px] h-2 bg-cyan-500 rounded-full animate-pulse" style={{ animationDelay: "0.2s" }} />
                <div className="w-[3px] h-5 bg-cyan-400 rounded-full animate-pulse" style={{ animationDelay: "0.4s" }} />
              </div>
            )}

            {/* Glowing Digital Computing Bar */}
            <div className="w-40 h-2 bg-gray-900 border border-[#D4A373]/20 rounded-full overflow-hidden mb-3.5 p-0.5">
              <div 
                className={`h-full rounded-full bg-gradient-to-r ${appAnalysisType === "meditation" ? "from-cyan-600 to-cyan-400" : "from-[#D4A373] to-[#F8ED62]"}`}
                style={{
                  width: `${appAnalysisProgress}%`,
                  transition: "width 0.05s linear",
                  boxShadow: `0 0 8px ${appAnalysisType === "meditation" ? "#06B6D4" : "#F8ED62"}`
                }}
              />
            </div>

            {/* Dynamic Status Metric */}
            <div className={`font-mono text-[10.5px] font-black tracking-widest bg-black/70 border px-3.5 py-1 rounded-md mb-2 ${appAnalysisType === "meditation" ? "text-cyan-400 border-cyan-500/30" : "text-[#F8ED62] border-[#D4A373]/30"}`}>
              {Math.round(appAnalysisProgress)}% {appAnalysisType === "posture" ? "SPINAL MATRICES COMPUTED" : "RESONANCE COMPLETED"}
            </div>

            {/* Mystical custom guidelines below */}
            <p className="text-[8.5px] text-gray-400 font-mono italic leading-relaxed uppercase tracking-wider">
              {appAnalysisType === "posture" && "𓂀 Scanning spinal obelisk rectitude with Horus sensors..."}
              {appAnalysisType === "meditation" && "𓂀 Tuning voice frequency harmonics to Ra's golden resonance..."}
            </p>
          </div>
        </div>
      )}

      {/* --- NOT LOGGED IN AUTH SELECTOR --- */}
      {!user.hasLoggedIn ? (
        <div className="flex-1 flex flex-col justify-center px-6 py-10 bg-bg-dark scroll-bg text-white">
          <div className="text-center mb-8 flex flex-col items-center gap-2">
            <span className="text-5xl animate-float">𓋹</span>
            <h1 className="font-cinzel text-2xl font-black tracking-widest mt-2 text-primary">
              KHEMETQUEST
            </h1>
            <p className="text-[10.5px] tracking-widest text-accent font-mono mt-0.5">
              RISE OF THE PHARAOH
            </p>
            <div className="w-24 h-[1.5px] bg-[#D4A373]/50 mt-2" />
          </div>

          <div className="space-y-5 bg-card-dark p-6 rounded-2xl border border-primary/30 shadow-xl">
            <h2 className="font-cinzel text-center text-sm font-bold text-amber-100">
              Awaken Your Inner King
            </h2>
            <p className="text-[11px] text-gray-400 text-center leading-relaxed">
              Step into the sacred halls of discipline and ascend through the Hieroglyphic Tiers.
              Your XP offerings, crystals, and streaks will be securely synchronized using your Google Account.
            </p>

            <button
              onClick={handleGoogleSignIn}
              disabled={isSigniningIn}
              className="w-full bg-primary text-bg-dark border border-white/10 font-cinzel text-xs font-bold py-2.5 px-4 rounded-xl active:scale-95 duration-100 cursor-pointer flex justify-center items-center gap-2 mt-4"
            >
              {isSigniningIn ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-bg-dark border-t-transparent rounded-full animate-spin" />
                  CONNECTING TO TEMPLE...
                </>
              ) : (
                <>
                  <span className="text-sm font-bold">𓋹</span>
                  AUTHENTICATE WITH GOOGLE
                </>
              )}
            </button>
          </div>

          <div className="text-center mt-6 text-[9.5px] text-gray-500 max-w-xs mx-auto">
            By authenticating, your XP, custom skins, and habit historic achievements are saved in our Firebase Firestore database instance.
          </div>
        </div>
      ) : (
        /* --- CORE APPLICATION VIEWS (LOGGED IN) --- */
        <>
          {/* HEADER (Sticky/Pinned to top) */}
          <div className="p-4 border-b bg-[#1A1A2E]/95 border-[#D4A373]/30 sticky top-0 z-30 flex flex-col gap-2.5 shadow-[0_4px_15px_rgba(0,0,0,0.5)]">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <span className="text-xl text-[#F8ED62] animate-pulse">𓆗</span>
                <div>
                  <h1 className="font-cinzel text-[15px] font-black tracking-widest text-[#F8ED62] flex items-center gap-1.5" style={{
                    textShadow: "0 2px 4px rgba(248, 237, 98, 0.45)"
                  }}>
                    KHEMETQUEST
                    {user.hasEyeOfHorusBadge && (
                      <span className="text-amber-300 animate-pulse text-[13px]" title="Eye of Horus Badge">𓂀</span>
                    )}
                  </h1>
                  <span className="text-[8.5px] text-[#D4A373] font-mono block uppercase tracking-wider">
                    LVL {user.levelNum} • {user.email || "pharaoh@khemetquest.com"}
                  </span>
                </div>
              </div>

              {/* Sun Disk of Ra right-side ornament + inventory stats */}
              <div className="flex items-center gap-2">
                <span className="text-base text-red-500 animate-spin-slow cursor-help" title="Sun Disk of Ra">𓇳</span>
                <div className="flex items-center gap-3 bg-[#0D0E1A] p-1.5 px-3 rounded-lg border border-[#D4A373]/50">
                  <div className="flex items-center gap-1">
                    <span className="text-[#F8ED62] font-semibold text-xs">𓇓</span>
                    <span className="text-amber-100 font-mono text-[10px] font-bold">{user.xp} XP</span>
                  </div>
                  <div className="w-[1px] h-3 bg-[#D4A373]/30" />
                  <div className="flex items-center gap-1">
                    <span className="text-cyan-400 font-mono text-[11px] font-bold">𓋹</span>
                    <span className="text-[#F1F5F9] font-mono text-[10px] font-bold text-accent">
                      {user.crystals}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* XP PROGRESS FILL */}
            <div className="mt-1 relative px-1">
              <div className="flex justify-between items-center mb-1 text-[9.5px] text-[#D4A373] font-mono uppercase tracking-widest">
                <span>SCRIBE TIERS</span>
                <div className="cartouche py-0 px-1.5 border border-[#F8ED62]/75 text-[9px] text-[#F8ED62] font-semibold bg-[#1A1A2E]/90 flex items-center gap-1">
                  <span>𓂀</span>
                  <span>{Math.round(activeLevelProgress)}% TO ASCENSION</span>
                </div>
              </div>

              <div className="h-4.5 bg-[#0D0E1A] rounded-full overflow-hidden border border-[#D4A373]/70 relative flex items-center" style={{
                boxShadow: "inset 0 2px 5px rgba(0,0,0,0.8)"
              }}>
                {/* Underlaid faint hieroglyphic text patterns */}
                <div className="absolute inset-0 flex items-center justify-around text-[#D4A373]/20 select-none pointer-events-none text-[8px] font-serif">
                  <span>𓋹</span><span>𓂀</span><span>𓆣</span><span>𓇳</span><span>𓃠</span><span>𓆗</span><span>𓅓</span>
                </div>

                {/* Progress bar fill with moving striped column pattern */}
                <div
                  className="h-full bg-gradient-to-r from-[#D4A373] via-[#F8ED62] to-[#D4A373] transition-all duration-500 rounded-full cursor-help"
                  style={{ 
                    width: `${activeLevelProgress}%`,
                    backgroundImage: 'repeating-linear-gradient(45deg, rgba(30,58,138,0.2) 0px, rgba(30,58,138,0.2) 5px, transparent 5px, transparent 10px)'
                  }}
                  title={`${user.xp % 1000}/1000 XP Openings Completed`}
                />

                {/* Overlaid Scarab Indicator node that moves with width percentage */}
                <div 
                  className="absolute animate-bounce"
                  style={{ 
                    left: `calc(${activeLevelProgress}% - 8px)`,
                    transition: "left 0.5s ease-out"
                  }}
                >
                  <span className="text-sm cursor-grab active:cursor-grabbing text-[#F8ED62] bg-[#1A1A2E] rounded-full px-1 py-0.5 border border-[#F8ED62]" style={{
                    filter: "drop-shadow(0 2px 4px rgba(0, 0, 0, 0.5))"
                  }}>𓆣</span>
                </div>
              </div>
            </div>

            {/* Anubis Double XP Countdowns */}
            {user.isAnubisBoostActive && (
              <div className="bg-primary/10 border border-primary/40 p-1.5 rounded-lg flex justify-between items-center">
                <span className="text-[9px] font-mono text-primary flex items-center gap-1">
                  <Zap className="w-3 h-3 text-accent animate-bounce" />
                  ANUBIS DOUBLE XP OFFERINGS ENABLED
                </span>
                <span className="text-[9.5px] font-mono text-gray-300">Active</span>
              </div>
            )}
          </div>

          {/* ACTIVE CONTENT VIEW WINDOW */}
          <div className="flex-1 p-5 overflow-y-auto pb-4 flex flex-col gap-4">
            
            {/* VIEW 1: HOME / THE ARENA (Includes Boss fight, Checklist summary, Reset timers) */}
            {activeTab === "arena" && (
              <div className="flex flex-col gap-4">
                
                {/* Visual Boss/Enemy Arena */}
                <EnemyViewer
                  xp={user.xp}
                  habitsCompletedTodayCount={habits.filter((h) => h.completedToday).length}
                  totalHabitsCount={habits.length}
                  hasMissedHabitsYesterday={activeCurse !== null}
                />

                {/* Warning Curse Alert Banner */}
                {curseWarning && (
                  <div className="p-3 rounded-xl bg-red-950/60 border border-red-800 flex items-start gap-2 animate-pulse mt-1">
                    <CircleAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-cinzel font-bold text-red-200 uppercase">ACTIVE TOMB CURSE:</h4>
                      <p className="text-[10px] text-gray-300 font-sans leading-relaxed mt-0.5">{curseWarning}</p>
                    </div>
                  </div>
                )}

                {/* App Reset Counter Indicator Panel */}
                <div className="flex justify-between items-center bg-[#1A1A2E]/95 p-3 rounded-xl border border-[#D4A373]/30 shadow-md">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#D4A373]" />
                    <span className="text-[10.5px] text-amber-100/70 font-cinzel font-bold tracking-wide">Scribe Daily Reset:</span>
                  </div>
                  <span className="text-[11px] font-mono text-[#F8ED62] font-black">{timeUntilReset}</span>
                </div>

                {/* Avatar Chamber showcase */}
                <div className="flex flex-col gap-2">
                  <h3 className="font-cinzel text-xs font-bold tracking-widest text-[#D4A373] mt-1">
                    𓋹 AVATAR CHAMBER
                  </h3>
                  <div className="grid grid-cols-5 gap-3 bg-[#1A1A2E]/95 p-4 rounded-xl border border-[#D4A373]/40 items-center shadow-lg relative overflow-hidden" style={{
                    backgroundImage: "linear-gradient(rgba(30, 58, 138, 0.1) 1px, transparent 1px)"
                  }}>
                    <div className="col-span-3">
                      <h4 className="font-cinzel text-[11px] font-black text-[#F8ED62] flex items-center gap-1.5">
                        <Crown className="w-3 h-3 text-[#F8ED62]" />
                        Ascended Pharaoh Aura
                      </h4>
                      <p className="text-[9.5px] text-amber-100/70 leading-relaxed mt-1 font-medium">
                        Mastering the three sacred pillars shapes your divine form. Currently discovered {user.unlockedSkins.length} legendary transmutations.
                      </p>
                    </div>
                    <div className="col-span-2">
                      <AvatarViewer 
                        xp={user.xp} 
                        activeCosmetic={user.activeCosmetic} 
                        battleStance={false} 
                        hasSphinxPet={user.unlockedSkins.includes("mini_sphinx_pet")}
                      />
                    </div>
                  </div>
                </div>

                {/* Quick Interactive Sandboxes for Conditions */}
                <div className="bg-[#1A1A2E]/95 p-4 rounded-xl border border-[#D4A373]/40 flex flex-col gap-2 shadow-lg relative">
                  <h4 className="font-cinzel text-[11px] font-bold text-[#F8ED62] tracking-wider uppercase">Demo Scribe conditions</h4>
                  <p className="text-[9.5px] text-amber-100/75 leading-relaxed font-medium">
                    Toggle daily requirements to demonstrate specific bonus reward structures instantly!
                  </p>
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    <button
                      onClick={() => setIsMorningSelection(!isMorningSelection)}
                      className={`p-2 text-[9px] font-cinzel font-black tracking-wider rounded border flex flex-col items-center gap-0.5 transition-all ${
                        isMorningSelection ? "bg-[#1E3A8A] border-[#F8ED62] text-[#F8ED62] shadow-[0_0_10px_rgba(248,237,98,0.2)]" : "bg-[#0D0E1A] border-[#D4A373]/30 text-amber-100/50"
                      }`}
                    >
                      <span>Morning Scribe</span>
                      <span className="text-[8px] font-mono">{isMorningSelection ? "✓ BEFORE 9:00 AM" : "✗ AFTER 9:00 AM"}</span>
                    </button>
                    <button
                      onClick={() => setNoDistractionsSkills(!noDistractionsSkills)}
                      className={`p-2 text-[9px] font-cinzel font-black tracking-wider rounded border flex flex-col items-center gap-0.5 transition-all ${
                        noDistractionsSkills ? "bg-[#1E3A8A] border-[#F8ED62] text-[#F8ED62] shadow-[0_0_10px_rgba(248,237,98,0.2)]" : "bg-[#0D0E1A] border-[#D4A373]/30 text-amber-100/50"
                      }`}
                    >
                      <span>Discipline Filter</span>
                      <span className="text-[8px] font-mono">{noDistractionsSkills ? "✓ PHONE HIDDEN" : "✗ PHONE TOUCHED"}</span>
                    </button>
                  </div>
                </div>

                {/* Redirection to Habit List */}
                <button
                  onClick={() => {
                    sound.playClick();
                    setActiveTab("habits");
                  }}
                  className="w-full bg-[#1A1A2E] hover:bg-[#1E3A8A]/40 border-2 border-[#D4A373] py-2.5 rounded-xl font-cinzel text-xs text-amber-100 font-bold tracking-wider active:scale-95 duration-100 flex items-center justify-center gap-2 mt-1 shadow-md"
                >
                  <BookOpen className="w-4 h-4 text-[#F8ED62]" />
                  OPEN SACRED BOOK OF DISCIPLINE
                  <ChevronRight className="w-3.5 h-3.5 text-[#F8ED62]" />
                </button>
              </div>
            )}

            {/* VIEW 2: BOOK OF THE DEAD (HABIT CHECKLIST) */}
            {activeTab === "habits" && (
              <div className="flex flex-col gap-4">
                <div className="flex justify-between items-center border-b border-primary/20 pb-2">
                  <h3 className="font-cinzel text-xs font-bold tracking-widest text-primary">
                    THE THREE SACRED HABIT PILLARS
                  </h3>
                  <span className="text-[10px] text-gray-400 font-mono">Daily Checklist</span>
                </div>

                <div className="flex flex-col gap-3">
                  {habits.map((habit) => {
                    const iconColor =
                      habit.category === "Health"
                        ? "text-red-400"
                        : "text-amber-400";
                    
                    const isCompleted = habit.completedToday;

                    return (
                      <div
                        key={habit.id}
                        className={`rounded-xl p-4 transition-all relative overflow-hidden bg-[#1A1A2E]/95 my-1`}
                        style={{
                          borderLeft: isCompleted ? '5px solid #10B981' : '5px solid #D4A373',
                          borderTop: isCompleted ? '1px solid #10B981/40' : '1px solid #D4A373/30',
                          borderRight: isCompleted ? '1px solid #10B981/40' : '1px solid #D4A373/30',
                          borderBottom: isCompleted ? '1px solid #10B981/40' : '1px solid #D4A373/30',
                          boxShadow: "0 4px 15px rgba(0,0,0,0.5)"
                        }}
                      >
                        {/* Gold ankh icon at top right corner */}
                        <div className="absolute top-3 right-3 text-[11px] font-bold text-[#F8ED62] select-none opacity-80">
                          ☥
                        </div>

                        {/* Egyptian bottom columns striped pattern */}
                        <div className="absolute bottom-0 left-0 right-0 h-[3px] opacity-75" style={{
                          backgroundImage: 'repeating-linear-gradient(90deg, #F8ED62, #F8ED62 8px, #D4A373 8px, #D4A373 16px)'
                        }} />

                        <div className="flex justify-between items-start gap-3 relative z-10 pb-2">
                          <div className="flex gap-2">
                            <span className={`text-xl mt-0.5 ${iconColor}`}>
                              {habit.category === "Health" ? "𓇚" : habit.category === "Mind" ? "𓇳" : "𓆃"}
                            </span>
                            <div>
                              <h4 className={`text-xs font-semibold ${isCompleted ? "line-through text-gray-400/70" : "text-white"}`}>
                                {habit.name}
                              </h4>
                              
                              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                                <span className="bg-bg-dark border border-primary/10 text-[8px] font-mono px-1.5 py-0.5 rounded text-gray-400 uppercase">
                                  {habit.category}
                                </span>
                                <span className="bg-amber-950 border border-amber-900 text-[8px] font-mono px-1.5 py-0.5 rounded text-accent">
                                  +{habit.xpReward} XP
                                </span>
                                <span className="bg-bg-dark border border-primary/10 text-[8.5px] font-mono px-1.5 py-0.5 rounded text-gray-400">
                                  🔥 {habit.streak} Streak
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Instant click checkmark box */}
                          <button
                            onClick={() => toggleHabit(habit.id)}
                            className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center transition-all ${
                              isCompleted
                                ? "bg-emerald-500/20 border-emerald-500 text-emerald-400"
                                : "border-primary/50 hover:border-primary text-transparent"
                            }`}
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Special reward condition indicator bar */}
                        <div className="mt-3 bg-bg-dark/60 p-2 rounded-lg border border-primary/10 flex justify-between items-center text-[9px] font-mono text-gray-400">
                          <span>Condition Rule: {habit.specialCondition}</span>
                          <span className={isCompleted && activeCurse !== "scramble" ? "text-emerald-400 font-bold" : "text-gray-550"}>
                            {habit.id === "habit_health" && isMorningSelection ? `Eligible (+$5 Crystals)` : ""}
                            {habit.id === "habit_mind" && habit.streak >= 7 ? `Eligible (+$15 Crystals)` : ""}
                            {habit.id === "habit_skills" && noDistractionsSkills ? `Eligible (+$25 Crystals)` : ""}
                            {(!isMorningSelection && habit.id === "habit_health") || (habit.id === "habit_mind" && habit.streak < 7) || (habit.id === "habit_skills" && !noDistractionsSkills) ? "No Bonus today" : ""}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* AI Habits Verification Checkers container */}
                <AIHabitCheckers
                  onVerifyPosture={handleAIVerifyPosture}
                  onVerifyMeditation={handleAIVerifyMeditation}
                  onVerifyFocus={handleAIVerifyFocus}
                  postureVerified={user.aiFeatureStates.postureVerified}
                  meditationVerified={user.aiFeatureStates.meditationVerified}
                  focusVerified={user.aiFeatureStates.focusVerified}
                />
              </div>
            )}

            {/* VIEW 3: THE TREASURY (SHOP) */}
            {activeTab === "shop" && (
              <div className="flex flex-col gap-4">
                <div className="flex justify-between items-center border-b border-primary/20 pb-2">
                  <h3 className="font-cinzel text-xs font-bold tracking-widest text-primary">
                    THE DIVINE TREASURY
                  </h3>
                  <span className="text-[10px] text-gray-400 font-mono">Sacred Artifacts</span>
                </div>

                <div className="bg-card-dark p-4 rounded-2xl border border-primary/45 flex justify-between items-center gap-2">
                  <div>
                    <h4 className="font-cinzel text-xs font-bold text-amber-100 uppercase">Spendable Crystals</h4>
                    <p className="text-[10px] text-gray-400 leading-relaxed mt-0.5">
                      Earned upon satisfying special conditions of the three sacred pillars.
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 bg-bg-dark px-3.5 py-1.5 rounded-xl border border-primary/30">
                    <span className="text-xl">𓆃</span>
                    <span className="font-mono text-accent font-black text-sm">{user.crystals}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  {SHOP_ITEMS.map((item) => {
                    const isUnlocked = user.unlockedSkins.includes(item.id);
                    const canAfford = user.crystals >= item.cost;

                    return (
                      <div
                        key={item.id}
                        className="papyrus-scroll p-4 flex flex-col gap-2 my-1 relative overflow-visible rounded-md transition-transform hover:-translate-y-0.5 duration-200"
                      >
                        {/* Papyrus curled scroll accents on the margins */}
                        <div className="papyrus-curl-left" />
                        <div className="papyrus-curl-right" />

                        <div className="flex justify-between items-start gap-4 relative z-10">
                          <div className="flex gap-2.5">
                            <span className="text-2xl mt-0.5 filter drop-shadow-md">
                              {item.category === "theme" ? "📜" : item.category === "utility" ? "🧪" : "👑"}
                            </span>
                            <div>
                              <h4 className="text-[12px] font-bold text-[#2F1E0A] flex items-center gap-1 font-cinzel">
                                {item.name}
                                {isUnlocked && (
                                  <span className="text-[7.5px] font-mono bg-[#1E3A8A]/90 text-white px-1 py-0.5 border border-[#F8ED62] rounded">
                                    MUTATED
                                  </span>
                                )}
                              </h4>
                              <p className="text-[10px] text-[#4A3728] leading-relaxed mt-1 font-sans font-medium">
                                {item.description}
                              </p>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="text-xs font-mono font-black text-[#1E3A8A] bg-[#F8ED62]/70 px-1.5 py-0.5 rounded border border-[#D4A373] block shadow-sm">
                              𓆃 {item.cost}
                            </span>
                            
                            {!isUnlocked ? (
                              <button
                                onClick={() => purchaseItem(item)}
                                disabled={!canAfford}
                                className={`mt-2.5 px-3 py-1.5 text-[9px] font-cinzel font-black uppercase rounded border transition-all ${
                                  canAfford
                                    ? "bg-[#1E3A8A] text-[#FDE68A] border-[#F8ED62] hover:bg-[#1E3A8A]/80 cursor-pointer active:scale-95 duration-100 shadow-sm"
                                    : "bg-stone-300 text-stone-500 border-stone-400 cursor-not-allowed opacity-50"
                                }`}
                              >
                                Buy 𓆣
                              </button>
                            ) : (
                              item.category === "cosmetic" && (
                                <button
                                  onClick={() => equipCosmetic(user.activeCosmetic === item.id ? null : item.id)}
                                  className={`mt-2.5 px-2.5 py-1.5 text-[9px] font-cinzel font-black uppercase rounded border transition-all active:scale-95 duration-100 ${
                                    user.activeCosmetic === item.id
                                      ? "bg-[#10B981] text-white border-[#FDE68A] shadow"
                                      : "bg-[#1E3A8A] text-[#FDE68A] border-[#D4A373] hover:bg-[#1C337A]"
                                  }`}
                                >
                                  {user.activeCosmetic === item.id ? "ACTIVE" : "EQUIP"}
                                </button>
                              )
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* VIEW 4: STATS, CHARTS & COGNITIVE 30-DAY PYRAMID GRID */}
            {activeTab === "stats" && (
              <div className="flex flex-col gap-4">
                <div className="flex justify-between items-center border-b border-primary/20 pb-2">
                  <h3 className="font-cinzel text-xs font-bold tracking-widest text-primary">
                    TEMPLE ASCENSION LOG
                  </h3>
                  <span className="text-[10px] text-gray-400 font-mono">Telemetry metrics</span>
                </div>

                {/* Grid analytics overview boxes */}
                <div className="grid grid-cols-2 gap-3.5 relative z-10">
                  <div className="stone-tablet p-3.5 flex flex-col justify-between" style={{
                    border: "1px solid #D4A373",
                    boxShadow: "0 4px 15px rgba(0,0,0,0.6)"
                  }}>
                    <span className="text-[9px] font-cinzel text-[#D4A373] uppercase tracking-wider">Perfect Days Row</span>
                    <div className="flex flex-col gap-1 mt-1.5 break-words">
                      <span className="text-xl font-cinzel font-black text-accent flex items-center gap-1">
                        𓇳 {user.perfectDaysCount}
                      </span>
                      {user.perfectDaysCount > 0 ? (
                        <div className="flex flex-wrap gap-0.5 mt-1 max-h-8 overflow-y-auto">
                          {Array.from({ length: Math.min(6, user.perfectDaysCount) }).map((_, i) => (
                            <span key={i} className="text-xs text-accent animate-pulse" title="Divine Sun Disk of Ra">𓇳</span>
                          ))}
                          {user.perfectDaysCount > 6 && <span className="text-[8.5px] text-[#D4A373]/80 font-mono">+{(user.perfectDaysCount - 6)}</span>}
                        </div>
                      ) : (
                        <span className="text-[8px] text-[#D4A373]/60 italic font-sans">No sun disks earned</span>
                      )}
                    </div>
                  </div>
                  <div className="stone-tablet p-3.5 flex flex-col justify-between" style={{
                    border: "1px solid #D4A373",
                    boxShadow: "0 4px 15px rgba(0,0,0,0.6)"
                  }}>
                    <span className="text-[9px] font-cinzel text-[#D4A373] uppercase tracking-wider">Lighthouse Honor</span>
                    <div className="mt-1.5 flex flex-col gap-0.5">
                      <span className="text-lg font-cinzel font-black text-[#F8ED62] tracking-widest leading-none">
                        TIER {user.levelNum}
                      </span>
                      <span className="text-[8.5px] font-sans text-amber-100/70 italic mt-1 leading-none">
                        "Eye of Horus is online"
                      </span>
                    </div>
                  </div>
                </div>

                {/* 7-day Simple ASCII tracking bar chart */}
                <div className="bg-[#1A1A2E]/95 p-4 rounded-xl border border-[#D4A373]/40 shadow-xl relative overflow-hidden" style={{
                  border: "1px solid #D4A373",
                  boxShadow: "0 0 0 1px #F8ED62, 0 0 0 3px #1E3A8A"
                }}>
                  <div className="absolute inset-0 opacity-5 pointer-events-none select-none text-[20px] font-serif leading-none p-2 overflow-hidden w-full break-normal text-amber-200">
                    𓂀 𓂀 𓂀 𓂀 𓂀 𓂀 𓂀 𓂀 𓂀 𓂀 𓂀 𓂀 𓂀 𓂀
                  </div>
                  <h4 className="font-cinzel text-[11px] text-[#F8ED62] font-black tracking-widest mb-4 uppercase flex items-center gap-1.5 relative z-10">
                    <span>𓂀</span>
                    Ascended Daily XP Offerings
                  </h4>
                  <div className="flex justify-between items-end gap-2.5 h-28 px-1 pt-4 relative z-10">
                    {[
                      { l: "Mon", val: 30 },
                      { l: "Tue", val: 55 },
                      { l: "Wed", val: 80 },
                      { l: "Thu", val: 40 },
                      { l: "Fri", val: 95 },
                      { l: "Sat", val: 120 },
                      { l: "Sun", val: user.xp % 150 + 20 }
                    ].map((d, index) => {
                      const cappedPercent = Math.min(100, Math.max(15, d.val));
                      return (
                        <div key={index} className="flex-1 flex flex-col items-center gap-1.5">
                          <div className="w-full bg-[#0D0E1A] rounded border border-[#D4A373]/30 h-16 relative flex items-end justify-center select-none overflow-visible">
                            {/* Eye of Horus 𓂀 sitting on top of each XP bar */}
                            <div className="absolute -top-4 text-[9px] text-accent animate-pulse font-serif font-black">
                              𓂀
                            </div>
                            <div
                              className="w-full bg-gradient-to-t from-[#D4A373] to-[#F8ED62] transition-all duration-700"
                              style={{ 
                                height: `${cappedPercent}%`,
                                backgroundImage: 'repeating-linear-gradient(0deg, rgba(30,58,138,0.2) 0px, rgba(30,58,138,0.2) 4px, transparent 4px, transparent 8px)'
                              }}
                            />
                          </div>
                          <span className="text-[8.5px] font-cinzel text-amber-100 font-bold uppercase tracking-wider">{d.l}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* ASCENSION 30-DAY QUEST PYRAMID GRID */}
                <div className="bg-card-dark p-4 rounded-2xl border border-primary/20">
                  <div className="text-center mb-3">
                    <h4 className="font-cinzel text-xs text-accent font-black tracking-widest uppercase">
                      The Great Pyramid Ascension
                    </h4>
                    <p className="text-[9px] text-gray-400 leading-relaxed max-w-xs mx-auto mt-0.5">
                      30 Sacred steps of stone to awakening. Fill every level block with Golden Ankh icons.
                    </p>
                  </div>
                  {/* Pyramidal Grid display block */}
                  <div className="flex flex-col gap-1 items-center bg-bg-dark p-3 rounded-xl border border-primary/20">
                    {[
                      { row: 1, range: [1, 2, 3] },                // Top Peak (Tier 4)
                      { row: 2, range: [4, 5, 6, 7, 8, 9] },       // Middle-top (Tier 3)
                      { row: 3, range: [10, 11, 12, 13, 14, 15, 16, 17, 18] }, // Middle-base (Tier 2)
                      { row: 4, range: Array.from({ length: 12 }, (_, i) => i + 19) }, // Wide Foundation (Tier 1)
                    ].map((rowObj, rIdx) => (
                      <div key={rIdx} className="flex gap-1 justify-center flex-wrap">
                        {rowObj.range.map((dayNum) => {
                          const isComplete = dayNum <= user.perfectDaysCount;
                          const isCurrent = dayNum === user.perfectDaysCount + 1;
                          return (
                            <div
                              key={dayNum}
                              title={`Quest Journey Day ${dayNum}`}
                              className={`w-6 h-6 rounded flex items-center justify-center font-mono text-[8px] border transition-all ${
                                isComplete
                                  ? "bg-gradient-to-br from-amber-500 to-accent text-bg-dark border-accent shadow shadow-amber-500/50"
                                  : isCurrent
                                  ? "bg-amber-950/50 text-accent border-accent animate-pulse"
                                  : "bg-card-dark border-primary/10 text-gray-550"
                              }`}
                            >
                              {isComplete ? "𓋹" : dayNum}
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-gray-400 mt-2 font-mono px-1">
                    <span>Base: Granite initiation</span>
                    <span>Apex: Chosen of Ra</span>
                  </div>
                </div>

              </div>
            )}

            {/* VIEW 5: SETTINGS */}
            {activeTab === "settings" && (
              <div className="flex flex-col gap-4">
                <div className="flex justify-between items-center border-b border-primary/20 pb-2">
                  <h3 className="font-cinzel text-xs font-bold tracking-widest text-primary">
                    TEMPLE CONTROLS
                  </h3>
                  <span className="text-[10px] text-gray-400 font-mono">Settings</span>
                </div>

                <div className="flex flex-col gap-3">
                  
                  {/* Account Profile info */}
                  <div className="bg-card-dark p-4 rounded-2xl border border-primary/20 flex flex-col gap-2">
                    <h4 className="font-cinzel text-xs text-amber-100 font-bold animate-pulse">Pharaoh Signature</h4>
                    <div className="flex items-center gap-3 mt-1.5">
                      <div className="w-10 h-10 rounded-full bg-bg-dark border border-primary/40 flex items-center justify-center text-xl">
                        𓋹
                      </div>
                      <div>
                        <span className="text-xs font-mono font-bold block text-accent">Pharaoh Client Session</span>
                        <span className="text-[10px] text-gray-400 block">{user.email || "Offline guest"}</span>
                      </div>
                    </div>
                    <button
                      onClick={handleSignOut}
                      className="mt-3 w-full bg-bg-dark border border-red-900/40 text-red-400 hover:bg-red-950/20 py-1.5 text-xs font-mono font-bold rounded-xl active:scale-95 duration-100 flex items-center justify-center gap-1.5"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      SIGN OUT FROM PROFILE
                    </button>
                  </div>

                  {/* App info panel */}
                  <div className="bg-card-dark p-3.5 rounded-2xl border border-primary/20 flex flex-col gap-2">
                    <h4 className="font-cinzel text-xs text-gray-300 font-bold">Chronicles of Nile</h4>
                    <p className="text-[10px] text-gray-400 leading-relaxed">
                      KhemetQuest is a 30-day gamified mental ascension tool combining camera posture sensors and voice frequency resonators. Deep within every seeker lies an empire.
                    </p>
                    <div className="text-[9px] text-primary font-mono mt-1">
                      System Version: 1.2.0 • Antigravity Build
                    </div>
                  </div>

                  {/* Hard reset with warning button */}
                  <div className="bg-red-950/10 hover:bg-red-950/20 border border-red-900/20 p-4 rounded-2xl flex flex-col gap-2 transition-all mt-4">
                    <h4 className="font-cinzel text-xs font-bold text-red-400 flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4 text-red-500" />
                      DANGEROUS TOMB OVERWRITE
                    </h4>
                    <p className="text-[10px] text-red-200/60 leading-relaxed">
                      Wipes all your streak files, collected crystals, and item transmutations instantly from the browser cache database.
                    </p>
                    {!confirmReset ? (
                      <button
                        onClick={() => {
                          sound.playClick();
                          setConfirmReset(true);
                        }}
                        className="bg-red-950/50 hover:bg-red-900/20 border border-red-800 text-red-400 font-mono text-[10.5px] py-1.5 rounded-xl font-bold cursor-pointer transition-all mt-2 active:scale-95 duration-100"
                      >
                        ERASE PROGRESS FOREVER
                      </button>
                    ) : (
                      <div className="flex flex-col gap-1.5 mt-2">
                        <p className="text-[9.5px] text-[#F8ED62] font-semibold text-center uppercase tracking-widest animate-pulse">
                          ⚠️ ARE YOU ABSOLUTELY SURE? THIS CANNOT BE UNDONE!
                        </p>
                        <div className="grid grid-cols-2 gap-2 mt-1">
                          <button
                            onClick={handleFullReset}
                            className="bg-red-600 hover:bg-red-700 text-white font-mono text-[9px] py-1.5 rounded-lg font-black cursor-pointer uppercase transition-all active:scale-95 text-center border border-red-500 shadow-[0_0_12px_rgba(239,68,68,0.5)]"
                          >
                            YES, WIPE ALL PROGRESS
                          </button>
                          <button
                            onClick={() => {
                              sound.playClick();
                              setConfirmReset(false);
                            }}
                            className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-mono text-[9px] py-1.5 rounded-lg font-bold cursor-pointer uppercase transition-all active:scale-95 text-center border border-zinc-600"
                          >
                            NO, PROTECT TOMB
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                </div>
              </div>
            )}

          </div>

          {/* BOTTOM NAVIGATION BAR (Sticky/Pinned to bottom) */}
          <div className="fixed bottom-0 left-1/2 -translate-x-1/2 max-w-[480px] w-full z-30 pb-safe-padding flex flex-col border-t-2 border-[#D4A373] bg-[#1E3A8A] shadow-[0_-4px_20px_rgba(0,0,0,0.8)]">
            
            {/* Secret Swift Ascension Cheat Ribbon */}
            <div className="bg-[#090A15]/95 px-3 py-1.5 flex items-center justify-between border-b border-[#D4A373]/20">
              <div className="flex items-center gap-1.5">
                <span className="text-xs animate-pulse text-[#F8ED62]">🔮</span>
                <span className="text-[9px] font-cinzel font-bold text-amber-100/70 tracking-widest uppercase">Sacred Realm Ritual:</span>
              </div>
              <button
                onClick={handleSkipLevel}
                className="bg-amber-950/40 hover:bg-[#1E3A8A]/50 border border-[#F8ED62] rounded px-2 py-0.5 text-[8.5px] font-cinzel font-black tracking-widest text-[#F8ED62] active:scale-95 duration-100 uppercase flex items-center gap-1 cursor-pointer shadow-[0_0_8px_rgba(248,237,98,0.35)] animate-pulse"
              >
                <span>𓆣 SKIP LEVEL CHEAT</span>
              </button>
            </div>

            <div className="grid grid-cols-5 w-full py-2 bg-[#0D0E1A]/95 shadow-inner">
              
              <button
                onClick={() => {
                  sound.playClick();
                  setActiveTab("arena");
                }}
                className={`flex flex-col items-center justify-center p-1 cursor-pointer transition-all active:scale-95 duration-100 relative ${
                  activeTab === "arena" ? "text-[#F8ED62] filter drop-shadow-[0_0_6px_rgba(248,237,98,0.5)]" : "text-amber-100/40 hover:text-white"
                }`}
              >
                {activeTab === "arena" && (
                  <span className="absolute -top-1.5 text-[8px] font-bold text-[#F8ED62] animate-bounce">☥</span>
                )}
                <div className={`flex flex-col items-center justify-center py-1 px-3 rounded-full border ${
                  activeTab === "arena" ? "border-[#F8ED62] bg-[#1E3A8A]/60" : "border-transparent"
                }`}>
                  <span className="text-base mb-0.5">𓋹</span>
                  <span className="text-[8px] font-cinzel font-black tracking-widest leading-none">Arena</span>
                </div>
              </button>

              <button
                onClick={() => {
                  sound.playClick();
                  setActiveTab("habits");
                }}
                className={`flex flex-col items-center justify-center p-1 cursor-pointer transition-all active:scale-95 duration-100 relative ${
                  activeTab === "habits" ? "text-[#F8ED62] filter drop-shadow-[0_0_6px_rgba(248,237,98,0.5)]" : "text-amber-100/40 hover:text-white"
                }`}
              >
                {activeTab === "habits" && (
                  <span className="absolute -top-1.5 text-[8px] font-bold text-[#F8ED62] animate-bounce">☥</span>
                )}
                <div className={`flex flex-col items-center justify-center py-1 px-3 rounded-full border ${
                  activeTab === "habits" ? "border-[#F8ED62] bg-[#1E3A8A]/60" : "border-transparent"
                }`}>
                  <span className="text-base mb-0.5">𓂀</span>
                  <span className="text-[8px] font-cinzel font-black tracking-widest leading-none">Pillars</span>
                </div>
              </button>

              <button
                onClick={() => {
                  sound.playClick();
                  setActiveTab("shop");
                }}
                className={`flex flex-col items-center justify-center p-1 cursor-pointer transition-all active:scale-95 duration-100 relative ${
                  activeTab === "shop" ? "text-[#F8ED62] filter drop-shadow-[0_0_6px_rgba(248,237,98,0.5)]" : "text-amber-100/40 hover:text-white"
                }`}
              >
                {activeTab === "shop" && (
                  <span className="absolute -top-1.5 text-[8px] font-bold text-[#F8ED62] animate-bounce">☥</span>
                )}
                <div className={`flex flex-col items-center justify-center py-1 px-3 rounded-full border ${
                  activeTab === "shop" ? "border-[#F8ED62] bg-[#1E3A8A]/60" : "border-transparent"
                }`}>
                  <span className="text-base mb-0.5">𓆣</span>
                  <span className="text-[8px] font-cinzel font-black tracking-widest leading-none">Treasury</span>
                </div>
              </button>

              <button
                onClick={() => {
                  sound.playClick();
                  setActiveTab("stats");
                }}
                className={`flex flex-col items-center justify-center p-1 cursor-pointer transition-all active:scale-95 duration-100 relative ${
                  activeTab === "stats" ? "text-[#F8ED62] filter drop-shadow-[0_0_6px_rgba(248,237,98,0.5)]" : "text-amber-100/40 hover:text-white"
                }`}
              >
                {activeTab === "stats" && (
                  <span className="absolute -top-1.5 text-[8px] font-bold text-[#F8ED62] animate-bounce">☥</span>
                )}
                <div className={`flex flex-col items-center justify-center py-1 px-3 rounded-full border ${
                  activeTab === "stats" ? "border-[#F8ED62] bg-[#1E3A8A]/60" : "border-transparent"
                }`}>
                  <span className="text-base mb-0.5">𓇓</span>
                  <span className="text-[8px] font-cinzel font-black tracking-widest leading-none">Ascend</span>
                </div>
              </button>

              <button
                onClick={() => {
                  sound.playClick();
                  setActiveTab("settings");
                }}
                className={`flex flex-col items-center justify-center p-1 cursor-pointer transition-all active:scale-95 duration-100 relative ${
                  activeTab === "settings" ? "text-[#F8ED62] filter drop-shadow-[0_0_6px_rgba(248,237,98,0.5)]" : "text-amber-100/40 hover:text-white"
                }`}
              >
                {activeTab === "settings" && (
                  <span className="absolute -top-1.5 text-[8px] font-bold text-[#F8ED62] animate-bounce">☥</span>
                )}
                <div className={`flex flex-col items-center justify-center py-1 px-3 rounded-full border ${
                  activeTab === "settings" ? "border-[#F8ED62] bg-[#1E3A8A]/60" : "border-transparent"
                }`}>
                  <span className="text-base mb-0.5">𓇚</span>
                  <span className="text-[8px] font-cinzel font-black tracking-widest leading-none">Altars</span>
                </div>
              </button>

            </div>
          </div>
        </>
      )}

    </div>
  );
}
