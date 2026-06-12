const dashboardDateFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

export function formatDashboardDate(date: Date) {
  return dashboardDateFormatter.format(date);
}
