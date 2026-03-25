/**
 * Philippine national holidays for 2026.
 * Source: Philippine government proclamations.
 */

interface HolidaySeed {
  name: string;
  date: string;
  type: "regular" | "special_non_working" | "double";
}

export const PH_HOLIDAYS_2026: HolidaySeed[] = [
  // Regular Holidays
  { name: "New Year's Day", date: "2026-01-01", type: "regular" },
  { name: "Araw ng Kagitingan (Day of Valor)", date: "2026-04-09", type: "regular" },
  { name: "Maundy Thursday", date: "2026-04-02", type: "regular" },
  { name: "Good Friday", date: "2026-04-03", type: "regular" },
  { name: "Labor Day", date: "2026-05-01", type: "regular" },
  { name: "Independence Day", date: "2026-06-12", type: "regular" },
  { name: "National Heroes Day", date: "2026-08-31", type: "regular" },
  { name: "Bonifacio Day", date: "2026-11-30", type: "regular" },
  { name: "Christmas Day", date: "2026-12-25", type: "regular" },
  { name: "Rizal Day", date: "2026-12-30", type: "regular" },
  { name: "Eid'l Fitr", date: "2026-03-21", type: "regular" },
  { name: "Eid'l Adha", date: "2026-05-27", type: "regular" },

  // Special Non-Working Holidays
  { name: "EDSA People Power Revolution Anniversary", date: "2026-02-25", type: "special_non_working" },
  { name: "Black Saturday", date: "2026-04-04", type: "special_non_working" },
  { name: "Ninoy Aquino Day", date: "2026-08-21", type: "special_non_working" },
  { name: "All Saints' Day", date: "2026-11-01", type: "special_non_working" },
  { name: "All Souls' Day", date: "2026-11-02", type: "special_non_working" },
  { name: "Feast of the Immaculate Conception", date: "2026-12-08", type: "special_non_working" },
  { name: "Last Day of the Year", date: "2026-12-31", type: "special_non_working" },
  { name: "Chinese New Year", date: "2026-02-17", type: "special_non_working" },
];
