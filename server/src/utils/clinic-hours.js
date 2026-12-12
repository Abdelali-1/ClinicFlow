const MOROCCO_TZ = "Africa/Casablanca";

const dateTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: MOROCCO_TZ,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});


export function isWithinClinicHours(date) {
    if(!(date instanceof Date)  | Number.isNaN(date.getTime())) {
        return false;
    }
    
    const parts = Object.fromEntries(
        dateTimeFormatter.formatToParts(date).map(({type, value}) => [type, value])
    );
   
    const weekday = parts.weekday;
    const minutes = Number(parts.hour) * 60 + Number(parts.minute);
    
    if(weekday === "Sun") return false;

    if(weekday === "Sat") {
        return minutes >= 9 * 60 && minutes <= 13 * 60;
    }

    return minutes >= 9 * 60 && minutes <= 18 * 60;
}