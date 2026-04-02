import type { PhilhealthBracket, ContributionResult } from "../types";
import { roundCentavo } from "../types";

/**
 * PhilHealth: find bracket, compute total premium = premiumRate × baseSalary,
 * then split 50/50 between employee and employer.
 *
 * The salary is clamped between the floor bracket's max (e.g., 10,000)
 * and the ceiling bracket's min (e.g., 100,000.01 → effectively 100,000).
 *
 * - Salary <= floor max → uses floor max as base
 * - Salary in mid bracket → uses actual salary
 * - Salary >= ceiling bracket min → uses ceiling bracket min as base
 */
export function computePhilhealth(
  monthlySalary: number,
  brackets: PhilhealthBracket[],
): ContributionResult {
  if (brackets.length === 0) {
    return { employeeShare: 0, employerShare: 0 };
  }

  // Sort brackets by minSalary ascending
  const sorted = [...brackets].sort((a, b) => a.minSalary - b.minSalary);

  // Find which bracket the salary falls into
  let premiumRate = sorted[0]!.premiumRate;
  let baseSalary = monthlySalary;

  for (const bracket of sorted) {
    if (monthlySalary >= bracket.minSalary && monthlySalary <= bracket.maxSalary) {
      premiumRate = bracket.premiumRate;
      break;
    }
  }

  // Floor: salary at or below the first bracket uses the first bracket's max as base
  const floorMax = sorted[0]!.maxSalary;
  if (monthlySalary <= floorMax) {
    baseSalary = floorMax;
  }

  // Ceiling: if there are 3+ brackets, the last bracket is the ceiling.
  // Use the last bracket's minSalary (rounded down) as the cap.
  if (sorted.length >= 3) {
    const ceilingBracket = sorted[sorted.length - 1]!;
    if (monthlySalary >= ceilingBracket.minSalary) {
      // Cap at the previous bracket's maxSalary
      baseSalary = sorted[sorted.length - 2]!.maxSalary;
      premiumRate = ceilingBracket.premiumRate;
    }
  }

  const totalPremium = premiumRate * baseSalary;
  const share = roundCentavo(totalPremium / 2);

  return {
    employeeShare: share,
    employerShare: share,
  };
}
