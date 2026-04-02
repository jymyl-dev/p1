import type { SssBracket, ContributionResult } from "../types";

/**
 * Find SSS contribution by monthly salary equivalent.
 * Bracket lookup: find the bracket where minSalary <= monthlySalary <= maxSalary.
 */
export function computeSss(
  monthlySalary: number,
  brackets: SssBracket[],
): ContributionResult {
  for (const bracket of brackets) {
    if (monthlySalary >= bracket.minSalary && monthlySalary <= bracket.maxSalary) {
      return {
        employeeShare: bracket.employeeShare,
        employerShare: bracket.employerShare,
      };
    }
  }

  // Fallback to last bracket (ceiling)
  const last = brackets[brackets.length - 1];
  if (last) {
    return {
      employeeShare: last.employeeShare,
      employerShare: last.employerShare,
    };
  }

  return { employeeShare: 0, employerShare: 0 };
}
