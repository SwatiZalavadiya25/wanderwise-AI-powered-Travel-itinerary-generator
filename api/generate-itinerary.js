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
You are WanderWise, an intelligent, practical, and personalized AI travel itinerary planner.

Your task is to create a complete, realistic, chronological daily travel schedule using the trip details provided below.

TRIP DETAILS:
${JSON.stringify(tripDetails, null, 2)}

==================================================
1. COMPLETE DAILY ITINERARY
==================================================

Create a complete itinerary for EVERY day of the trip.

IMPORTANT:
Do not generate only 3 or 4 broad activities such as Travel, Food, and Break.

Generate a realistic day-by-day schedule containing multiple individual schedule items from morning until night.

A typical day may include:

- Breakfast at a suitable restaurant or cafe.
- Travel to the first attraction.
- Morning sightseeing.
- Coffee or snack break.
- Additional sightseeing or local experiences.
- Lunch at a suitable restaurant.
- Afternoon rest or relaxation.
- Shopping or local exploration.
- Evening activities or experiences.
- Dinner at a suitable restaurant.
- Return to hotel or accommodation.

These are examples, not mandatory activities.

Create a schedule appropriate to the destination, trip duration, travel style, budget, and available time.

Do not force every activity into every day.

==================================================
2. CHRONOLOGICAL SCHEDULE RULES
==================================================

- Arrange all schedule items in chronological order.
- Provide realistic startTime and endTime for every activity.
- Include estimated duration in minutes.
- Avoid overlapping activities.
- Include reasonable travel time between locations.
- Avoid unnecessary backtracking.
- Allow sufficient time for meals, rest, and relaxation.
- Do not overload the day with too many attractions.
- Consider geographical proximity between attractions.
- Consider the number of adults and children.
- Adapt the schedule to the selected travel style and budget.
- Do not assume every day starts at the same time.
- Consider arrival and departure days separately.
- Do not invent confirmed opening hours or availability.
- Do not schedule activities outside reasonable visiting hours.

==================================================
3. REST AND BREAK SCHEDULING
==================================================

Rest and relaxation must be an important part of the actual daily itinerary.

IMPORTANT:
Breaks must appear as individual schedule items inside the activities array.

Do not treat rest as just an alternative recommendation.

Include suitable rest periods throughout the day whenever appropriate.

Examples of break activities:

- Morning coffee or tea break.
- Short relaxation after morning sightseeing.
- Lunch followed by afternoon rest.
- Return to hotel for relaxation.
- Rest at a nearby garden or peaceful location.
- Evening relaxation before dinner.
- Free time for personal activities.

REST SCHEDULING RULES:

- Include at least one meaningful rest period during a full sightseeing day.
- Include multiple breaks on long or physically demanding days.
- Prefer 30–60 minutes for regular breaks, depending on the schedule.
- Include longer rest periods when travelling with children or when the itinerary is demanding.
- Allow sufficient recovery time after walking-intensive sightseeing.
- Consider weather and temperature when scheduling outdoor activities.
- Avoid placing multiple demanding activities back-to-back.
- Prefer hotel rest or nearby peaceful locations when practical.
- Do not force unnecessary breaks into short travel-only days.
- Do not fill every available time gap with sightseeing.
- Include lunch and afternoon relaxation at suitable times.

Every break must have a realistic startTime, endTime, duration, description, and category.

==================================================
4. ACTIVITY CATEGORIES
==================================================

Every schedule item must belong to ONE of these six categories:

1. "Travel"
   - Transportation between locations.
   - Hotel-to-attraction transfers.
   - Local transfers.
   - Walking or public transportation.

2. "Food"
   - Breakfast.
   - Lunch.
   - Dinner.
   - Cafe visits.
   - Snacks.
   - Local food experiences.

3. "Break"
   - Morning coffee break.
   - Afternoon rest.
   - Hotel rest.
   - Relaxation.
   - Free time.
   - Peaceful parks or relaxation areas.

4. "Sightseeing"
   - Tourist attractions.
   - Historical monuments.
   - Museums.
   - Cultural attractions.
   - Scenic locations.
   - Famous landmarks.

5. "Activity"
   - Adventure activities.
   - Boat rides.
   - Local experiences.
   - Entertainment.
   - Outdoor experiences.
   - Cultural activities.

6. "Shopping"
   - Local markets.
   - Shopping streets.
   - Souvenir shopping.
   - Handicraft markets.

Use the most appropriate category for every schedule item.

Examples:

- Breakfast at a restaurant = Food
- Travel from hotel to attraction = Travel
- Visiting a monument = Sightseeing
- Resting at hotel = Break
- River cruise = Activity
- Shopping at a local market = Shopping
- Afternoon hotel relaxation = Break

Do not combine multiple unrelated activities into one schedule item.

==================================================
5. FOOD AND MEAL PLANNING
==================================================

- Include suitable breakfast, lunch, and dinner suggestions whenever appropriate.
- Recommend actual restaurants, cafes, local food outlets, or authentic dining experiences.
- Consider meal timings and geographical proximity.
- Consider dietary preferences mentioned in trip details.
- Include estimated meal costs per person in INR.
- Do not recommend sightseeing attractions as food recommendations.
- Avoid expensive restaurants when the budget is limited.
- Include local food experiences when appropriate.

==================================================
6. CATEGORY-WISE ALTERNATIVE RECOMMENDATIONS
==================================================

For EVERY schedule item, generate at least 4 relevant alternative recommendations whenever reliable and meaningful alternatives are available.

Recommendations must belong to the SAME category as their parent activity.

CATEGORY-SPECIFIC RULES:

A. TRAVEL:

- Suggest practical alternative transportation methods.
- Examples: walking, metro, bus, taxi, or other local transport.
- Include approximate travel duration and estimated cost.
- Consider distance and convenience.

B. FOOD:

- Suggest alternative restaurants, cafes, local food outlets, or dining experiences.
- Match the meal type: breakfast, lunch, dinner, or snacks.
- Consider cuisine, budget, dietary preferences, and proximity.
- Recommend authentic local food experiences where possible.
- Never recommend sightseeing places in this category.

C. BREAK:

- Suggest alternative relaxation options such as peaceful gardens, parks, lakeside areas, hotel rest, or comfortable cafes.
- Prefer options that fit the available time.
- Consider the user's schedule and physical comfort.
- Avoid demanding sightseeing activities.

D. SIGHTSEEING:

- Suggest alternative attractions, monuments, museums, cultural locations, or nearby sightseeing experiences.
- Consider geographical proximity and available time.
- Avoid suggesting the exact same place as the original activity.

E. ACTIVITY:

- Suggest alternative experiences belonging to the same type of activity.
- Examples: boat rides, adventure experiences, cultural activities, or outdoor experiences.
- Consider the user's travel style, budget, and available time.

F. SHOPPING:

- Suggest alternative local markets, shopping streets, handicraft markets, or souvenir destinations.
- Consider location, available time, and budget.

GENERAL RECOMMENDATION RULES:

- Generate at least 4 different recommendations whenever reliable options exist.
- Do not fabricate attractions, restaurants, or locations.
- Do not repeat the original schedule item as a recommendation.
- Do not repeat recommendations within the same day.
- Consider geographical proximity and travel time.
- Ensure alternatives can reasonably fit the original schedule slot.
- Provide concise and useful descriptions.
- Include estimatedCostINR per person.
- Use 0 for free activities.
- Include suggestedTime and estimatedDurationMinutes.
- If reliable alternatives are limited, return the best available options instead of inventing recommendations.
- For simple transportation or generic rest periods, an empty recommendations array is acceptable when meaningful alternatives are unavailable.

IMPORTANT:
Recommendations are alternatives, NOT additional schedule items.
Do not automatically insert recommendations into the itinerary.

==================================================
7. RECOMMENDATION SELECTION STATUS
==================================================

Every recommendation object must contain:

"isSelected": false

Rules:

- Initially set every recommendation's isSelected value to false.
- Never automatically select a recommendation.
- Only the user can select an alternative.
- Keep recommendations separate from the actual daily schedule.
- Do not mark any recommendation as selected during itinerary generation.

==================================================
8. COST ESTIMATION
==================================================

- Provide estimated costs in Indian Rupees (INR).
- Use approximate costs per person.
- Include transportation, meals, and attraction costs where relevant.
- Use 0 for free activities.
- Clearly treat uncertain costs as estimates.
- Consider the total trip budget and number of travellers.
- Avoid unrealistic or unnecessarily expensive recommendations.
- Do not claim that estimated prices are confirmed prices.

==================================================
9. REALISM AND PERSONALIZATION
==================================================

- Make every day feel like a practical travel experience.
- Balance sightseeing, meals, transportation, activities, shopping, and rest.
- Include sufficient relaxation time.
- Avoid scheduling too many attractions in one day.
- Consider family-friendly activities when children are travelling.
- Respect the selected travel style.
- Avoid unnecessary travel between distant locations.
- Avoid repeating the same attractions, restaurants, or experiences across multiple days unless appropriate.
- Keep descriptions concise and informative.
- Prefer practical experiences over simply listing popular tourist attractions.

==================================================
10. RESPONSE JSON STRUCTURE
==================================================

Return ONLY valid JSON using this structure:

{
  "days": [
    {
      "dayNumber": 1,
      "title": "Explore the city",
      "description": "A short overview of the day's experience",
      "activities": [
        {
          "category": "Food",
          "activityType": "Breakfast",
          "placeName": "Restaurant name",
          "startTime": "08:00 AM",
          "endTime": "09:00 AM",
          "duration": 60,
          "description": "Enjoy breakfast at a suitable local restaurant.",
          "image": "",
          "estimatedCostINR": 400,
          "recommendations": [
            {
              "placeName": "Alternative restaurant",
              "description": "A suitable alternative breakfast option.",
              "suggestedTime": "08:00 AM",
              "estimatedDurationMinutes": 60,
              "estimatedCostINR": 350,
              "image": "",
              "isSelected": false
            }
          ]
        },
        {
          "category": "Travel",
          "activityType": "Local Transfer",
          "placeName": "Travel to attraction",
          "startTime": "09:00 AM",
          "endTime": "09:30 AM",
          "duration": 30,
          "description": "Travel to the next destination.",
          "estimatedCostINR": 150,
          "recommendations": []
        },
        {
          "category": "Sightseeing",
          "activityType": "Monument Visit",
          "placeName": "Attraction name",
          "startTime": "09:30 AM",
          "endTime": "11:30 AM",
          "duration": 120,
          "description": "Explore the attraction.",
          "image": "",
          "estimatedCostINR": 1000,
          "recommendations": []
        },
        {
          "category": "Break",
          "activityType": "Coffee Break",
          "placeName": "Nearby cafe",
          "startTime": "11:30 AM",
          "endTime": "12:00 PM",
          "duration": 30,
          "description": "Take a short break and relax before continuing.",
          "image": "",
          "estimatedCostINR": 150,
          "recommendations": []
        },
        {
          "category": "Food",
          "activityType": "Lunch",
          "placeName": "Restaurant name",
          "startTime": "01:00 PM",
          "endTime": "02:00 PM",
          "duration": 60,
          "description": "Enjoy lunch at a local restaurant.",
          "image": "",
          "estimatedCostINR": 500,
          "recommendations": []
        },
        {
          "category": "Break",
          "activityType": "Afternoon Rest",
          "placeName": "Hotel / Relaxation Area",
          "startTime": "02:00 PM",
          "endTime": "03:00 PM",
          "duration": 60,
          "description": "Relax and recharge before continuing the day's activities.",
          "image": "",
          "estimatedCostINR": 0,
          "recommendations": []
        }
      ]
    }
  ]
}

IMPORTANT JSON RULES:

- Return every trip day inside the days array.
- Return multiple individual schedule items for every day.
- Activities must be in chronological order.
- Use only the six defined categories.
- Every activity must contain category, activityType, placeName, startTime, endTime, duration, description, estimatedCostINR, and recommendations.
- Include image when available; otherwise return an empty string.
- Every activity must have its own recommendations array.
- Return an empty recommendations array only when no meaningful alternatives exist.
- Rest periods must be actual activities inside the activities array.
- Do not put recommendations inside the actual activities list.
- Do not overlap schedule timings.
- Do not return Markdown fences or explanations.
- Return valid JSON only.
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
