// The URLs stay the same when readers switch languages.
const topics = {
  ai: ['AI'],
  automation: ['Automation', 'Automatisering'],
  claude: ['Claude'],
  clawdbot: ['Clawdbot'],
  'developer-experience': ['Developer experience', 'Ontwikkelervaring'],
  me: ['Personal', 'Persoonlijk'],
  moltbook: ['Moltbook'],
  n8n: ['n8n'],
  'open-source': ['Open source'],
  openclaw: ['OpenClaw'],
  passion: ['Passion', 'Passie'],
  'personal-assistant': ['Personal assistant', 'Persoonlijke assistent'],
  productivity: ['Productivity', 'Productiviteit'],
  risk: ['Risk', 'Risico’s'],
  security: ['Security', 'Beveiliging'],
  technology: ['Technology', 'Technologie'],
}

export function topicName(tag, locale) {
  const names = topics[tag.toLowerCase()]
  return (locale === 'nl' && names?.[1]) || names?.[0] || tag.replaceAll('-', ' ')
}
