import { EnergyCurve, ScheduleBlock } from '@/types';

interface CoachContext {
  userMessage: string;
  energy: EnergyCurve;
  sleepHours: number;
  schedule: ScheduleBlock[];
}

export interface CoachReply {
  text: string;
  suggestReschedule: boolean;
}

export async function askMomentumCoach(ctx: CoachContext): Promise<CoachReply> {
  const groqKey = process.env.EXPO_PUBLIC_GROQ_API_KEY;
  const openAiKey = process.env.EXPO_PUBLIC_OPENAI_API_KEY;

  const doneCount = ctx.schedule.filter((b) => b.completed).length;
  const totalCount = ctx.schedule.length;
  const pendingNames = ctx.schedule
    .filter((b) => !b.completed)
    .map((b) => `${b.name} (${b.time})`)
    .join('، ');

  const systemPrompt = `أنت مدرب عادات ذكي داخل تطبيق Momentum. أجب بالعربية بأسلوب عملي داعم ومختصر.
طاقة المستخدم: صباح ${ctx.energy.morning}%، ظهر ${ctx.energy.afternoon}%، مساء ${ctx.energy.evening}%.
ساعات النوم: ${ctx.sleepHours} ساعات.
الإنجاز اليوم: ${doneCount}/${totalCount}. المتبقي: ${pendingNames || 'لا يوجد'}.
اقترح "نسخة مخففة" دقيقة واحدة عند الإرهاق، أو اقترح إعادة ترتيب الجدول إذا طلب المستخدم تعديلاً.`;

  const endpoint = groqKey
    ? 'https://api.groq.com/openai/v1/chat/completions'
    : openAiKey
    ? 'https://api.openai.com/v1/chat/completions'
    : null;

  const apiKey = groqKey || openAiKey;
  const model = groqKey ? 'llama-3.1-8b-instant' : 'gpt-4o-mini';

  if (endpoint && apiKey) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: ctx.userMessage },
          ],
          temperature: 0.6,
          max_tokens: 260,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        const text = json?.choices?.[0]?.message?.content?.trim();
        if (text) {
          const suggestReschedule = /تعديل|ترتيب|مجهد|تعب|نقل|جدول/.test(ctx.userMessage);
          return { text, suggestReschedule };
        }
      }
    } catch {
      // Fallback to local contextual engine below
    }
  }

  const lower = ctx.userMessage.trim();
  const wantsReschedule = /تعب|مجهد|ضغط|جدول|عدّل|عدل|ترتيب|نقل/.test(lower);

  if (wantsReschedule) {
    return {
      text: `فهمتك تماماً. طاقتك الآن في الصباح ${ctx.energy.morning}% وفي المساء ${ctx.energy.evening}%. أنصح بنقل العادات عالية التركيز لأعلى فترة طاقة، والاعتماد على "النسخة المخففة" (دقيقة واحدة) لباقي المهام حتى لا تنكسر سلسلتك. هل تريد تطبيق التعديل الذكي على جدول اليوم؟`,
      suggestReschedule: true,
    };
  }

  if (/نوم|طاقة|خمول/.test(lower)) {
    return {
      text: `بناءً على ${ctx.sleepHours} ساعات نوم، طاقتك الصباحية ${ctx.energy.morning}%. استثمر أول ساعتين في أهم عادة (${ctx.schedule[0]?.name || 'التركيز العميق'}) ثم خذ استراحة قصيرة قبل الظهيرة.`,
      suggestReschedule: false,
    };
  }

  return {
    text: `أنت أنجزت ${doneCount} من أصل ${totalCount} عادات اليوم، وطاقتك الصباحية ${ctx.energy.morning}%. تذكّر قاعدة Momentum: في الأيام المزدحمة، دقيقة واحدة بالنسخة المخففة تحفظ السلسلة وتبني الاستمرارية.`,
    suggestReschedule: false,
  };
}
