// ===== מעקב התקדמות — פונקציות עזר לתצוגה =====

// שם הרמה בעברית
function levelName(level) {
  return ['', 'מַתְחִיל', 'מְתַקְדֵּם', 'אַלּוּף'][level] || '';
}

function levelEmoji(level) {
  return ['', '🌱', '🌟', '🏆'][level] || '';
}

// פס התקדמות יומי — מחזיר אחוז (0–100)
function dailyProgressPercent(progress) {
  return Math.min(100, Math.round((progress.dailyPoints / progress.dailyGoal) * 100));
}

// בחירת שאלות אקראיות מהמאגר
function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// בחירת N שאלות אקראיות
function pickRandom(arr, n) {
  return shuffleArray(arr).slice(0, n);
}

// ערבוב סדר התשובות בשאלה (מחזיר מערך של {text, isCorrect})
function shuffleChoices(correct, wrongArr) {
  const choices = [
    { text: correct, isCorrect: true },
    ...wrongArr.map(w => ({ text: w, isCorrect: false }))
  ];
  return shuffleArray(choices);
}

// חישוב אחוז הצלחה
function calcPercent(correct, total) {
  if (total === 0) return 0;
  return Math.round((correct / total) * 100);
}

// הודעת סיום לפי ציון
function endMessage(percent) {
  if (percent === 100) return { emoji: '🌟', msg: 'מושלם לחלוטין! את מדהימה!' };
  if (percent >= 80)  return { emoji: '😄', msg: 'כל הכבוד! עשית עבודה נהדרת!' };
  if (percent >= 60)  return { emoji: '🙂', msg: 'יופי! בפעם הבאה תצליחי עוד יותר!' };
  return { emoji: '💪', msg: 'לא נורא — בואי ננסה שוב!' };
}

// בניית הודעת סיום יומי
function buildDailySummary(progress) {
  const pct = dailyProgressPercent(progress);
  if (pct >= 100) return { emoji: '🎉', msg: `השגת את היעד היומי! ${progress.dailyPoints} נקודות!` };
  return { emoji: '📈', msg: `${progress.dailyPoints} נקודות היום — ${pct}% מהיעד` };
}

// ===== רינדור סטטוס בשורת הניקוד =====
function renderTopBar(progress) {
  const nameEl   = document.getElementById('top-name');
  const pointsEl = document.getElementById('top-points');
  const starsEl  = document.getElementById('top-stars');
  if (nameEl)   nameEl.textContent  = progress.name || '';
  if (pointsEl) pointsEl.textContent = progress.totalPoints;
  if (starsEl)  starsEl.textContent  = progress.stars;
}
