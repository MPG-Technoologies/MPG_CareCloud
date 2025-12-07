import { PageHeader } from "@/components/ui/page-header";
import { RoomManagement } from "@/components/features/rooms/RoomManagement";

export default function RoomsPage() {
  return (
    <div className="space-y-4">
      <PageHeader
        title="Rooms & beds"
        description="View configured wards, rooms, and beds across the hospital."
      />
      <RoomManagement />
    </div>
  );
}
