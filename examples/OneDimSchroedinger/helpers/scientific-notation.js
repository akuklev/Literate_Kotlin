import formula from './phase-labels.tex';

export function powerOfTen(exponent) {
  const template = exponent < 0 ? formula.axisNegativePower : formula.axisPower;
  return template.replaceAll('12', String(Math.abs(exponent)));
}

// Keep Intl's rounding and decimal separator, and typeset the power as MathML.
export function scientificNumber(formatter, value) {
  const parts = formatter.formatToParts(value);
  const separator = parts.findIndex(part => part.type === 'exponentSeparator');
  if (separator < 0) return formatter.format(value);
  const coefficient = parts.slice(0, separator).map(part => part.value).join('');
  const digits = parts.find(part => part.type === 'exponentInteger').value;
  const negative = parts.some(part => part.type === 'exponentMinusSign');
  return coefficient + powerOfTen(negative ? -Number(digits) : Number(digits));
}
