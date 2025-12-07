"use client";

import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Ward = {
  id: string;
  name: string;
  code: string | null;
  created_at: string;
};

type Room = {
  id: string;
  ward_id: string | null;
  room_number: string;
  type: string | null;
  status: string | null;
  created_at: string;
};

type Bed = {
  id: string;
  room_id: string | null;
  bed_number: string;
  status: string | null;
  created_at: string;
};

type RoomVM = Room & {
  beds: Bed[];
};

type WardVM = Ward & {
  rooms: RoomVM[];
};

export function RoomManagement() {
  const supabase = getSupabaseBrowserClient();
  const [wards, setWards] = useState<WardVM[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function loadData() {
    setLoading(true);
    setErrorMsg(null);

    const [
      { data: wardData, error: wardError },
      { data: roomData, error: roomError },
      { data: bedData, error: bedError },
    ] = await Promise.all([
      supabase
        .from("wards")
        .select("id, name, code, created_at")
        .order("name", { ascending: true }),
      supabase
        .from("rooms")
        .select("id, ward_id, room_number, type, status, created_at")
        .order("room_number", { ascending: true }),
      supabase
        .from("beds")
        .select("id, room_id, bed_number, status, created_at")
        .order("bed_number", { ascending: true }),
    ]);

    const firstErrorMessage =
      wardError?.message || roomError?.message || bedError?.message;

    if (firstErrorMessage) {
      console.error(`Room management error: ${firstErrorMessage}`);

      setErrorMsg(firstErrorMessage || "Failed to load room data.");
      setWards([]);
      setLoading(false);
      return;
    }

    const roomsById = new Map<string, RoomVM>();
    (roomData ?? []).forEach((r) => {
      roomsById.set(r.id, { ...r, beds: [] });
    });

    (bedData ?? []).forEach((b) => {
      if (!b.room_id) return;
      const room = roomsById.get(b.room_id);
      if (room) {
        room.beds.push(b);
      }
    });

    const wardsVM: WardVM[] = (wardData ?? []).map((w) => {
      const roomsForWard: RoomVM[] = [];
      roomsById.forEach((room) => {
        if (room.ward_id === w.id) {
          roomsForWard.push(room);
        }
      });
      return { ...w, rooms: roomsForWard };
    });

    setWards(wardsVM);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Rooms &amp; beds</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-sm text-slate-500">
            Loading wards, rooms and beds...
          </p>
        ) : errorMsg ? (
          <p className="text-sm text-red-600">Error: {errorMsg}</p>
        ) : wards.length === 0 ? (
          <p className="text-sm text-slate-500">
            No wards configured yet. You can seed wards, rooms and beds in
            Supabase and they will appear here automatically.
          </p>
        ) : (
          <div className="space-y-4">
            {wards.map((w) => (
              <div
                key={w.id}
                className="border border-slate-200 rounded-md p-3 bg-white"
              >
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      {w.name}
                    </div>
                    {w.code && (
                      <div className="text-xs text-slate-500">
                        Code: {w.code}
                      </div>
                    )}
                  </div>
                  <div className="text-xs text-slate-400">
                    Created: {new Date(w.created_at).toLocaleString()}
                  </div>
                </div>

                {w.rooms.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No rooms in this ward.
                  </p>
                ) : (
                  <div className="space-y-2 mt-2">
                    {w.rooms.map((r) => (
                      <div
                        key={r.id}
                        className="border border-slate-100 rounded-md p-2 bg-slate-50"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-xs font-medium text-slate-900">
                              Room {r.room_number}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {r.type ?? "Standard"} ·{" "}
                              {r.status ?? "unknown status"}
                            </div>
                          </div>
                          <div className="text-[11px] text-slate-400">
                            Created: {new Date(r.created_at).toLocaleString()}
                          </div>
                        </div>

                        {r.beds.length === 0 ? (
                          <p className="mt-1 text-[11px] text-slate-500">
                            No beds configured for this room.
                          </p>
                        ) : (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {r.beds.map((b) => (
                              <span
                                key={b.id}
                                className={[
                                  "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] border",
                                  b.status === "occupied"
                                    ? "bg-red-50 border-red-200 text-red-700"
                                    : b.status === "reserved"
                                    ? "bg-amber-50 border-amber-200 text-amber-700"
                                    : "bg-emerald-50 border-emerald-200 text-emerald-700",
                                ].join(" ")}
                              >
                                Bed {b.bed_number}
                                {b.status && (
                                  <span className="ml-1 opacity-80">
                                    · {b.status}
                                  </span>
                                )}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
