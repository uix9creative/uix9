// User-supplied career total: 18y 6m as of November 2026, not an inferred continuous employment start.
export const CAREER_ANCHOR={year:2026,month:11,totalMonths:18*12+6};
export const BIRTH={year:1982,month:11,day:6};
export function seoulCalendar(date=new Date()){
 const parts=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Seoul',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(date);
 const get=t=>Number(parts.find(p=>p.type===t).value);return {year:get('year'),month:get('month'),day:get('day')};
}
export function profileAt(date=new Date()){
 const c=seoulCalendar(date);const totalMonths=Math.max(0,CAREER_ANCHOR.totalMonths+(c.year-CAREER_ANCHOR.year)*12+c.month-CAREER_ANCHOR.month);
 const years=Math.floor(totalMonths/12),months=totalMonths%12;
 const beforeBirthday=c.month<BIRTH.month||(c.month===BIRTH.month&&c.day<BIRTH.day);
 const age=c.year-BIRTH.year-(beforeBirthday?1:0);
 return {years,months,totalMonths,age,careerText:`${years}년 ${months}개월`,ageText:`(만 ${age}세)`,calendar:c};
}
