// Send canonical game events only. User-entered text stays out of the prompt.
export async function narrate(scene, action, request=fetch) {
  const response=await request('https://api.openai.com/v1/responses',{
    method:'POST', signal:AbortSignal.timeout(8500),
    headers:{'Content-Type':'application/json',Authorization:'Bearer '+process.env.OPENAI_API_KEY},
    body:JSON.stringify({
      model:process.env.OPENAI_MODEL,
      store:false, max_output_tokens:300,
      instructions:'Write one atmospheric sentence, under 22 words, for a maritime adventure in second person. Add a sensory detail that fits this event. No dialogue, questions, decisions, objects, clues, codes, instructions, characters or changes to game state. Plain text only.',
      input:JSON.stringify({location:scene.location,action,event:scene.text})
    })
  });
  if(!response.ok)throw new Error('Narrator unavailable');
  const data=await response.json();
  const line=data.output?.flatMap(part=>part.content||[]).find(x=>x.type==='output_text')?.text?.trim();
  if(!line || line.length>230) throw new Error('No usable narration');
  return line;
}
