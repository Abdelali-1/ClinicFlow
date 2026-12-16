export function normalizeMoroccanPhone(input) {
  if (!input) return null;
  
  let p = String(input).replace(/[\s().-]/g, '');
  if (p.startsWith('00212')) p = '+212' + p.slice(5);
  else if (p.startsWith('212')) p = '+' + p;
  else if (p.startsWith('0')) p = '+212' + p.slice(1);
  p = p.replace(/^\+2120/, '+212'); // "+212 0612..." typed by mistake
  return /^\+212[567]\d{8}$/.test(p) ? p : null;
};