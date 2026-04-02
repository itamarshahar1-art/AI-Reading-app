// ===== ניהול localStorage =====

const STORAGE_KEY = 'reading_platform_v1';

const DEFAULT_PROGRESS = {
  name: '',                // שם הילדה
  level: 1,               // רמה נוכחית (1/2/3)
  totalPoints: 0,         // סה"כ נקודות
  stars: 0,               // כוכבים
  lastDate: null,         // תאריך אחרון של שימוש (ISO string)
  streak: 0,              // רצף ימים
  badges: [],             // תגים שנפתחו (מערך של id)
  dailyPoints: 0,         // נקודות שנצברו היום
  dailyGoal: 80,          // יעד יומי בנקודות
  sessionScores: [],      // ציוני 3 הסשנים האחרונים (לקידום רמה)
  chefCompleted: false,   // האם השלימה את שף הקריאה
  memoryWins: 0,          // ניצחונות במשחק הזיכרון
};

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const saved = JSON.parse(raw);
    // ממזגים עם ברירות מחדל למקרה שמפתח חדש נוסף
    return { ...DEFAULT_PROGRESS, ...saved };
  } catch (e) {
    return { ...DEFAULT_PROGRESS };
  }
}

function saveProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch (e) {
    console.warn('שגיאה בשמירת התקדמות:', e);
  }
}

function resetProgress() {
  localStorage.removeItem(STORAGE_KEY);
}

// ===== עדכון רצף יומי =====
function checkAndUpdateStreak(progress) {
  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  if (!progress.lastDate) {
    // ביקור ראשון
    progress.streak = 1;
    progress.dailyPoints = 0;
  } else {
    const last = new Date(progress.lastDate);
    const now  = new Date(today);
    const diffDays = Math.round((now - last) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      // אותו יום — לא מאפסים
    } else if (diffDays === 1) {
      // יום עוקב — מגדילים רצף
      progress.streak += 1;
      progress.dailyPoints = 0;
    } else {
      // פסקנו — מאפסים רצף
      progress.streak = 1;
      progress.dailyPoints = 0;
    }
  }
  progress.lastDate = today;
  return progress;
}

// ===== הוספת נקודות =====
function addPoints(progress, points) {
  progress.totalPoints += points;
  progress.dailyPoints  += points;
  // כל 10 נקודות = כוכב אחד
  progress.stars = Math.floor(progress.totalPoints / 10);
  return progress;
}

// ===== שמירת ציון סשן (לקידום רמה) =====
// score = אחוז הצלחה (0–100)
function recordSessionScore(progress, score) {
  progress.sessionScores.push({ score, level: progress.level, date: new Date().toISOString() });
  // שומרים רק 10 אחרונים
  if (progress.sessionScores.length > 10) {
    progress.sessionScores = progress.sessionScores.slice(-10);
  }
  return progress;
}

// ===== בדיקת קידום רמה =====
// מחזיר true אם עלתה רמה
function checkLevelUp(progress) {
  if (progress.level >= 3) return false;

  // מסנן את 3 הסשנים האחרונים ברמה הנוכחית
  const recentAtCurrentLevel = progress.sessionScores
    .filter(s => s.level === progress.level)
    .slice(-3);

  if (recentAtCurrentLevel.length < 3) return false;

  const allAbove80 = recentAtCurrentLevel.every(s => s.score >= 80);
  if (allAbove80) {
    progress.level += 1;
    return true;
  }
  return false;
}

// ===== בדיקת תגים חדשים =====
// מחזיר מערך של תגים חדשים שנפתחו
function checkNewBadges(progress) {
  const newBadges = [];
  for (const badge of BADGES) {
    if (!progress.badges.includes(badge.id) && badge.condition(progress)) {
      progress.badges.push(badge.id);
      newBadges.push(badge);
    }
  }
  return newBadges;
}
