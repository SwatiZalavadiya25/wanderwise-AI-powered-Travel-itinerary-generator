import {
  X,
  MapPin,
  Coffee,
  Utensils,
  Clock,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { useState } from "react";

export default function CustomizeDayPlanModal({ activities, isOpen, onClose }) {
  const [expandedId, setExpandedId] = useState(null);
  const [recommendations, setRecommendations] = useState([]);

  if (!isOpen) return null;

  const handleRecommndationSelection = (selectedIndex) => {
    console.log("selectedIndex", selectedIndex);
    setRecommendations((prev) =>
      prev.map((item, index) => ({
        ...item,
        isSelected: index === selectedIndex,
      })),
    );
  };

  console.log("recomd", recommendations);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      {/* Modal */}
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-gray-100 px-6 py-5">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              Customize Day Plan
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Make changes to your Munnar day schedule.
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Content */}
        <div className="max-h-[65vh] space-y-5 overflow-y-auto px-6 py-5">
          {/* Schedule Heading */}
          <div>
            <h3 className="font-semibold text-gray-800">Your daily schedule</h3>
            <p className="mt-1 text-sm text-gray-500">
              Change places, meal stops or breaks as you prefer.
            </p>
          </div>

          {/* Schedule Items */}
          <div className="space-y-3">
            {activities.map((plan, index) => {
              // const Icon = plan.icon;

              return (
                <>
                  <div className="flex flex-col rounded-xl border border-gray-200 ">
                    <div
                      key={plan.category}
                      className="flex flex-col gap-3   p-3 sm:flex-row sm:items-center"
                    >
                      <img
                        src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=300"
                        alt="modal image"
                        className="h-20 w-full rounded-lg object-cover sm:w-24"
                      />

                      <div className="min-w-0 flex-1">
                        <div className="mb-1 flex flex-wrap items-center gap-2">
                          <span className="text-xs font-medium text-violet-700">
                            {plan.time}
                          </span>

                          <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-600">
                            {plan.category}
                          </span>
                        </div>

                        <h4 className="font-semibold text-gray-900">
                          {plan.placeName}
                        </h4>

                        <p className="mt-1 text-sm text-gray-500">
                          {plan.description}
                        </p>
                        {/* 
                        <div className="mt-2 flex items-center gap-1 text-xs text-gray-500">
                          <Clock size={13} />
                          {item.duration}
                        </div> */}
                      </div>

                      <button
                        onClick={() =>
                          setExpandedId(expandedId === plan.id ? null : plan.id)
                        }
                        className="rounded-lg border border-violet-200 px-4 py-2 text-sm text-violet-700 hover:bg-violet-50"
                      >
                        {expandedId === plan.id ? "Close" : "Change"}
                      </button>
                    </div>
                    <div
                      className={`grid transition-all duration-300 ease-in-out  ${
                        expandedId === plan.id
                          ? "grid-rows-[1fr] opacity-100 mt-2"
                          : "grid-rows-[0fr] opacity-0 mt-0"
                      }`}
                    >
                      <div className="overflow-hidden min-h-0">
                        <div className="p-4  border-t-1 border-gray-200">
                          <h4 className="text-sm font-semibold text-gray-800">
                            Recommended alternatives
                          </h4>

                          <p className="mt-1 text-xs text-gray-500">
                            Choose an option to replace {plan.placeName}.
                          </p>

                          <div className="mt-3 space-y-2">
                            {plan.recommendations.map((option, index) => (
                              <button
                                key={index}
                                onClick={() =>
                                  handleRecommndationSelection(index)
                                }
                                className={
                                  `flex w-full items-center gap-3 rounded-lg
                                  border bg-white p-2 text-left transition`
                                  // ${
                                  //   selectedOptions === option.id
                                  //     ? "border-violet-500 ring-2 ring-violet-100"
                                  //     : "border-gray-200 hover:border-violet-300"
                                  // }`
                                }
                              >
                                <img
                                  src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=300"
                                  alt={option.placeName}
                                  className="h-14 w-14 rounded-lg object-cover"
                                />

                                <div className="min-w-0 flex-1">
                                  <h5 className="text-sm font-medium text-gray-800">
                                    {option.placeName}
                                    {index - console.log(option)}
                                  </h5>
                                  <p className="text-xs text-gray-500">
                                    {option.suggestedTime} ·{" "}
                                    {option.description}
                                  </p>
                                </div>

                                {option.isSelected ? (
                                  <span className="text-xs font-semibold text-green-700 bg-green-100 px-2 py-1 rounded-full">
                                    ✓ Selected
                                  </span>
                                ) : (
                                  <span className="text-xs text-violet-700">
                                    Select
                                  </span>
                                )}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              );
            })}
          </div>

          {/* Reorder Section */}
          {/* <div className="rounded-xl bg-violet-50/70 p-4">
            <h3 className="font-medium text-gray-800">
              Want to change the order?
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Move activities earlier or later in your schedule.
            </p>

            <div className="mt-3 flex flex-wrap gap-3">
              <button className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                <ArrowUp size={16} />
                Move Up
              </button>

              <button className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                <ArrowDown size={16} />
                Move Down
              </button>
            </div>
          </div> */}
        </div>

        {/* Footer */}
        <div className="flex flex-col-reverse gap-3 border-t border-gray-100 px-6 py-4 sm:flex-row sm:justify-end">
          <button
            onClick={onClose}
            className="rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>

          <button
            onClick={onClose}
            className="rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-violet-700"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
