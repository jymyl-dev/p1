import type { DayType } from "@/lib/db/schema";

interface HolidayRecord {
  date: string;
  type: "regular" | "special_non_working" | "double";
}

/**
 * Determines the day type for a given date based on holidays and rest day configuration.
 *
 * @param date - The date string (YYYY-MM-DD)
 * @param holidays - List of holidays for the relevant year
 * @param restDays - Day-of-week numbers that are rest days (0=Sunday, 6=Saturday). Defaults to [0] (Sunday).
 */
export function detectDayType(
  date: string,
  holidays: HolidayRecord[],
  restDays: number[] = [0],
): DayType {
  const dateObj = new Date(date + "T00:00:00");
  const dayOfWeek = dateObj.getDay();
  const isRestDay = restDays.includes(dayOfWeek);

  // Find matching holidays for this date
  const matchingHolidays = holidays.filter((h) => h.date === date);

  if (matchingHolidays.length === 0) {
    return isRestDay ? "rest_day" : "regular";
  }

  // Check if any holiday is a double holiday
  const hasDouble = matchingHolidays.some((h) => h.type === "double");
  if (hasDouble) {
    return isRestDay ? "double_holiday_rest_day" : "double_holiday";
  }

  // Check for two regular holidays on the same date (also counts as double)
  const regularCount = matchingHolidays.filter((h) => h.type === "regular").length;
  if (regularCount >= 2) {
    return isRestDay ? "double_holiday_rest_day" : "double_holiday";
  }

  // Check for regular holiday
  const hasRegular = matchingHolidays.some((h) => h.type === "regular");
  if (hasRegular) {
    // Regular holiday + special non-working on same day = double holiday
    const hasSpecial = matchingHolidays.some((h) => h.type === "special_non_working");
    if (hasSpecial) {
      return isRestDay ? "double_holiday_rest_day" : "double_holiday";
    }
    return isRestDay ? "regular_holiday_rest_day" : "regular_holiday";
  }

  // Only special non-working holiday(s)
  return isRestDay ? "special_holiday_rest_day" : "special_holiday";
}
