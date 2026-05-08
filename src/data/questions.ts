import { Question } from '../types'

export const ALL_QUESTIONS: Question[] = [
  // גאוגרפיה
  { id: 1, question: 'מה עיר הבירה של צרפת?', correct_answer: 'פריז', topic: 'גאוגרפיה' },
  { id: 2, question: 'באיזה יבשת נמצאת מדינת ברזיל?', correct_answer: 'דרום אמריקה', topic: 'גאוגרפיה' },
  { id: 3, question: 'מה הנהר הארוך ביותר בעולם?', correct_answer: 'הנילוס', topic: 'גאוגרפיה' },
  { id: 4, question: 'מה ההר הגבוה ביותר בעולם?', correct_answer: 'אוורסט', topic: 'גאוגרפיה' },
  { id: 5, question: 'מה עיר הבירה של אוסטרליה?', correct_answer: 'קנברה', topic: 'גאוגרפיה' },
  { id: 6, question: 'מה האוקיינוס הגדול ביותר בעולם?', correct_answer: 'האוקיינוס השקט', topic: 'גאוגרפיה' },
  { id: 7, question: 'באיזה מדינה נמצאת העיר רומא?', correct_answer: 'איטליה', topic: 'גאוגרפיה' },

  // ספורט
  { id: 8, question: 'כמה שחקנים יש בקבוצת כדורגל בשדה?', correct_answer: '11', topic: 'ספורט' },
  { id: 9, question: 'כמה אצבעות יש בכפפת בייסבול?', correct_answer: '5', topic: 'ספורט' },
  { id: 10, question: 'כמה שנים פעם אחת נערכת אליפות העולם בכדורגל?', correct_answer: '4', topic: 'ספורט' },
  { id: 11, question: 'מה ספורט הלאום של יפן?', correct_answer: 'סומו', topic: 'ספורט' },
  { id: 12, question: 'כמה שחקנים משחקים בקבוצת כדורסל?', correct_answer: '5', topic: 'ספורט' },
  { id: 13, question: 'בכמה עיגולים מורכב הדגל האולימפי?', correct_answer: '5', topic: 'ספורט' },

  // היסטוריה
  { id: 14, question: 'מי היה הנשיא הראשון של ארצות הברית?', correct_answer: 'ג\'ורג\' וושינגטון', topic: 'היסטוריה' },
  { id: 15, question: 'באיזה שנה פרצה מלחמת העולם השנייה?', correct_answer: '1939', topic: 'היסטוריה' },
  { id: 16, question: 'מי בנה את הפירמידות במצרים?', correct_answer: 'המצרים הקדמונים', topic: 'היסטוריה' },
  { id: 17, question: 'מי גילה את אמריקה ב-1492?', correct_answer: 'כריסטופר קולומבוס', topic: 'היסטוריה' },
  { id: 18, question: 'באיזה שנה הוקמה מדינת ישראל?', correct_answer: '1948', topic: 'היסטוריה' },
  { id: 19, question: 'מי היה האדם הראשון שדרך על הירח?', correct_answer: 'ניל ארמסטרונג', topic: 'היסטוריה' },

  // מדע וטכנולוגיה
  { id: 20, question: 'מה הסמל הכימי של זהב?', correct_answer: 'Au', topic: 'מדע' },
  { id: 21, question: 'כמה עצמות יש בגוף האדם הבוגר?', correct_answer: '206', topic: 'מדע' },
  { id: 22, question: 'מה המהירות של האור?', correct_answer: '300,000 ק"מ לשנייה', topic: 'מדע' },
  { id: 23, question: 'מה כוכב הלכת הגדול ביותר במערכת השמש?', correct_answer: 'צדק', topic: 'מדע' },
  { id: 24, question: 'מה הסמל הכימי של מים?', correct_answer: 'H2O', topic: 'מדע' },
  { id: 25, question: 'כמה כרומוזומים יש לאדם בריא?', correct_answer: '46', topic: 'מדע' },
  { id: 26, question: 'מה מהיר יותר — קול או אור?', correct_answer: 'אור', topic: 'מדע' },

  // תרבות ואמנות
  { id: 27, question: 'מי צייר את מונה ליזה?', correct_answer: 'לאונרדו דה וינצ\'י', topic: 'תרבות' },
  { id: 28, question: 'מי כתב את הרומן "מלחמה ושלום"?', correct_answer: 'טולסטוי', topic: 'תרבות' },
  { id: 29, question: 'כמה ספרים יש בסדרת הארי פוטר?', correct_answer: '7', topic: 'תרבות' },
  { id: 30, question: 'מי כתב את "האודיסאה"?', correct_answer: 'הומרוס', topic: 'תרבות' },
  { id: 31, question: 'באיזה ארץ נולד מוצרט?', correct_answer: 'אוסטריה', topic: 'תרבות' },
  { id: 32, question: 'כמה מיתרים יש לכינור?', correct_answer: '4', topic: 'תרבות' },

  // ישראל
  { id: 33, question: 'מה עיר הבירה של ישראל?', correct_answer: 'ירושלים', topic: 'ישראל' },
  { id: 34, question: 'מה הים הנמוך ביותר בעולם?', correct_answer: 'ים המלח', topic: 'ישראל' },
  { id: 35, question: 'כמה שבטים היו לבני ישראל?', correct_answer: '12', topic: 'ישראל' },
  { id: 36, question: 'מה עץ הלאום של ישראל?', correct_answer: 'זית', topic: 'ישראל' },
  { id: 37, question: 'מה הנהר הגדול ביותר בישראל?', correct_answer: 'ירדן', topic: 'ישראל' },
  { id: 38, question: 'כמה כוכבים יש בדגל ישראל?', correct_answer: '0 (יש מגן דוד)', topic: 'ישראל' },

  // אוכל
  { id: 39, question: 'מאיזה פרי מכינים יין?', correct_answer: 'ענבים', topic: 'אוכל' },
  { id: 40, question: 'מה הירק הכי נפוץ בפיצה מרגריטה?', correct_answer: 'עגבנייה', topic: 'אוכל' },
  { id: 41, question: 'מאיזה בעל חיים מגיע חלב פרה?', correct_answer: 'פרה', topic: 'אוכל' },
  { id: 42, question: 'כמה גרם יש בק"ג?', correct_answer: '1000', topic: 'אוכל' },
  { id: 43, question: 'מה המרכיב העיקרי בסושי?', correct_answer: 'אורז', topic: 'אוכל' },
  { id: 44, question: 'באיזה מדינה הומצא הפסטה?', correct_answer: 'איטליה', topic: 'אוכל' },

  // טבע ובעלי חיים
  { id: 45, question: 'מה החיה הגדולה ביותר בעולם?', correct_answer: 'לווייתן כחול', topic: 'טבע' },
  { id: 46, question: 'כמה רגליים יש לעכביש?', correct_answer: '8', topic: 'טבע' },
  { id: 47, question: 'מה החיה המהירה ביותר ביבשה?', correct_answer: 'ברדלס', topic: 'טבע' },
  { id: 48, question: 'כמה חיות יש במשפחת החתוליים הגדולים (ארי, נמר, נמרד, יגואר)?', correct_answer: '4', topic: 'טבע' },
  { id: 49, question: 'מה הציפור הגדולה ביותר בעולם?', correct_answer: 'יען', topic: 'טבע' },
  { id: 50, question: 'כמה לבבות יש לתמנון?', correct_answer: '3', topic: 'טבע' },
  { id: 51, question: 'כמה עיניים יש לחרקים?', correct_answer: '2 מורכבות + 3 פשוטות', topic: 'טבע' },

  // מספרים וחשבון
  { id: 52, question: 'כמה שניות יש בדקה?', correct_answer: '60', topic: 'מספרים' },
  { id: 53, question: 'כמה חודשים יש בשנה?', correct_answer: '12', topic: 'מספרים' },
  { id: 54, question: 'כמה צלעות יש למשולש?', correct_answer: '3', topic: 'מספרים' },
  { id: 55, question: 'כמה ימים יש בשבוע?', correct_answer: '7', topic: 'מספרים' },
  { id: 56, question: 'כמה ימים יש בשנה רגילה (לא מעוברת)?', correct_answer: '365', topic: 'מספרים' },
  { id: 57, question: 'כמה אצבעות יש לאדם בשתי ידיים?', correct_answer: '10', topic: 'מספרים' },
  { id: 58, question: 'כמה פינות יש לריבוע?', correct_answer: '4', topic: 'מספרים' },
  { id: 59, question: 'כמה שניות יש בשעה?', correct_answer: '3600', topic: 'מספרים' },
  { id: 60, question: 'כמה ס"מ יש במטר?', correct_answer: '100', topic: 'מספרים' },
]

export function shuffleQuestions(questions: Question[]): Question[] {
  const arr = [...questions]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}
