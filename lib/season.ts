/**
 * True from 7 December (the day after Sinterklaas) through 6 January (Driekoningen), Belgian time.
 * Self-contained on purpose: SEASON_SCRIPT sends its source to the browser.
 */
export function isHolidaySeason(now: Date): boolean {
  const [month = 0, day = 0] = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Brussels",
    month: "numeric",
    day: "numeric",
  })
    .format(now)
    .split("/")
    .map(Number)
  return (month === 12 && day >= 7) || (month === 1 && day <= 6)
}

/**
 * Pages are static, so the visitor's browser checks the date. Runs before the first paint and marks
 * <html data-season="holiday">; CSS then picks the logo, without a flash or layout shift.
 */
export const SEASON_SCRIPT = `if((${isHolidaySeason.toString()})(new Date()))document.documentElement.dataset.season="holiday"`
