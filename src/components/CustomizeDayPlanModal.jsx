import { Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function CustomizeDayPlanModal({
  activities = [],
  isOpen,
  onClose,
  onSave,
}) {
  const [expandedId, setExpandedId] = useState(null);
  const [updatedActivities, setUpdatedActivities] = useState([]);

  // Initialize modal draft whenever it opens or activities change
  useEffect(() => {
    if (isOpen) {
      setUpdatedActivities(activities ?? []);
      setExpandedId(null);
    }
  }, [activities, isOpen]);

  if (!isOpen) return null;

  // Select one recommendation for the clicked activity only
  const handleRecommendationSelection = (
    activityIndex,
    recommendationIndex,
  ) => {
    setUpdatedActivities((prev) =>
      prev.map((activity, index) => {
        if (index !== activityIndex) return activity;

        const selectedRecommendation =
          activity.recommendations[recommendationIndex];

        return {
          ...activity,

          // Replace existing activity details
          placeName: selectedRecommendation.placeName,
          description: selectedRecommendation.description,
          image: selectedRecommendation.image,

          // Preserve recommendations and update selection
          recommendations: activity.recommendations.map(
            (recommendation, recIndex) => ({
              ...recommendation,
              isSelected: recIndex === recommendationIndex,
            }),
          ),
        };
      }),
    );
  };

  const handleRemoveActivity = (activityIndex) => {
    setUpdatedActivities((prev) =>
      prev.filter((_, index) => index !== activityIndex),
    );
    toast.success("Activity removed successfully");
  };

  // Save updated activities to parent
  const handleSaveChanges = () => {
    onSave?.(updatedActivities);
    onClose();
  };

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
            {updatedActivities.map((plan, activityIndex) => {
              const isExpanded = expandedId === activityIndex;

              return (
                <div
                  key={activityIndex}
                  className="flex flex-col rounded-xl border border-gray-200"
                >
                  {/* Activity Details */}
                  <div className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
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
                    </div>

                    {/* Expand / Collapse */}
                    <button
                      onClick={() =>
                        setExpandedId(isExpanded ? null : activityIndex)
                      }
                      className="rounded-lg border border-violet-200 px-3 py-2 text-sm text-violet-700 hover:bg-violet-50"
                    >
                      {isExpanded ? "Close" : "Change"}
                    </button>
                    <button
                      className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-red-600 transition hover:bg-slate-50"
                      onClick={() => handleRemoveActivity(activityIndex)}
                    >
                      {/* <Trash2 size={18} /> */}
                      <span>Remove</span>
                    </button>
                  </div>

                  {/* Recommendations Section */}
                  <div
                    className={`grid transition-all duration-300 ease-in-out ${
                      isExpanded
                        ? "mt-2 grid-rows-[1fr] opacity-100"
                        : "mt-0 grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="min-h-0 overflow-hidden">
                      <div className="border-t border-gray-200 p-4">
                        <h4 className="text-sm font-semibold text-gray-800">
                          Recommended alternatives
                        </h4>

                        <p className="mt-1 text-xs text-gray-500">
                          Choose an option to replace {plan.placeName}.
                        </p>

                        <div className="mt-3 space-y-2">
                          {(plan.recommendations ?? []).map(
                            (option, recommendationIndex) => (
                              <button
                                key={recommendationIndex}
                                type="button"
                                onClick={() =>
                                  handleRecommendationSelection(
                                    activityIndex,
                                    recommendationIndex,
                                  )
                                }
                                className={`flex w-full items-center gap-3 rounded-lg border p-2 text-left transition ${
                                  option.isSelected
                                    ? "border-violet-500 bg-violet-50 ring-2 ring-violet-100"
                                    : "border-gray-200 bg-white hover:border-violet-300"
                                }`}
                              >
                                <img
                                  src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=300"
                                  alt={option.placeName}
                                  className="h-14 w-14 rounded-lg object-cover"
                                />

                                <div className="min-w-0 flex-1">
                                  <h5 className="text-sm font-medium text-gray-800">
                                    {option.placeName}
                                  </h5>

                                  <p className="text-xs text-gray-500">
                                    {option.suggestedTime} ·{" "}
                                    {option.description}
                                  </p>
                                </div>

                                {option.isSelected ? (
                                  <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-700">
                                    ✓ Selected
                                  </span>
                                ) : (
                                  <span className="text-xs text-violet-700">
                                    Select
                                  </span>
                                )}
                              </button>
                            ),
                          )}

                          {(plan.recommendations ?? []).length === 0 && (
                            <p className="text-sm text-gray-500">
                              No recommendations available.
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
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
            onClick={handleSaveChanges}
            className="rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-violet-700"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
