import type { TaxBracket, TaxResult } from "../types";
import { roundCentavo } from "../types";

/**
 * BIR Annualized Withholding Tax method.
 *
 * 1. taxablePerPeriod = grossPay - mandatory EE deductions (SSS + PhilHealth + Pag-IBIG)
 * 2. annualized = taxablePerPeriod × periodsPerYear
 * 3. Find bracket where annualized income falls
 * 4. annualTax = baseTax + rate × (annualized - minIncome)
 * 5. withholdingTax = annualTax / periodsPerYear
 */
export function computeWithholdingTax(
  grossPay: number,
  mandatoryDeductions: { sssEe: number; philhealthEe: number; pagibigEe: number },
  brackets: TaxBracket[],
  periodsPerYear: number,
): TaxResult {
  const taxablePerPeriod =
    grossPay -
    (mandatoryDeductions.sssEe +
      mandatoryDeductions.philhealthEe +
      mandatoryDeductions.pagibigEe);

  if (taxablePerPeriod <= 0) {
    return { withholdingTax: 0 };
  }

  const annualized = taxablePerPeriod * periodsPerYear;

  // Find the applicable bracket
  let annualTax = 0;
  for (const bracket of brackets) {
    const upperBound = bracket.maxIncome ?? Infinity;
    if (annualized >= bracket.minIncome && annualized <= upperBound) {
      annualTax = bracket.baseTax + bracket.rate * (annualized - bracket.minIncome);
      break;
    }
  }

  const withholdingTax = roundCentavo(annualTax / periodsPerYear);

  return { withholdingTax: Math.max(0, withholdingTax) };
}
