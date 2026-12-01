export type Link = {
  text: string;
  url: string | null;
};

export type Contact = {
  label: string;
  url: string;
};

export type Experience = {
  company: Link;
  position: string | null;
  location: string | null;
  duration: string | null;
  technologies: string[];
  responsibilities: RichText[];
};

export type Education = {
  institution: Link;
  degree: string | null;
  location: string | null;
  duration: string | null;
};

export type SkillGroup = {
  category: string | null;
  skills: string[];
};

/** A paragraph of plain text and links. */
export type RichText = Link[];

export type Resume = {
  about: RichText[];
  contacts: Contact[];
  experience: Experience[];
  education: Education[];
  skills: SkillGroup[];
};

type Entry = {
  heading: string;
  fields: Map<string, string>;
  items: string[];
};

const HEADING = /^(#{1,6})\s+(.*?)(?:\s+#+)?\s*$/;
const FENCE = /^\s*(?:```|~~~)/;
const FIELD = /^[-*+]\s+([^:]+?):\s*(.*)$/;
const NESTED_ITEM = /^\s+[-*+]\s+(.+)$/;
const LINK = /(?<!!)\[([^\]]+)\]\(([^)\s]+)\)/g;
const LINK_ONLY = /^\[([^\]]+)\]\(([^)\s]+)\)$/;
const LIST_ITEM = /^\s*[-*+]\s+(.*)$/;
const EMPHASIS = /(\*\*|__)(.+?)\1/g;
// Images, badges and HTML are decorative in a profile README.
const DECORATION = /^(?:!\[|\[!\[|<)/;

const SECTION_NAMES = {
  about: ['about', 'about me', 'summary'],
  contacts: ['contact information', 'contact'],
  experience: ['experience', 'work experience'],
  education: ['education'],
  skills: ['skills', 'technical skills', 'tech stack'],
};
const TECHNOLOGY_FIELDS = ['technologies', 'tech stack', 'stack', 'skills'];

/**
 * Extracts the "About", "Contact Information", "Experience", "Education" and
 * "Skills" sections from a GitHub profile README. Other sections are ignored.
 */
export function parseProfileReadme(markdown: string): Resume {
  const sections = splitSections(markdown);
  const section = (names: string[]) =>
    names.map((name) => sections.get(name)).find(Boolean) ?? [];

  return {
    about: parseParagraphs(section(SECTION_NAMES.about)),
    contacts: parseContacts(section(SECTION_NAMES.contacts)),
    experience: parseEntries(section(SECTION_NAMES.experience)).map(
      ({ heading, fields, items }) => ({
        company: parseLink(fields.get('company') || heading),
        position: fields.get('position') || null,
        location: fields.get('location') || null,
        duration: fields.get('duration') || null,
        technologies: parseList(
          TECHNOLOGY_FIELDS.map((key) => fields.get(key)).find(Boolean) ?? '',
        ),
        responsibilities: items.map(parseInline),
      }),
    ),
    education: parseEntries(section(SECTION_NAMES.education)).map(
      ({ heading, fields }) => ({
        institution: parseLink(fields.get('institution') || heading),
        degree: fields.get('degree') || null,
        location: fields.get('location') || null,
        duration: fields.get('duration') || null,
      }),
    ),
    skills: parseSkills(section(SECTION_NAMES.skills)),
  };
}

/** Groups lines by their level-2 heading (case-insensitive). */
function splitSections(markdown: string) {
  const sections = new Map<string, string[]>();
  let section: string[] | undefined;
  let inFence = false;

  for (const line of markdown.split(/\r?\n/)) {
    if (FENCE.test(line)) inFence = !inFence;

    const [, hashes = '', title = ''] = (!inFence && HEADING.exec(line)) || [];
    if (hashes.length === 1 || hashes.length === 2) {
      section = hashes.length === 2 ? [] : undefined;
      if (section) sections.set(title.toLowerCase(), section);
    } else {
      section?.push(line);
    }
  }

  return sections;
}

/** Splits a section into `###` entries of `- Key: value` fields and nested list items. */
function parseEntries(lines: string[]) {
  const entries: Entry[] = [];
  let entry: Entry | undefined;

  for (const line of lines) {
    const [, , heading] = HEADING.exec(line) ?? [];
    if (heading !== undefined) {
      entry = { heading, fields: new Map(), items: [] };
      entries.push(entry);
      continue;
    }
    if (!entry) continue;

    const [, item] = NESTED_ITEM.exec(line) ?? [];
    if (item !== undefined) {
      entry.items.push(item.trim());
      continue;
    }

    const [, key, value] = FIELD.exec(line) ?? [];
    if (key !== undefined && value !== undefined) {
      entry.fields.set(key.trim().toLowerCase(), value.trim());
    }
  }

  return entries;
}

function parseContacts(lines: string[]): Contact[] {
  return lines.flatMap((line) =>
    Array.from(line.matchAll(LINK), ([, label = '', url = '']) => ({
      label: label.trim(),
      url,
    })),
  );
}

/** Paragraphs separated by blank lines; each list item is its own paragraph. */
function parseParagraphs(lines: string[]): RichText[] {
  const paragraphs: string[] = [];
  let paragraph: string[] = [];
  const flush = () => {
    if (paragraph.length > 0) paragraphs.push(paragraph.join(' '));
    paragraph = [];
  };

  for (const line of lines) {
    const text = line.trim();
    const [, item] = LIST_ITEM.exec(line) ?? [];
    if (!text || DECORATION.test(text) || HEADING.test(text)) {
      flush();
    } else if (item !== undefined) {
      flush();
      paragraph.push(item.trim());
      flush();
    } else {
      paragraph.push(text);
    }
  }
  flush();

  return paragraphs.map(parseInline);
}

/** `- Category: a, b, c` lines, or plain `- a, b, c` lines without a category. */
function parseSkills(lines: string[]): SkillGroup[] {
  return lines.flatMap((line): SkillGroup[] => {
    const [, key, value] = FIELD.exec(line) ?? [];
    if (key !== undefined && value !== undefined) {
      const skills = parseList(value);
      return skills.length > 0 ? [{ category: key.trim(), skills }] : [];
    }
    const [, item] = LIST_ITEM.exec(line) ?? [];
    const skills = parseList(item ?? '');
    return skills.length > 0 ? [{ category: null, skills }] : [];
  });
}

function parseList(value: string) {
  return value
    .replace(LINK, '$1')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

/** Links in a line of Markdown, without emphasis markers. */
function parseInline(markdown: string): RichText {
  return parseRichText(markdown.replace(EMPHASIS, '$2'));
}

function parseRichText(text: string): RichText {
  const segments: RichText = [];
  let index = 0;
  for (const {
    0: match,
    1: label = '',
    2: url = '',
    index: start,
  } of text.matchAll(LINK)) {
    if (start > index)
      segments.push({ text: text.slice(index, start), url: null });
    segments.push({ text: label, url });
    index = start + match.length;
  }
  if (index < text.length)
    segments.push({ text: text.slice(index), url: null });
  return segments;
}

function parseLink(value: string): Link {
  const [, text, url] = LINK_ONLY.exec(value) ?? [];
  return text && url ? { text: text.trim(), url } : { text: value, url: null };
}
