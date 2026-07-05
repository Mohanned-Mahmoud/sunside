/**
 * Vendored copy of the Zod request/response schemas used by the API.
 * Mirrors lib/api-zod/src/generated/api.ts from the main Replit project —
 * kept here so this export has no dependency on the pnpm workspace.
 */
import * as zod from "zod";

export const HealthCheckResponse = zod.object({
  status: zod.string(),
});

export const geocodeAddressQueryLimitDefault = 5;

export const GeocodeAddressQueryParams = zod.object({
  q: zod.coerce.string().describe("Address search query"),
  limit: zod.coerce
    .number()
    .default(geocodeAddressQueryLimitDefault)
    .describe("Maximum number of results"),
  userLat: zod.coerce
    .number()
    .optional()
    .describe("User's current latitude for proximity sorting"),
  userLon: zod.coerce
    .number()
    .optional()
    .describe("User's current longitude for proximity sorting"),
});

export const GeocodeAddressResponseItem = zod.object({
  displayName: zod.string().describe("Human-readable address"),
  lat: zod.number().describe("Latitude"),
  lon: zod.number().describe("Longitude"),
  placeId: zod.string().describe("Unique place identifier"),
  distanceKm: zod
    .number()
    .optional()
    .describe(
      "Distance in km from the reference point (user location or map center), if available",
    ),
});
export const GeocodeAddressResponse = zod.array(GeocodeAddressResponseItem);

export const AnalyzeTripBody = zod.object({
  legs: zod
    .array(
      zod.object({
        vehicleType: zod.enum(["Bus", "Microbus", "Car", "Train", "Metro"]),
        fromLabel: zod.string().describe("Human-readable origin label"),
        toLabel: zod.string().describe("Human-readable destination label"),
        fromLat: zod.number(),
        fromLon: zod.number(),
        toLat: zod.number(),
        toLon: zod.number(),
        departureTime: zod.string().describe("ISO 8601 datetime string for departure"),
      }),
    )
    .min(1),
});

export const analyzeTripResponseLegsItemRouteCoordinatesItemMin = 2;
export const analyzeTripResponseLegsItemRouteCoordinatesItemMax = 2;

export const AnalyzeTripResponse = zod.object({
  legs: zod.array(
    zod.object({
      legIndex: zod.number(),
      vehicleType: zod.enum(["Bus", "Microbus", "Car", "Train", "Metro"]),
      fromLabel: zod.string(),
      toLabel: zod.string(),
      bearing: zod.number().describe("Travel compass bearing in degrees (0-360)"),
      durationMinutes: zod.number().describe("Estimated trip duration in minutes"),
      distanceKm: zod.number().describe("Distance in kilometers"),
      sunSide: zod
        .enum(["Left", "Right", "None"])
        .describe("Which side of the vehicle faces the sun for most of the trip"),
      sunPercentLeft: zod.number().describe("Percentage of trip where sun is on the left"),
      sunPercentRight: zod.number().describe("Percentage of trip where sun is on the right"),
      recommendation: zod.string().describe("Human-readable seating recommendation"),
      weather: zod.object({
        available: zod.boolean().describe("Whether weather data was successfully fetched"),
        temperatureCelsius: zod.number().describe("Temperature in Celsius"),
        weatherCode: zod.number().describe("WMO weather code"),
        description: zod.string().describe("Human-readable weather description"),
        badge: zod.enum(["Hot", "Warm", "Cool"]).describe("Temperature comfort badge"),
        weatherTimestamp: zod
          .string()
          .optional()
          .describe("ISO 8601 timestamp of the matched weather reading (local time)"),
        unavailableReason: zod
          .string()
          .optional()
          .describe("Reason weather is unavailable, when available is false"),
      }),
      samples: zod
        .array(
          zod.object({
            minutesElapsed: zod.number(),
            azimuthDeg: zod.number(),
            altitudeDeg: zod.number(),
            side: zod.enum(["Left", "Right", "None"]),
          }),
        )
        .describe("Time-sampled sun positions across the trip"),
      routingSource: zod
        .enum(["osrm", "openrouteservice", "straight_line", "straight_line_rail"])
        .describe("Routing data source used for this leg"),
      routeCoordinates: zod
        .array(
          zod
            .array(zod.number())
            .min(analyzeTripResponseLegsItemRouteCoordinatesItemMin)
            .max(analyzeTripResponseLegsItemRouteCoordinatesItemMax),
        )
        .describe("List of [lat, lon] pairs tracing the route path"),
      segmentBreakdown: zod
        .array(
          zod.object({
            startMinute: zod.number().describe("Minutes elapsed from departure when this segment begins"),
            endMinute: zod.number().describe("Minutes elapsed from departure when this segment ends"),
            durationMinutes: zod.number().describe("Duration of this segment in minutes"),
            bearingDeg: zod.number().describe("Average compass bearing for this segment (0-360)"),
            headingLabel: zod
              .string()
              .describe('Human-readable heading direction (e.g. "north", "east")'),
            sunSide: zod
              .enum(["Left", "Right", "None"])
              .describe("Which side of the vehicle the sun is on during this segment"),
          }),
        )
        .describe(
          "Per-segment sun-side breakdown showing how sun exposure changes as the route curves",
        ),
    }),
  ),
  analyzedAt: zod.string().describe("ISO 8601 timestamp when analysis was performed"),
});
