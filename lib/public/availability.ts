/**
 * Tipos y algoritmo PURO de cálculo de slots disponibles.
 * Sin dependencias de servidor — se puede importar desde client components.
 */

export type ExperienceColor = "terracotta" | "ochre" | "sage" | "violet";

export type PublicExperience = {
  id: string;
  artist_id: string;
  slug: string;
  title_es: string;
  title_en: string | null;
  description_es: string | null;
  description_en: string | null;
  cover_image_url: string | null;
  duration_minutes: number;
  price_usd: string | number;
  max_capacity_per_slot: number;
  requires_payment: boolean;
  what_includes: string | null;
  what_to_bring: string | null;
  color: ExperienceColor;
  sort_order: number;
  min_notice_minutes: number;
  max_advance_days: number;
};

export type AvailabilityRule = {
  weekday: number;
  start_time: string;
  end_time: string;
  timezone: string;
};

export type AvailabilityBlock = {
  starts_at: string;
  ends_at: string;
};

export type BookingOverlap = {
  starts_at: string;
  ends_at: string;
  attendees: number;
};

export type Slot = {
  startsAt: string;
  endsAt: string;
  remainingCapacity: number;
  totalCapacity: number;
};

function parseTime(t: string): { h: number; m: number } {
  const [h, m] = t.split(":").map(Number);
  return { h: h ?? 0, m: m ?? 0 };
}

function overlaps(aStart: Date, aEnd: Date, bStart: Date, bEnd: Date) {
  return aStart < bEnd && bStart < aEnd;
}

export function computeSlotsForDate(params: {
  date: Date;
  durationMinutes: number;
  capacityPerSlot: number;
  minNoticeMinutes: number;
  rules: AvailabilityRule[];
  blocks: AvailabilityBlock[];
  bookings: BookingOverlap[];
}): Slot[] {
  const {
    date,
    durationMinutes,
    capacityPerSlot,
    minNoticeMinutes,
    rules,
    blocks,
    bookings,
  } = params;

  const weekday = date.getDay();
  const dayRules = rules.filter((r) => r.weekday === weekday);
  if (dayRules.length === 0) return [];

  const slots: Slot[] = [];
  const now = new Date();
  const minStartTime = new Date(now.getTime() + minNoticeMinutes * 60_000);

  for (const rule of dayRules) {
    const { h: sh, m: sm } = parseTime(rule.start_time);
    const { h: eh, m: em } = parseTime(rule.end_time);

    let cursor = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
      sh,
      sm,
      0,
      0,
    );
    const ruleEnd = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
      eh,
      em,
      0,
      0,
    );

    while (cursor.getTime() + durationMinutes * 60_000 <= ruleEnd.getTime()) {
      const slotStart = new Date(cursor);
      const slotEnd = new Date(cursor.getTime() + durationMinutes * 60_000);

      if (slotStart < minStartTime) {
        cursor = slotEnd;
        continue;
      }

      const blocked = blocks.some((b) =>
        overlaps(slotStart, slotEnd, new Date(b.starts_at), new Date(b.ends_at)),
      );
      if (blocked) {
        cursor = slotEnd;
        continue;
      }

      const usedCapacity = bookings.reduce((sum, bk) => {
        const bs = new Date(bk.starts_at);
        const be = new Date(bk.ends_at);
        return overlaps(slotStart, slotEnd, bs, be) ? sum + bk.attendees : sum;
      }, 0);

      const remaining = capacityPerSlot - usedCapacity;
      if (remaining > 0) {
        slots.push({
          startsAt: slotStart.toISOString(),
          endsAt: slotEnd.toISOString(),
          remainingCapacity: remaining,
          totalCapacity: capacityPerSlot,
        });
      }

      cursor = slotEnd;
    }
  }

  return slots;
}
