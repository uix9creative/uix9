// User-supplied career total: 18y 1m as of November 2026 (first job counted from 2008.08), not an inferred continuous employment start.
export const CAREER_ANCHOR={year:2026,month:11,totalMonths:18*12+1};
export function seoulCalendar(date=new Date()){
 const parts=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Seoul',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(date);
 const get=t=>Number(parts.find(p=>p.type===t).value);return {year:get('year'),month:get('month'),day:get('day')};
}
export function profileAt(date=new Date()){
 const c=seoulCalendar(date);const totalMonths=Math.max(0,CAREER_ANCHOR.totalMonths+(c.year-CAREER_ANCHOR.year)*12+c.month-CAREER_ANCHOR.month);
 const years=Math.floor(totalMonths/12),months=totalMonths%12;
 return {years,months,totalMonths,careerText:`${years}년 ${months}개월`,calendar:c};
}
