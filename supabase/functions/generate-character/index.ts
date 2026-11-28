/// <reference lib="deno.ns" />

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const styles: Record<string, string> = {
  realistic: "a polished, lifelike 3D character render",
  anime: "a charming anime-inspired pet character with expressive eyes and clean cel shading",
  cartoon: "a charming high-quality cartoon character",
  game3d: "a premium stylized 3D video-game companion",
  plush: "a soft, adorable plush toy character with visible fabric texture",
  fantasy: "a whimsical fantasy creature character with tasteful magical details",
};

const speciesNames: Record<string, string> = {
  dog: "dog", cat: "cat", rabbit: "rabbit", bird: "bird",
  hamster: "hamster", guinea_pig: "guinea pig", turtle: "turtle", fish: "fish", other: "pet animal",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);

  const apiKey = Deno.env.get("OPENAI_API_KEY");
  if (!apiKey) return json({ error: "AI service not configured: add OPENAI_API_KEY to Supabase Edge Function secrets." }, 503);

  try {
    const body = await req.json();
    const { photoDataUrl, species, style, petName } = body ?? {};
    if (typeof photoDataUrl !== "string" || !photoDataUrl.startsWith("data:image/")) {
      return json({ error: "A valid pet photo is required." }, 400);
    }
    if (photoDataUrl.length > 12_000_000) return json({ error: "Photo is too large. Please use an image under 8 MB." }, 413);
    if (!speciesNames[species]) return json({ error: "Unsupported pet species." }, 400);
    if (!styles[style]) return json({ error: "Unsupported character style." }, 400);

    const match = photoDataUrl.match(/^data:(image\/(?:png|jpeg|webp));base64,([\s\S]+)$/);
    if (!match) return json({ error: "Use a PNG, JPEG or WebP pet photo." }, 400);

    const mime = match[1];
    const binary = Uint8Array.from(atob(match[2]), (char) => char.charCodeAt(0));
    const extension = mime === "image/jpeg" ? "jpg" : mime.split("/")[1];
    const image = new File([binary], `pet-reference.${extension}`, { type: mime });

    const prompt = [
      `Transform the uploaded reference photo into ${styles[style]} of the same ${speciesNames[species]}.`,
      "Preserve the individual animal's recognizable identity: coat or scale colors, distinctive markings, face shape, eye color, ear shape, and other visible unique features.",
      "Show the full animal, centered, in a friendly natural pose. Clean studio lighting, beautifully detailed materials, appealing professional character design.",
      "Use a simple uncluttered soft neutral background. No text, labels, watermark, frame, humans, extra animals, or invented accessories.",
      petName ? `The companion's name is ${String(petName).slice(0, 40)}; do not write the name in the image.` : "",
    ].filter(Boolean).join(" ");

    const form = new FormData();
    form.append("model", "gpt-image-1");
    form.append("image", image);
    form.append("prompt", prompt);
    form.append("size", "1024x1024");
    form.append("quality", "medium");
    form.append("output_format", "png");

    const response = await fetch("https://api.openai.com/v1/images/edits", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form,
    });
    const result = await response.json();
    if (!response.ok) {
      const message = result?.error?.message || "The image provider could not generate this character.";
      return json({ error: message }, response.status === 429 ? 429 : 502);
    }
    const base64 = result?.data?.[0]?.b64_json;
    if (typeof base64 !== "string" || !base64.length) {
      return json({ error: "The image provider returned an empty image." }, 502);
    }

    return json({ imageUrl: `data:image/png;base64,${base64}` });
  } catch (error) {
    console.error("generate-character failed:", error);
    return json({ error: "Character generation failed. Please try again or use manual customization." }, 500);
  }
});
