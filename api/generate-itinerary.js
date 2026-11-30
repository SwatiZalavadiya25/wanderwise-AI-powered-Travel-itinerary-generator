// Import Gemini SDK  (Make GoogleGenAI available)
import { GoogleGenAI } from "@google/genai";

// Create your API handler
export default async function handler(req, res) {
  // Validate HTTP method (Allow POST requests only)
  const modelName = "gemini-3.5-flash-lite";

  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      error: "Method not allowed",
    });
  }

  // Start try-catch (Handle API errors safely)
  try {
    // initialize Gemini (Connect your backend to Gemini)
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is missing");
    }

    // Receive frontend data /Receive request data
    const {
      destination,
      startDate,
      endDate,
      noOfAdult,
      noOfChild,
      travelStyle,
      budget,
    } = req.body || {};

    if (
      !destination ||
      !startDate ||
      !endDate ||
      Number(noOfAdult) < 1 ||
      Number(budget) <= 0
    ) {
      return res.status(400).json({
        success: false,
        error: "Please provide valid trip details.",
      });
    }

    const start = new Date(`${startDate}T00:00:00Z`);
    const end = new Date(`${endDate}T00:00:00Z`);

    const durationDays = Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;

    if (durationDays < 1 || !Number.isFinite(durationDays)) {
      return res.status(400).json({
        success: false,
        error: "Invalid travel dates.",
      });
    }

    const tripDetails = {
      destination,
      startDate,
      endDate,
      durationDays,
      adults: Number(noOfAdult),
      children: Number(noOfChild),
      travelStyle,
      totalBudgetINR: Number(budget),
    };

    // Create AI prompt (Tell Gemini exactly what to regenerate)
    const prompt = `
You are WanderWise, an intelligent travel itinerary planner.

Create a practical and personalized travel itinerary using these trip details:

${JSON.stringify(tripDetails, null, 2)}

Instructions:
1. Create a complete itinerary for every day of the trip.
2. Arrange activities in morning, afternoon and evening order.
3. Recommend suitable attractions and experiences.
4. Consider the selected travel style and total budget.
5. Keep the schedule realistic and avoid too many activities in one day.
6. Consider the number of adults and children.
7. Provide meal suggestions.
8. Provide estimated costs in Indian Rupees (INR).
9. Do not invent confirmed opening hours or availability.
10. Keep descriptions concise and useful.
11. If exact costs are uncertain, clearly treat them as estimates.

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

    const ai = new GoogleGenAI({ apiKey });

    // Call gemini API (end the prompt and request JSON output)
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

    // Parse AI response (Convert the response into JavaScript data)
    const itinerary = JSON.parse(response.text);

    // Return response to frontend
    return res.status(200).json({
      success: true,
      modelUsed: modelName,
      itinerary,
    });
  } catch (error) {
    console.error("WanderWise Itinerary Error:", error);

    return res.status(500).json({
      success: false,
      modelUsed: modelName,
      error: error.message || "Unable to generate itinerary.",
    });
  }
}
