// Plain-text profile for AI assistants (https://llmstxt.org), built from site.ts.
import type { APIRoute } from 'astro';
import { profile, seo, about, projects, experience, education, skills, awards } from '../data/site';

export const GET: APIRoute = ({ site }) => {
  const list = (items: string[]) => items.map((i) => `- ${i}`).join('\n');
  const text = [
    `# ${profile.name}`,
    `> ${seo.description}`,
    about.intro.join('\n\n'),
    `## Availability\n\n${list([`Open to: ${seo.seeking}`, `Location: ${profile.location}`])}`,
    `## Contact\n\n${list([`Email: ${profile.email}`, `Résumé: ${new URL(profile.resume, site).href}`, `GitHub: ${profile.links.github}`, `LinkedIn: ${profile.links.linkedin}`, `Hackaday: ${profile.links.hackaday}`])}`,
    `## Education\n\n${list(education.map((e) => `${e.school}, ${e.program}, ${e.dates}`))}`,
    `## Experience\n\n${experience.map((e) => `### ${e.role}, ${e.org} (${e.dates})\n\n${list(e.bullets)}`).join('\n\n')}`,
    `## Skills\n\n${list(Object.entries(skills).map(([k, v]) => `${k}: ${v.join(', ')}`))}`,
    `## Projects\n\n${list(projects.map((p) => `[${p.title}](${new URL(`/projects/${p.slug}/`, site).href}): ${p.subtitle} (${p.dates}). ${p.bullets[0]}`))}`,
    `## Awards\n\n${list(awards.map((a) => `${a.title}, ${a.date}${a.note ? ` (${a.note})` : ''}`))}`,
  ].join('\n\n');
  return new Response(`${text}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
