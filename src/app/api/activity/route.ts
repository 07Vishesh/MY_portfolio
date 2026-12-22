import { personalInfo } from "@/lib/data";
export async function GET() {
  try {
    const token = process.env.PORTFOLIO_GITHUB_TOKEN;
    const handle = new URL(personalInfo.github).pathname.split("/")[1];
    const result = await fetch(
      `https://api.github.com/users/${encodeURIComponent(handle)}/repos?sort=pushed&per_page=100&type=owner`,
      {
        headers: token ? { Authorization: "Bearer " + token } : undefined,
        next: { revalidate: 1800 },
        signal: AbortSignal.timeout(5000),
      },
    );
    if (!result.ok) throw Error();
    const repos = await result.json();
    if (!Array.isArray(repos) || repos.some((repo) => repo.private !== false))
      throw Error();
    const languages = new Set<string>();
    let stars = 0;
    for (const repo of repos) {
      if (typeof repo.language === "string") languages.add(repo.language);
      if (!Number.isSafeInteger(repo.stargazers_count)) throw Error();
      stars += repo.stargazers_count;
    }
    return Response.json(
      { repos: repos.length, languages: languages.size, stars },
      { headers: { "Cache-Control": "public,max-age=600" } },
    );
  } catch {
    return Response.json(null, {
      headers: { "Cache-Control": "public,max-age=300" },
    });
  }
}
