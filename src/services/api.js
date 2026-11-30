export async function fetchState() {
  const res = await fetch('/api/state');
  if (!res.ok) throw new Error('Failed to fetch state');
  return res.json();
}

export async function submitVoiceRecalibrate(transcript, language, confirm = false) {
  const res = await fetch('/api/voice-recalibrate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      transcript: transcript.trim(),
      language,
      confirm
    })
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to recalibrate schedule');
  }
  return data;
}

export async function resetSchedule() {
  const res = await fetch('/api/reset', { method: 'POST' });
  if (!res.ok) throw new Error('Failed to reset schedule');
  return res.json();
}
