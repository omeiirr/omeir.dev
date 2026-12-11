import { getCollection, getEntry } from 'astro:content';

export async function loadAll() {
  const site = (await getEntry('site', 'site'))!.data;
  const projects = (await getCollection('projects')).sort((a, b) => a.data.order - b.data.order);
  // newest first: "Present" roles, then by start month ("Aug 2023")
  const start = (s: string) => Date.parse(`1 ${s}`) || 0;
  const experience = (await getCollection('experience')).sort(
    (a, b) => Number(b.data.to === 'Present') - Number(a.data.to === 'Present') || start(b.data.from) - start(a.data.from),
  );
  const certifications = await getCollection('certifications');
  const testimonials = await getCollection('testimonials');
  return { site, projects, experience, certifications, testimonials };
}
