import type { PagibigBracket, ContributionResult } from "../types";
import { roundCentavo } from "../types";

/**
 * Pag-IBIG: find bracket, compute rate × salary, cap at bracket max.
 */
export function computePagibig(
  monthlySalary: number,
  brackets: PagibigBracket[],
): ContributionResult {
  for (const bracket of brackets) {
    if (monthlySalary >= bracket.minSalary && monthlySalary <= bracket.maxSalary) {
      const eeRaw = monthlySalary * bracket.employeeRate;
      const erRaw = monthlySalary * bracket.employerRate;

      return {
        employeeShare: roundCentavo(Math.min(eeRaw, bracket.employeeMax)),
        employerShare: roundCentavo(Math.min(erRaw, bracket.employerMax)),
      };
    }
  }

  // Fallback to last bracket
  const last = brackets[brackets.length - 1];
  if (last) {
    const eeRaw = monthlySalary * last.employeeRate;
    const erRaw = monthlySalary * last.employerRate;
    return {
      employeeShare: roundCentavo(Math.min(eeRaw, last.employeeMax)),
      employerShare: roundCentavo(Math.min(erRaw, last.employerMax)),
    };
  }

  return { employeeShare: 0, employerShare: 0 };
}
