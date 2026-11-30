import { GoogleGenAI } from "@google/genai";

export default async function handler(req, res) {
  const modelName = "gemini-3.5-flash-lite";
  // 1. Validate HTTP method
  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      error: "Method not allowed",
    });
  }

  try {
    // 2. Check API key
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is missing");
    }

    // 3. Initialize Gemini
    const ai = new GoogleGenAI({
      apiKey,
    });

    // 4. Receive data from frontend
    const { existingItinerary, travelPreference } = req.body || {};

    // 5. Validate incoming data
    if (!existingItinerary || !travelPreference) {
      return res.status(400).json({
        success: false,
        error: "Missing required trip information",
      });
    }

    const isValidTravelStyle =
      travelPreference !== null &&
      typeof travelPreference === "object" &&
      !Array.isArray(travelPreference) &&
      typeof travelPreference.id === "string" &&
      travelPreference.id.trim().length > 0;

    if (!isValidTravelStyle) {
      return res.status(400).json({
        success: false,
        error: "Please select a travel preference",
      });
    }

    // 6. Create prompt for itinerary regeneration
    const prompt = `
            You are WanderWise, an intelligent travel planner.

            EXISTING ITINERARY:
            ${JSON.stringify(existingItinerary)}

            USER'S NEW PREFERENCE:
            ${JSON.stringify(travelPreference)}

            INSTRUCTIONS:

            1. Generate a completely new itinerary for the entire trip.
            2. Follow the user's new preference.
            3. Keep the destination, dates, duration and travellers unchanged.
            4. Reconsider sightseeing places and activities.
            5. Reorganize the daily schedules.
            6. Consider realistic travel distances and timings.
            7. Generate a complete schedule for every day.
            8. Return the itinerary in the required JSON structure.


            ACTIVITY ALTERNATIVE RECOMMENDATIONS:

            For EVERY activity in the itinerary, generate at least 4
            relevant alternative recommendations inside its
            "recommendations" array.

            Recommendations must be based on the category of the
            original activity.

            CATEGORY-WISE RECOMMENDATION RULES:

            1. TRAVEL / SIGHTSEEING:
            - Suggest alternative tourist attractions, sightseeing
            locations, cultural experiences, or nearby activities.
            - Recommend places that are genuinely worth visiting
            in the given destination.
            - Consider geographical distance from the original activity.
            - Suggest alternatives that fit the original activity's
            time slot and remaining itinerary schedule.
            - Avoid suggesting the exact same place as the original.

            2. FOOD:
            - Suggest alternative restaurants, cafes, local food
            outlets, street food destinations, or dining experiences.
            - Consider the meal type (breakfast, lunch, dinner, snacks).
            - Recommend authentic local food experiences where possible.
            - Consider proximity to the itinerary's other activities.
            - Do not suggest sightseeing places in this category.

            3. BREAK / REST:
            - Suggest suitable relaxation and rest options such as
            peaceful gardens, parks, lakeside relaxation areas,
            wellness experiences, or comfortable places to take a break.
            - Consider the user's available time and travel schedule.
            - Prefer locations that do not require extensive travel.
            - Do not suggest demanding sightseeing activities.

            GENERAL RECOMMENDATION RULES:

            - Generate at least 4 different recommendations for
            EVERY activity, regardless of its category.
            - Every recommendation must belong to the same category
            as its parent activity.
            - Do not repeat recommendations within the same day.
            - Do not repeat the original activity as a recommendation.
            - Provide realistic descriptions explaining what makes
            each recommendation interesting or useful.
            - Include a suitable suggestedTime for every recommendation.
            - Ensure estimatedCostINR is a realistic approximate
            cost per person in Indian Rupees.
            - Use 0 when an activity is free.
            - The suggestedTime should fit the original activity's
            time slot or be a reasonable alternative slot.
            - Consider opening hours, travel time, geographical
            proximity, and the overall day itinerary.
            - Avoid recommending places that are too far away
            for the available time.
            - Never invent attractions, restaurants, or locations.
            - If reliable alternatives are limited, provide the best
            verified options and do not fabricate recommendations.

            SELECTION STATUS:
            - Every recommendation object must include an
            "isSelected" boolean property.
            - Set "isSelected" to false for every recommendation
            when initially generating the itinerary.
            - Do not automatically select any recommendation.
            - Only the user can select a recommendation.
            - Do not mark any recommendation as selected
            during itinerary generation.
  
            IMPORTANT:
            Recommendations are alternatives, not additional activities.
            Do not automatically add them to the existing itinerary.
            They should be returned for the user to choose from.

            `;

    // 7. Generate new itinerary using Gemini
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            destination: { type: "STRING" },
            durationDays: { type: "INTEGER" },
            summary: { type: "STRING" },
            days: {
              type: "ARRAY",
              items: {
                type: "OBJECT",
                properties: {
                  dayNumber: { type: "INTEGER" },
                  date: { type: "STRING" },
                  title: { type: "STRING" },
                  overview: { type: "STRING" },
                  activities: {
                    type: "ARRAY",
                    items: {
                      type: "OBJECT",
                      properties: {
                        time: { type: "STRING" },
                        placeName: { type: "STRING" },
                        category: { type: "STRING" },
                        description: { type: "STRING" },
                        estimatedCostINR: { type: "NUMBER" },
                        recommendations: {
                          type: "ARRAY",
                          items: {
                            type: "OBJECT",
                            properties: {
                              placeName: { type: "STRING" },
                              category: { type: "STRING" },
                              description: { type: "STRING" },
                              suggestedTime: { type: "STRING" },
                              estimatedCostINR: { type: "NUMBER" },
                              reason: { type: "STRING" },
                              isSelected: { type: "BOOLEAN" },
                            },
                            required: [
                              "placeName",
                              "category",
                              "description",
                              "suggestedTime",
                              "estimatedCostINR",
                              "reason",
                              "isSelected",
                            ],
                          },
                        },
                      },
                      required: [
                        "time",
                        "placeName",
                        "category",
                        "description",
                        "estimatedCostINR",
                        "recommendations",
                      ],
                    },
                  },
                  mealSuggestions: {
                    type: "ARRAY",
                    items: { type: "STRING" },
                  },
                },
                required: [
                  "dayNumber",
                  "date",
                  "title",
                  "overview",
                  "activities",
                  "mealSuggestions",
                ],
              },
            },
          },
          required: ["destination", "durationDays", "summary", "days"],
        },
      },
    });

    // 8. Check and parse AI response
    if (!response.text) {
      throw new Error("AI returned an empty response");
    }

    const newItinerary = JSON.parse(response.text);

    // 9. Return regenerated itinerary
    return res.status(200).json({
      success: true,
      modelUsed: modelName,
      message: "Itinerary regenerated successfully",
      itinerary: newItinerary,
    });
  } catch (error) {
    console.error("Regenerate Itinerary Error:", error);

    return res.status(500).json({
      success: false,
      modelUsed: modelName,
      error: error.message || "Unable to regenerate itinerary",
    });
  }
}
