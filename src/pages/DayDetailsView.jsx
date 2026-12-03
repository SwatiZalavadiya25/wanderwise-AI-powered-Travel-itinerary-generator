import {
  ArrowLeft,
  Clock,
  Notebook,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import CustomizeDayPlanModal from "../components/CustomizeDayPlanModal";
import AskAiPanel from "../components/AskAIPanel";
import { toast } from "sonner";

const DayDetailsView = () => {
  const navigate = useNavigate();
  const { dayNumber } = useParams();

  const [isCustomizeModalOpen, setIsCustomiseModalOpen] = useState(false);
  const [activities, setActivities] = useState([]);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [itineraryData, setItineraryData] = useState(() => {
    return JSON.parse(localStorage.getItem("tripItineraryData"));
  });

  console.log("itineraryData", itineraryData);
  const selectedDay = itineraryData.days.find(
    (d) => Number(d.dayNumber) === Number(dayNumber),
  );

  const selectedDayIndex = itineraryData.days.findIndex(
    (d) => Number(d.dayNumber) === Number(dayNumber),
  );

  const handleSaveChanges = (updatedActivities) => {
    setItineraryData((prev) => {
      const updatedItinerary = {
        ...prev,
        days: prev.days.map((day) =>
          day.dayNumber === Number(dayNumber)
            ? { ...day, activities: updatedActivities }
            : day,
        ),
      };

      localStorage.setItem(
        "tripItineraryData",
        JSON.stringify(updatedItinerary),
      );

      return updatedItinerary;
    });

    setIsCustomiseModalOpen(false);
    toast.success("Day plan Updated");
  };

  if (!itineraryData) {
    return (
      <p className="p-4 text-red-500">
        No trip data found. Please go back and fill out the form.
      </p>
    );
  }

  return (
    <div className="mx-auto px-6 py-16 text-left max-w-4xl">
      <span
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm cursor-pointer mb-5 text-gray-600 hover:text-violet-600 transition-colors"
      >
        <ArrowLeft size={16} />
        <span>Back to Itinerary</span>
      </span>

      <div className="w-full h-70 rounded-xl overflow-hidden shadow-sm border border-gray-200/80 bg-gray-100 relative group">
        <img
          src="https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=600&q=80"
          alt="banner image"
          className="w-full h-full object-cover object-[center_30%] transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      <div className="day-details-content mt-6">
        <h1 className="text-2xl sm:text-5xl md:text-4xl font-extrabold text-gray-900 tracking-tight leading-tight">
          Day {selectedDay.dayNumber} – {selectedDay.title}
        </h1>
        <p className="font-dm text-lg md:text-md text-gray-600 mt-2 leading-relaxed">
          {selectedDay.overview}
        </p>

        {/* Schedule & Activities Section */}
        <div className="itinerary-section mt-12">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              Today's Schedule & Activities
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Curated timeline with sightseeing, meals, and rest breaks for Day{" "}
              {selectedDay.dayNumber}
            </p>
          </div>

          <div className="flex flex-col gap-4">
            {selectedDay.activities.map((activity, index) => (
              <div
                key={index}
                className="p-2 group flex flex-col sm:flex-row items-stretch bg-white rounded-xl border border-gray-300 overflow-hidden"
              >
                <div className="size-25 overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=600&q=80"
                    alt="card image"
                    className="w-full h-full object-cover rounded-xl object-center"
                  />
                </div>

                <div className="flex-1 px-5 flex flex-col justify-center min-w-0">
                  <div className="flex flex-wrap gap-2">
                    <span className="flex items-center gap-1 text-xs font-medium text-violet-700">
                      {activity.time}
                    </span>
                    <span
                      className={`rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-600`}
                    >
                      {activity.category}
                    </span>
                  </div>
                  <h3 className="text-md font-bold text-gray-900 truncate">
                    {activity.placeName}
                  </h3>
                  <p className="text-sm mt-1 text-gray-600 leading-relaxed line-clamp-2">
                    {activity.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-row gap-4 mt-4">
            <button
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-5 py-3 text-sm font-semibold text-green-600 transition hover:bg-slate-50"
              onClick={() => setIsCustomiseModalOpen(true)}
            >
              <SlidersHorizontal size={18} />
              <span>Customize day plan</span>
            </button>
          </div>
        </div>
      </div>

      {/* <CustomizeDayPlanModal
        activities={selectedDay.activities}
        isOpen={isCustomizeModalOpen}
        onClose={() => setIsCustomiseModalOpen(false)}
      /> */}

      <CustomizeDayPlanModal
        activities={selectedDay.activities}
        isOpen={isCustomizeModalOpen}
        onClose={() => setIsCustomiseModalOpen(false)}
        onSave={handleSaveChanges}
      />

      <AskAiPanel />
    </div>
  );
};

export default DayDetailsView;
