export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({
      error: "Méthode non autorisée."
    });
  }

  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return res.status(503).json({
      error: "L'IA n'est pas encore configurée. Ajoute OPENAI_API_KEY dans Vercel > Settings > Environment Variables, puis redéploie."
    });
  }

  try {
    const { type, mode, topic, platform, tone, audience } = req.body || {};

    if (!topic || typeof topic !== "string") {
      return res.status(400).json({
        error: "Décris d'abord ton sujet ou ton produit."
      });
    }

    const typeLabels = {
      post: "une publication pour les réseaux sociaux",
      video: "un script de vidéo courte",
      ad: "une publicité persuasive"
    };

    const format = typeLabels[type] || typeLabels.post;

    const structure = mode === "guided"
      ? "Structure clairement le résultat avec une accroche, un développement et un appel à l'action. Pour une vidéo, ajoute les indications de scènes."
      : "Choisis librement la structure la plus efficace et naturelle.";

    const prompt = [
      "Tu es ContentFlow AI, un expert francophone en création de contenu marketing.",
      `Crée ${format} pour la plateforme ${platform || "Facebook"}.`,
      `Sujet/produit : ${topic}`,
      `Public cible : ${audience || "grand public"}`,
      `Ton : ${tone || "Professionnel"}.`,
      structure,
      "Rédige en français clair, naturel et concret. Évite les promesses mensongères et les hashtags inutiles."
    ].join("\n");

    const upstream = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content: "Tu es un assistant de rédaction marketing utile, créatif et honnête."
            },
            {
              role: "user",
              content: prompt
            }
          ],
          temperature: 0.8,
          max_tokens: 900
        })
      }
    );

    const data = await upstream.json();

    if (!upstream.ok) {
      return res.status(502).json({
        error: data?.error?.message || "Le service IA est momentanément indisponible."
      });
    }

    const content = data?.choices?.[0]?.message?.content?.trim();

    if (!content) {
      return res.status(502).json({
        error: "L'IA n'a pas renvoyé de contenu."
      });
    }

    return res.status(200).json({ content });

  } catch (error) {
    return res.status(500).json({
      error: "Erreur du serveur pendant la génération."
    });
  }
}
