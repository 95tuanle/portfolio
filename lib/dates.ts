export type DurationPart = {
  text: string;
  /** Machine-readable date (`YYYY-MM` or `YYYY`), or `null` for other text. */
  dateTime: string | null;
};

export type Duration = {
  parts: DurationPart[];
  /** Whether the duration ends in "Present". */
  ongoing: boolean;
};

const SEPARATOR = /(\s+(?:-|–|—|to)\s+|\s*[–—]\s*)/i;
const DATE =
  /^(?:(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+)?(\d{4})$/i;
const ONGOING = /^(?:present|current|now|today|ongoing)$/i;
const MONTHS = [
  'jan',
  'feb',
  'mar',
  'apr',
  'may',
  'jun',
  'jul',
  'aug',
  'sep',
  'oct',
  'nov',
  'dec',
];

/**
 * Splits a duration such as "Jul 2024 — Present" or "2019 - 2023" into text
 * and machine-readable dates. Unrecognized text is kept as is.
 */
export function parseDuration(duration: string): Duration {
  const segments = duration.trim().split(SEPARATOR);
  if (segments.length !== 1 && segments.length !== 3) {
    return { parts: [{ text: duration, dateTime: null }], ongoing: false };
  }

  return {
    parts: segments.map((text, index) => ({
      text,
      dateTime: index === 1 ? null : toDateTime(text),
    })),
    ongoing: segments.length === 3 && ONGOING.test(segments[2]!.trim()),
  };
}

function toDateTime(text: string) {
  const [, month, year] = DATE.exec(text.trim()) ?? [];
  if (!year) return null;
  if (!month) return year;
  const index = MONTHS.indexOf(month.toLowerCase()) + 1;
  return `${year}-${String(index).padStart(2, '0')}`;
}
