import {
  ArrowLeft,
  Baby,
  Calendar,
  ChevronRight,
  Users,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AdjustItineraryModal from "../components/AdjustItineraryModal";

const TripSummary = () => {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDayNumber, setSelectedDayNumber] = useState(null);
  const [tripData, setTripData] = useState(() => {
    return JSON.parse(localStorage.getItem("tripData"));
  });

  const [itineraryData, setItineraryData] = useState(() => {
    return JSON.parse(localStorage.getItem("tripItineraryData"));
  });

  console.log("itineraryData", itineraryData);
  // if (!itineraryData) {
  //   return (
  //     <p className="p-4 text-red-500">
  //       No trip data found. Please go back and fill out the form.
  //     </p>
  //   );
  // }

  const handleNavigateToDayDetails = (dayNumber) => {
    navigate(`/itinerary/day/${dayNumber}`);
  };

  const handleViewPacking = () => {
    navigate("/packing-list");
  };

  const handleApplyNewPlan = (newPlan) => {
    setItineraryData(newPlan);
    localStorage.setItem("tripItineraryData", JSON.stringify(newPlan));
  };

  return (
    <div className="mx-auto px-6 py-16 text-left max-w-4xl">
      <span
        onClick={() => navigate("/")}
        className="inline-flex items-center gap-1.5 text-sm cursor-pointer mb-3 text-gray-600 hover:text-violet-600 transition-colors"
      >
        <ArrowLeft size={16} />
        <span>Back to Home</span>
      </span>
      <h1 className="text-2xl sm:text-5xl md:text-4xl font-extrabold text-gray-900 tracking-tight leading-tight">
        Your Trip to{" "}
        <span className="text-violet-600">{tripData?.destination}</span>
      </h1>
      <p className="font-dm text-lg md:text-md text-gray-600 mt-2 leading-relaxed">
        Planning from{" "}
        <span className="font-semibold">{tripData.startDate}</span> to{" "}
        <span className="font-semibold">{tripData.endDate}</span>
      </p>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-3 text-sm text-gray-600">
        <span className="inline-flex align-items-center gap-1.5">
          <Calendar size={16} className="text-violet-600" />
          <span>{itineraryData?.durationDays} Days</span>
        </span>
        <span className="hidden sm:inline text-gray-300">•</span>
        <span className="inline-flex items-center gap-1.5">
          <Users size={16} className="text-violet-600" />
          <span>{tripData.noOfAdult} Adults</span>
        </span>
        <span className="hidden sm:inline text-gray-300">•</span>
        <span className="inline-flex items-center gap-1.5">
          <Baby size={16} className="text-violet-600" />
          <span>{tripData.noOfChild} Child</span>
        </span>
        <span className="hidden sm:inline text-gray-300">•</span>
        <span className="inline-flex items-center gap-1.5">
          <Wallet size={16} className="text-violet-600" />
          <span>Approx. Budget: ${tripData.budget}</span>
        </span>
      </div>
      <div className="itinerary-section my-9">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Your Itinerary</h2>
          <p className="text-sm text-gray-500 mt-1">
            A curated day-by-day exploration plan for {tripData.destination}.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          {itineraryData?.days.map(({ dayNumber, title, overview }) => (
            <div
              key={dayNumber}
              onClick={() => handleNavigateToDayDetails(dayNumber)}
              className="group flex flex-col sm:flex-row items-stretch bg-white rounded-xl border border-gray-300 overflow-hidden shadow-sm hover:shadow-md transition duration-200 cursor-pointer sm:h-30"
            >
              {/* <div className="w-full sm:w-56 h-48 sm:h-full shrink-0 relative overflow-hidden bg-gray-100">
                <img
                  src={item.image}
                  alt={item.place}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition duration-300"
                />
              </div> */}

              <div className="flex-1 p-5 flex flex-col justify-center min-w-0">
                <h3 className="text-lg font-bold text-gray-900 group-hover:text-violet-600 transition truncate">
                  Day {dayNumber} – {title}
                </h3>
                <p className="text-sm text-gray-600 mt-1.5 leading-relaxed line-clamp-2">
                  {overview}
                </p>
              </div>

              <div className="px-5 py-4 sm:py-0 flex items-center justify-end sm:justify-center border-t sm:border-t-0 sm:border-l border-gray-100 shrink-0 sm:h-full">
                <div className="w-10 h-10 rounded-full bg-gray-50 group-hover:bg-violet-600 flex items-center justify-center text-gray-400 group-hover:text-white transition duration-200 shadow-sm">
                  <ChevronRight size={20} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-row gap-4">
        <button
          className="flex-1 bg-white text-violet-600 border border-violet-600 px-5 py-3 text-sm font-semibold  rounded-lg"
          onClick={handleViewPacking}
        >
          View Packaging list
        </button>
        <button
          className="flex-1 rounded-lg bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-70"
          onClick={() => setIsModalOpen(true)}
        >
          Make Changes
        </button>
      </div>

      {isModalOpen && (
        <AdjustItineraryModal
          existingItinerary={itineraryData}
          onApply={handleApplyNewPlan}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </div>
  );
};

export default TripSummary;
