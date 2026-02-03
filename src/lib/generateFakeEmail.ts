export function generateFakeEmail(contact: string, domain = 'meuapp.local') {
  if (!contact) return `unknown@${domain}`;
  const cleaned = String(contact).toLowerCase().replace(/[^a-z0-9]+/g, '');
  const id = cleaned || ('u' + Math.random().toString(36).substring(2, 8));
  return `${id}@${domain}`;
}

export default generateFakeEmail;
