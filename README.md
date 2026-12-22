# Vishesh Singh’s portfolio

This standalone Next.js project includes the scroll animation, project demos, resume, contact form and portfolio assistant.

## Deploy from GitHub to Vercel

1. Upload the contents of this folder to one GitHub repository. Keep `package.json`, `package-lock.json`, `src/` and `public/` at the repository root. Use Git for all 482 animation frames.
2. In [Vercel](https://vercel.com/new), import the repository, select **Next.js**, leave the root directory at `./` and use Node.js 24.x. Keep the default build and output settings. Use `npm ci` for a locked install.
3. Deploy with no environment variables for the default experience. Check the homepage, scroll animation, projects and `/Resume.pdf` on the preview URL before connecting a domain. The production domain supplies the canonical URL automatically when Vercel system variables are enabled.
4. For a custom domain, set `NEXT_PUBLIC_SITE_URL` to its full HTTPS origin and redeploy. See `.env.example` for the optional integrations. Add private credentials in the Vercel project settings only.

The assistant answers from local portfolio data and contact opens a draft in the visitor’s email app by default. File-based editing and view counts are disabled on Vercel. Update site content in Git for deployments.

## Local development

Use Node.js 24.x. Run `npm ci` followed by `npm run dev`. Visit [localhost](http://localhost:3000). Inter and Space Grotesk are bundled through Fontsource.

For production checks, stop the development server and run the following commands.

```sh
npm run lint
npm run build
npm start
```

The build checks the resume, monogram and both sets of frames before compiling and checking TypeScript.

## Update the portfolio

- Edit `src/lib/data.ts` for profile details, experience, project descriptions and repository links. Keep the same project IDs so saved links still work. Check new links in a signed-out browser.
- Keep `public/Resume.pdf` and the profile in sync. Check the About page and the answers in Ask after a change. The assistant uses local content in `src/lib/knowledgeBase.ts`.
- The contact form prepares an email for the visitor to send. Visitors can also copy the draft. Server delivery is optional.
- Set `NEXT_PUBLIC_SITE_URL` to the verified public origin before building to enable the canonical URL and social preview image. Omit it to use the Vercel production origin. No AI provider keys are needed.

## Optional services

Use server environment variables in an untracked `.env.local` or the host’s secret manager. Restart the server after changes. Never expose secrets through `NEXT_PUBLIC_`.

- About requests GitHub’s public repository list for the configured profile. The counts include forks and cover the latest 100 repositories by push date. GitHub data is cached for 30 minutes. Rate limits and outages fall back to profile links. Optionally set `PORTFOLIO_GITHUB_TOKEN` to a read-only token scoped to public repositories. LeetCode links directly to the profile.
- For self-hosting only, set `PORTFOLIO_DATA_DIR` to an absolute private directory outside the public web root and `PORTFOLIO_ADMIN_TOKEN` to a random secret of at least 32 characters. Open `/admin` to change the introduction, availability and project summaries. Saved copy overrides the corresponding display text on reload. Update résumé files, local guide facts and case studies separately. Back up `content.json` before replacing data or changing project IDs.
- Set `PORTFOLIO_ANALYTICS=1` alongside the editor settings to count section views lasting 450 ms. The app writes aggregate counts to `views.json` and respects Do Not Track. Counts include repeat views and can include bots. No visitor IDs are stored by this feature.
- Set `RESEND_API_KEY` and `RESEND_FROM` with a verified sender to enable delivery to `personalInfo.email`. The local fallback opens an email draft when these variables are absent.
- Set `OPENAI_API_KEY` and `OPENAI_MODEL` with a Responses API model to show the optional AI checkbox in Ask. When selected, each question and public portfolio facts go to OpenAI. The local guide remains available. Both external services may incur charges.

The file store requires one long-running Node process and a persistent writable volume. Use shared storage for multiple workers or serverless hosts. Use HTTPS outside local development and preserve the original origin, protocol and Host header. Restrict access to the dashboard and configure trusted edge request limits before public deployment. Built-in limits for email, AI and views apply across the process, so one visitor can exhaust them. No messages are stored in the editor.

## Check before publishing

1. Load the homepage on a small phone and a laptop. Verify that the introduction and résumé are available immediately. Disable JavaScript and check the project summaries and email link.
2. Open Projects, read all four case studies, reload a project URL and use Back. Check that Escape closes the details first.
3. Scroll from the introduction through all four demos to the contact links and back. Verify that the 241-frame background reverses with scrolling and stays still with reduced motion. Use the menu and Ctrl or Command with K to open Skills. Close it and check that the scroll position is preserved. Repeat with reduced motion.
4. Open Ask in the footer and type a question. Check that arrow keys move the text cursor and Escape closes only Ask. Test the mobile menu and switch between day and night.
5. Start a project inquiry. Verify the subject and the copy fallback with clipboard access blocked. Confirm the draft is correct before sending anything.
