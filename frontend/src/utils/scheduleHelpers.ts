export interface ScheduleDayTab {
  key: string;
  id: string;
  label: string;
  date: string;
  desc: string;
}

export interface NormalizedSession {
  id: string;
  time: string;
  title: string;
  artist: string;
  genre: string;
  description: string;
  speaker: string;
  role: string;
  category: string;
  type: string;
  venue: string;
  room: string;
  stage: string;
  isBreak?: boolean;
}

const formatTimeRange = (startAt?: string, endAt?: string): string => {
  if (!startAt) return 'TBA';
  const start = new Date(startAt);
  if (Number.isNaN(start.getTime())) return 'TBA';
  const startStr = start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  if (!endAt) return startStr;
  const end = new Date(endAt);
  if (Number.isNaN(end.getTime())) return startStr;
  const endStr = end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  return `${startStr} - ${endStr}`;
};

const formatDayDate = (startAt?: string): string => {
  if (!startAt) return '';
  const d = new Date(startAt);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
};

/**
 * Builds dynamic multi-day schedule tabs and session lists from `site.sessions`
 * when custom sessions exist; otherwise falls back to template defaults.
 */
export const buildDynamicSchedule = (
  site: any,
  fallbackSchedule: Record<string, any[]>,
  fallbackDayTabs: ScheduleDayTab[]
): {
  isCustom: boolean;
  dayTabs: ScheduleDayTab[];
  scheduleMap: Record<string, any[]>;
} => {
  const rawSessions: any[] = Array.isArray(site?.sessions) ? site.sessions : [];
  if (rawSessions.length === 0) {
    return {
      isCustom: false,
      dayTabs: fallbackDayTabs,
      scheduleMap: fallbackSchedule,
    };
  }

  const speakersMap = new Map<string, any>();
  if (Array.isArray(site?.speakers)) {
    site.speakers.forEach((sp: any) => {
      if (sp?.id) speakersMap.set(sp.id, sp);
    });
  }

  const sortedSessions = [...rawSessions].sort((a, b) => {
    const ta = new Date(a.startAt || 0).getTime();
    const tb = new Date(b.startAt || 0).getTime();
    return ta - tb;
  });

  // Group sessions either by explicit "Day N" in track or by chronological calendar date
  const groups = new Map<string, { sortOrder: number; label: string; dateStr: string; items: NormalizedSession[] }>();
  const dateToDayNum = new Map<string, number>();

  for (const se of sortedSessions) {
    const trackStr = String(se.track || '').trim();
    const dayMatch = trackStr.match(/\bday\s*0*(\d+)\b/i);

    let groupKey: string;
    let sortOrder: number;
    let label: string;

    if (dayMatch) {
      const dayNum = parseInt(dayMatch[1], 10);
      groupKey = `day${dayNum}`;
      sortOrder = dayNum;
      label = `Day ${dayNum}`;
    } else {
      const d = se.startAt ? new Date(se.startAt) : null;
      const dateKey = d && !Number.isNaN(d.getTime()) ? d.toISOString().split('T')[0] : 'day1';
      if (!dateToDayNum.has(dateKey)) {
        dateToDayNum.set(dateKey, dateToDayNum.size + 1);
      }
      const dayNum = dateToDayNum.get(dateKey)!;
      groupKey = `day${dayNum}`;
      sortOrder = dayNum;
      label = `Day ${dayNum}`;
    }

    if (!groups.has(groupKey)) {
      groups.set(groupKey, {
        sortOrder,
        label,
        dateStr: formatDayDate(se.startAt),
        items: [],
      });
    }

    // Resolve speaker info (either speaker IDs or direct speaker name)
    let speakerName = '';
    let speakerRole = '';
    if (se.speakerIds) {
      const parts = String(se.speakerIds)
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean);
      const resolvedNames = parts.map((p) => {
        const sp = speakersMap.get(p);
        if (sp) {
          if (!speakerRole && (sp.roleTitle || sp.company)) {
            speakerRole = [sp.roleTitle, sp.company].filter(Boolean).join(', ');
          }
          return sp.name;
        }
        return p;
      });
      speakerName = resolvedNames.join(', ');
    }

    const roomStr = se.room || 'Main Hall';
    const typeStr = se.type || 'SESSION';
    const descStr = se.description || '';
    const isBreak = typeStr.toUpperCase() === 'BREAK';

    const normalized: NormalizedSession = {
      id: se.id,
      time: formatTimeRange(se.startAt, se.endAt),
      title: se.title || 'Untitled Session',
      artist: se.title || 'Untitled Performance',
      genre: [speakerName, descStr].filter(Boolean).join(' • ') || trackStr || 'Live Session',
      description: descStr || (speakerName ? `Presented by ${speakerName}` : 'Scheduled event session.'),
      speaker: speakerName,
      role: speakerRole,
      category: trackStr || label,
      type: typeStr,
      venue: roomStr,
      room: roomStr,
      stage: roomStr,
      isBreak,
    };

    groups.get(groupKey)!.items.push(normalized);
  }

  const orderedEntries = Array.from(groups.entries()).sort((a, b) => a[1].sortOrder - b[1].sortOrder);
  const dayTabs: ScheduleDayTab[] = orderedEntries.map(([key, g]) => ({
    key,
    id: key,
    label: g.label,
    date: g.dateStr || g.label,
    desc: `${g.items.length} ${g.items.length === 1 ? 'Session' : 'Sessions'}`,
  }));

  const scheduleMap: Record<string, any[]> = {};
  orderedEntries.forEach(([key, g]) => {
    scheduleMap[key] = g.items;
  });

  return {
    isCustom: true,
    dayTabs,
    scheduleMap,
  };
};
