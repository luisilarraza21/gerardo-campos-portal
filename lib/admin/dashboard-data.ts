/**
 * Data layer del dashboard del admin.
 * Una sola función que carga todo en paralelo y arma el objeto del dashboard.
 */
import { createAdminClient } from "@/lib/supabase/admin";

export type DashboardData = {
  counts: {
    works: number;
    published: number;
    certified: number;
    forSale: number;
    collections: number;
    events: number;
    inquiriesLast7d: number;
  };
  upcomingEvents: Array<{
    id: string;
    slug: string;
    title_es: string;
    starts_at: string;
    venue: string | null;
    city: string | null;
    max_capacity: number;
    current_reservations: number;
    is_published: boolean;
  }>;
  pendingOrders: Array<{
    id: string;
    buyer_name: string;
    buyer_email: string;
    amount_usd: number;
    created_at: string;
    work_id: string | null;
  }>;
  recentInquiries: Array<{
    id: string;
    name: string;
    email: string;
    type: string;
    created_at: string;
    message: string | null;
  }>;
  unceredWorks: Array<{
    id: string;
    slug: string;
    title_es: string;
    primary_image_url: string;
  }>;
  recentReservations: Array<{
    id: string;
    reservation_code: string;
    name: string;
    email: string;
    attendees_count: number;
    status: string;
    created_at: string;
    event_id: string;
    event_title: string;
  }>;
};

export async function getDashboardData(
  artistId: string,
): Promise<DashboardData> {
  const admin = createAdminClient();
  const nowIso = new Date().toISOString();
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const [
    worksCount,
    publishedCount,
    certifiedCount,
    forSaleCount,
    collectionsCount,
    eventsCount,
    inquiries7d,
    upcomingEvts,
    pendingOrds,
    recentInq,
    uncertWorks,
    recentRes,
  ] = await Promise.all([
    admin.from("works").select("id", { count: "exact", head: true }).eq("artist_id", artistId),
    admin.from("works").select("id", { count: "exact", head: true }).eq("artist_id", artistId).eq("is_published", true),
    admin.from("works").select("id", { count: "exact", head: true }).eq("artist_id", artistId).eq("is_certified", true),
    admin.from("works").select("id", { count: "exact", head: true }).eq("artist_id", artistId).eq("is_for_sale", true),
    admin.from("collections").select("id", { count: "exact", head: true }).eq("artist_id", artistId),
    admin.from("events").select("id", { count: "exact", head: true }).eq("artist_id", artistId),
    admin.from("inquiries").select("id", { count: "exact", head: true }).eq("artist_id", artistId).gte("created_at", sevenDaysAgo),
    admin
      .from("events")
      .select("id, slug, title_es, starts_at, venue, city, max_capacity, current_reservations, is_published")
      .eq("artist_id", artistId)
      .gte("starts_at", nowIso)
      .order("starts_at", { ascending: true })
      .limit(3),
    admin
      .from("orders")
      .select("id, buyer_name, buyer_email, amount_usd, created_at, work_id")
      .eq("artist_id", artistId)
      .eq("status", "pending")
      .order("created_at", { ascending: false })
      .limit(5),
    admin
      .from("inquiries")
      .select("id, name, email, type, created_at, message")
      .eq("artist_id", artistId)
      .order("created_at", { ascending: false })
      .limit(5),
    admin
      .from("works")
      .select("id, slug, title_es, primary_image_url")
      .eq("artist_id", artistId)
      .eq("is_published", true)
      .eq("is_certified", false)
      .order("created_at", { ascending: false })
      .limit(5),
    admin
      .from("reservations")
      .select("id, reservation_code, name, email, attendees_count, status, created_at, event_id, events!inner(artist_id, title_es)")
      .eq("events.artist_id", artistId)
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  type ReservationRow = {
    id: string;
    reservation_code: string;
    name: string;
    email: string;
    attendees_count: number;
    status: string;
    created_at: string;
    event_id: string;
    events: { artist_id: string; title_es: string } | { artist_id: string; title_es: string }[] | null;
  };

  const recentReservationsFlat = ((recentRes.data ?? []) as ReservationRow[]).map((r) => {
    const ev = Array.isArray(r.events) ? r.events[0] : r.events;
    return {
      id: r.id,
      reservation_code: r.reservation_code,
      name: r.name,
      email: r.email,
      attendees_count: r.attendees_count,
      status: r.status,
      created_at: r.created_at,
      event_id: r.event_id,
      event_title: ev?.title_es ?? "—",
    };
  });

  return {
    counts: {
      works: worksCount.count ?? 0,
      published: publishedCount.count ?? 0,
      certified: certifiedCount.count ?? 0,
      forSale: forSaleCount.count ?? 0,
      collections: collectionsCount.count ?? 0,
      events: eventsCount.count ?? 0,
      inquiriesLast7d: inquiries7d.count ?? 0,
    },
    upcomingEvents: upcomingEvts.data ?? [],
    pendingOrders: pendingOrds.data ?? [],
    recentInquiries: recentInq.data ?? [],
    unceredWorks: uncertWorks.data ?? [],
    recentReservations: recentReservationsFlat,
  };
}
