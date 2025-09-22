export default function SessionCard({ s, onBook, loading }) {
  const { _id, date, timeSlot, availableSlots, doctor } = s;
  const d = new Date(date).toLocaleDateString();

  return (
    <div className="border rounded-xl p-4 bg-white shadow-sm flex items-center justify-between">
      <div>
        <div className="font-medium">{doctor?.name || "Doctor"}</div>
        <div className="text-sm text-gray-600">{d} • {timeSlot}</div>
        <div className="text-sm mt-1">
          Available: <span className={availableSlots ? "text-emerald-600" : "text-rose-600"}>
            {availableSlots}
          </span>
        </div>
      </div>
      <button
        disabled={loading || availableSlots <= 0}
        onClick={() => onBook(_id)}
        className={`px-4 py-2 rounded-lg ${availableSlots > 0 ? "bg-[#08CB00] text-white" : "bg-gray-300 text-gray-600 cursor-not-allowed"}`}
      >
        {loading ? "Booking..." : "Book"}
      </button>
    </div>
  );
}
