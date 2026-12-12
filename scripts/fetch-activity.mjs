// Build-time activity snapshot -> src/data/activity.json
// GitHub needs GH_ACTIVITY_TOKEN (read:user) so private contributions count. LeetCode is public.
// Any source that fails keeps its previous value, so a rate limit never breaks the build.
import { readFile, writeFile } from 'node:fs/promises';
import { parse } from 'yaml';

const OUT = new URL('../src/data/activity.json', import.meta.url);
const site = parse(await readFile(new URL('../src/content/profile.yaml', import.meta.url), 'utf8'));
const token = process.env.GH_ACTIVITY_TOKEN || process.env.GITHUB_TOKEN;
const prev = await readFile(OUT, 'utf8').then(JSON.parse).catch(() => ({}));

async function github() {
  if (!token) throw new Error('no GH_ACTIVITY_TOKEN');
  const headers = { authorization: `bearer ${token}`, 'user-agent': 'portfolio-activity' };
  const q = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{
    totalContributions weeks{contributionDays{date contributionCount}}}}
    repositories(first:1, ownerAffiliations:OWNER, isFork:false, orderBy:{field:PUSHED_AT, direction:DESC}){
      nodes{nameWithOwner url isPrivate pushedAt}}}}`;
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST', headers, body: JSON.stringify({ query: q, variables: { login: site.github } }),
  });
  const json = await res.json();
  const cal = json.data?.user?.contributionsCollection?.contributionCalendar;
  if (!cal) throw new Error(`GitHub GraphQL: ${JSON.stringify(json.errors ?? res.status)}`);
  const days = cal.weeks.flatMap((w) => w.contributionDays).map((d) => ({ date: d.date, count: d.contributionCount }));

  // Latest push = the most recently pushed repo. Not the events feed: it lags by hours, skips pushes and
  // isn't sorted. A read:user token sees public repos only; one with repo scope also sees private ones
  // (named "a private repo" on the site).
  // shortcut: pushedAt also moves when a bot (e.g. Dependabot) pushes a branch; read commit history if that shows up.
  const r = json.data.user.repositories?.nodes?.[0];
  const latestPush = r && {
    repo: r.isPrivate ? null : r.nameWithOwner,
    url: r.isPrivate ? `https://github.com/${site.github}` : r.url,
    at: r.pushedAt,
  };
  return { total: cal.totalContributions, days, latestPush: latestPush ?? prev.github?.latestPush ?? null };
}

async function leetcode() {
  const q = `query($u:String!){matchedUser(username:$u){submitStatsGlobal{acSubmissionNum{difficulty count}}
    userCalendar{submissionCalendar}}}`;
  const res = await fetch('https://leetcode.com/graphql', {
    method: 'POST',
    headers: { 'content-type': 'application/json', referer: 'https://leetcode.com', 'user-agent': 'Mozilla/5.0' },
    body: JSON.stringify({ query: q, variables: { u: site.leetcode } }),
  });
  const u = (await res.json()).data?.matchedUser;
  if (!u) throw new Error(`LeetCode: HTTP ${res.status}`);
  const byDate = {};
  for (const [ts, n] of Object.entries(JSON.parse(u.userCalendar.submissionCalendar))) {
    const d = new Date(+ts * 1000).toISOString().slice(0, 10);
    byDate[d] = (byDate[d] ?? 0) + n;
  }
  const days = Object.entries(byDate).sort().map(([date, count]) => ({ date, count }));
  const solved = u.submitStatsGlobal.acSubmissionNum.find((x) => x.difficulty === 'All')?.count ?? 0;
  return { solved, days };
}

const out = { generatedAt: new Date().toISOString() };
for (const [key, fn] of [['github', github], ['leetcode', leetcode]]) {
  try {
    out[key] = await fn();
  } catch (e) {
    console.warn(`activity: ${key} failed, keeping previous (${e.message})`);
    out[key] = prev[key] ?? null;
  }
}
await writeFile(OUT, JSON.stringify(out) + '\n');
console.log(`activity: github ${out.github?.total ?? '-'} contributions, leetcode ${out.leetcode?.solved ?? '-'} solved`);
