import Groq from 'groq-sdk';
import { serverSupabaseClient } from '#supabase/server';
import type { Database } from '~/shared/types/Database';

export default defineEventHandler(async (event) => {
  const client = await serverSupabaseClient<Database>(event);
  const patientId = getRouterParam(event, 'id');
  const body = await readBody(event);

  if (!patientId) {
    throw createError({ statusCode: 400, statusMessage: 'Patient ID is required' });
  }

  if (!body.message?.trim()) {
    throw createError({ statusCode: 400, statusMessage: 'Message is required' });
  }

  const [{ data: patient }, { data: allergies }] = await Promise.all([
    client.from('patients').select('first_name, last_name, date_of_birth, gender, notes').eq('id', patientId).single(),
    client.from('patient_allergies').select('name, type, severity, reaction').eq('patient_id', patientId).eq('status', 'active'),
  ]);

  const patientContext = patient
    ? `Patient: ${patient.first_name} ${patient.last_name}, DOB: ${patient.date_of_birth ?? 'unknown'}, Gender: ${patient.gender ?? 'unknown'}`
    : 'Patient info unavailable';

  const allergyContext = allergies?.length
    ? `Known allergies:\n${allergies.map(a => `- ${a.name}${a.severity ? ` (${a.severity})` : ''}${a.reaction ? `: ${a.reaction}` : ''}`).join('\n')}`
    : 'No known allergies on file.';

  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

  const completion = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      {
        role: 'system',
        content: `You are a clinical assistant in a medical practice management system. You help healthcare providers quickly understand a patient's medical history, flag potential allergy concerns, and identify past medical issues from notes or summaries.

Be concise and clinically relevant. Format your response clearly using bullet points where appropriate. Always flag any conflicts with the patient's known allergies.

${patientContext}
${allergyContext}`,
      },
      {
        role: 'user',
        content: body.message,
      },
    ],
    temperature: 0.3,
    max_tokens: 1024,
  });

  return {
    response: completion.choices[0]?.message?.content ?? 'No response generated.',
  };
});
