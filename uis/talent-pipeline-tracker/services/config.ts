const rawApiUrl = process.env.NEXT_PUBLIC_API_URL;

if (!rawApiUrl) {
  throw new Error("Falta NEXT_PUBLIC_API_URL. Define la URL de la API en uis/talent-pipeline-tracker/.env.local.");
}

export const API_BASE_URL: string = rawApiUrl.replace(/\/$/, "");
