import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: "" });

export const generateTripMatches = async (user, trips) => {
    const hasProfile =
        user?.bio?.trim() ||
        user?.hobbies?.length ||
        user?.favoritePlaces?.length;

    if (!hasProfile || trips.length === 0) return { matches: [] };

    const prompt = `
You are a travel matching AI.

Match the user's travel preferences with available trips.

USER:
${JSON.stringify(
        {
            bio: user.bio || "",
            hobbies: user.hobbies || [],
            favoritePlaces: user.favoritePlaces || []
        },
        null,
        2
    )}

AVAILABLE TRIPS:
${JSON.stringify(
        trips.map((trip) => ({
            tripId: trip._id.toString(),
            destination: trip.destination,
            startDate: trip.startDate,
            endDate: trip.endDate,
            duration: trip.duration,
            travelModes: trip.travelModes,
            hotelPreference: trip.hotelPreference,
            budget: trip.budget,
            description: trip.description
        })),
        null,
        2
    )}

TASK:
Find trips that are genuinely relevant to the user.

Consider: hobbies, favorite places, travel interests in bio, destination,
trip description, travel mode, hotel preference, budget, duration.

Do NOT invent user preferences.

Return ONLY valid JSON in this format:
{
  "matches": [
    { "tripId": "TRIP_ID", "score": 95, "reason": "Short explanation" }
  ]
}

Rules:
- score must be between 0 and 100
- Only return trips with score >= 50
- Sort by score descending
- Maximum 20 matches
- tripId must be one of the supplied trip IDs
`;

    const response = await ai.models.generateContent({
        model: "gemini-3.5-flash-lite", // use a model ID available in your AI Studio
        contents: prompt,
        config: { responseMimeType: "application/json" }
    });

    let parsed;
    try {
        parsed = JSON.parse(response.text);
    } catch (err) {
        console.error("Gemini returned invalid JSON:", err);
        return { matches: [] };
    }

    const validIds = new Set(trips.map((t) => t._id.toString()));

    const matches = (parsed.matches || [])
        .filter(
            (m) =>
                validIds.has(String(m.tripId)) &&
                typeof m.score === "number" &&
                m.score >= 50 &&
                m.score <= 100
        )
        .sort((a, b) => b.score - a.score)
        .slice(0, 20);

    return { matches };
};