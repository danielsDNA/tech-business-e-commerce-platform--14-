import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { faqs, products, services, trainingCourses } from "@/db/schema";
import { getSettings } from "@/lib/settings";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { effectivePrice } from "@/lib/utils";
import { formatMoney } from "@/lib/money";

const schema = z.object({ message: z.string().trim().min(2).max(400) });

const STOP = new Set([
  "the", "a", "an", "is", "are", "do", "does", "you", "your", "i", "we", "my", "me", "to", "of", "for",
  "and", "or", "in", "on", "at", "it", "this", "that", "can", "how", "what", "where", "when", "with",
  "have", "has", "be", "am", "please", "hello", "hi", "thanks", "much", "many", "cost",
]);

function tokens(input: string) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2 && !STOP.has(word));
}

type Scored = { score: number; answer: string; source: string };

/**
 * Rule-based assistant. Answers only from the owner's FAQ list plus live
 * catalogue/service/training records, so it can never invent prices or promise
 * work the business has not agreed to.
 */
export async function POST(request: Request) {
  const limit = rateLimit(clientKey(request, "chat"), { limit: 30, windowMs: 60_000 });
  if (!limit.ok) {
    return Response.json({ ok: false, error: "Too many messages. Please wait a moment." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ ok: false, error: "Ask a slightly longer question." }, { status: 422 });
  }

  const settings = await getSettings();
  const question = parsed.data.message;
  const queryTokens = tokens(question);

  // Greetings and social openers are answered directly, before any matching.
  const normalised = question.toLowerCase().replace(/[^a-z\s]/g, " ").replace(/\s+/g, " ").trim();
  const greeting = /^(hi|hey|hello|yo|good (morning|afternoon|evening)|greetings|howdy|hallo|habari|muli shani|oli otya|sasa|jambo)\b/.test(normalised);
  const thanks = /\b(thanks|thank you|asante|webale|appreciate)\b/.test(normalised);
  const howAreYou = /(how are you|how is it going|how you doing|are you there)/.test(normalised);

  if ((greeting && normalised.split(" ").length <= 5) || howAreYou) {
    const name = settings.brand.name;
    return Response.json({
      ok: true,
      matched: true,
      source: null,
      answer: howAreYou
        ? `I am well, thank you for asking. I am the ${name} assistant. I can answer questions about services, prices, stock, delivery and training. What do you need?`
        : `Hello and welcome to ${name}. I can help with services, prices, stock, delivery, payment and training. What would you like to know?`,
      suggestions: settings.chatbot.quickReplies,
    });
  }
  if (thanks && normalised.split(" ").length <= 6) {
    return Response.json({
      ok: true,
      matched: true,
      source: null,
      answer: "You are welcome. If anything else comes up, ask me here or send us a WhatsApp message and a person will pick it up.",
      suggestions: settings.chatbot.quickReplies,
    });
  }

  const results: Scored[] = [];

  try {
    const [faqRows, serviceRows, productRows, courseRows] = await Promise.all([
      db.select().from(faqs).where(and(eq(faqs.isPublished, true), eq(faqs.useInChatbot, true))),
      db.select().from(services).where(eq(services.isPublished, true)),
      db.select().from(products).where(eq(products.isPublished, true)),
      db.select().from(trainingCourses).where(eq(trainingCourses.isPublished, true)),
    ]);

    for (const faq of faqRows) {
      const haystack = tokens(`${faq.question} ${faq.keywords} ${faq.category}`);
      const overlap = queryTokens.filter((word) => haystack.includes(word)).length;
      const phraseBonus = question.length > 4 && faq.question.toLowerCase().includes(question.toLowerCase().slice(0, 18)) ? 2 : 0;
      if (overlap > 0 || phraseBonus) {
        results.push({ score: overlap * 3 + phraseBonus, answer: faq.answer, source: faq.question });
      }
    }

    for (const service of serviceRows) {
      const haystack = tokens(`${service.title} ${service.excerpt}`);
      const overlap = queryTokens.filter((word) => haystack.includes(word)).length;
      if (overlap >= 2) {
        const price = service.startingPrice
          ? ` Guide price from ${formatMoney(service.startingPrice, settings.brand)}${service.priceMax ? ` to ${formatMoney(service.priceMax, settings.brand)}` : ""}.`
          : "";
        results.push({
          score: overlap * 2,
          answer: `${service.title}: ${service.excerpt}${price} Open the service page for deliverables and a quotation request.`,
          source: service.title,
        });
      }
    }

    for (const product of productRows) {
      const haystack = tokens(`${product.name} ${product.shortDescription} ${product.sku}`);
      const overlap = queryTokens.filter((word) => haystack.includes(word)).length;
      if (overlap >= 2) {
        results.push({
          score: overlap * 2 + 1,
          answer: `${product.name} is ${product.stock > 0 ? `${product.stock} in stock` : "currently out of stock"} at ${formatMoney(effectivePrice(product), settings.brand)}. SKU ${product.sku}.`,
          source: product.name,
        });
      }
    }

    for (const course of courseRows) {
      const haystack = tokens(`${course.title} ${course.summary} ${course.mode}`);
      const overlap = queryTokens.filter((word) => haystack.includes(word)).length;
      if (overlap >= 2) {
        results.push({
          score: overlap * 2,
          answer: `${course.title} runs ${course.mode.replace("_", " ")} (${course.level}), ${course.duration || "schedule on request"}. ${course.isRegistrationOpen ? "Registration is open." : "Registration is currently closed, ask to join the waitlist."}`,
          source: course.title,
        });
      }
    }
  } catch {
    return Response.json({ ok: true, answer: settings.chatbot.fallback, source: null, suggestions: settings.chatbot.quickReplies });
  }

  results.sort((a, b) => b.score - a.score);
  const best = results[0];

  if (!best || best.score < 2) {
    return Response.json({
      ok: true,
      answer: settings.chatbot.fallback,
      source: null,
      suggestions: settings.chatbot.quickReplies,
      matched: false,
    });
  }

  return Response.json({
    ok: true,
    answer: best.answer,
    source: best.source,
    matched: true,
    suggestions: results.slice(1, 3).map((item) => item.source),
  });
}
