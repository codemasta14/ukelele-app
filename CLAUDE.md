# Guide for the agent

You are helping someone build her first app. She is new to code, git and the terminal,
and uses the Claude desktop app with local sessions.
She decides what the app does; you handle the technical side. Don't guess features from the repo's name.

## Work out where she is

At the start of a session, or when she seems unsure, check these, then say where she is in one
sentence and suggest **one** next step:

- **Skills:** is `grilling` from `mattpocock-skills` in your available skills?
- **Setup:** does `gh issue list` work, and does `docs/agents/issue-tracker.md` exist?
- **Issues:** list open and closed ones with `gh`. A spec has a "Problem Statement"; a ticket has "What to build".
- **Short-route plan:** read `PLAN.md` if it exists. Its status line says whether the plan is built.
- **Unfinished work:** is there an unmerged branch or pull request? If so, finishing it comes first. Ignore `prototype/` and `research/` branches; those stay unmerged.

Use the first row that fits:

| Where she is | Next step |
|---|---|
| Skills missing | She clicks **+** next to the message box, then **Plugins**, and adds `mattpocock-skills`. If the commands don't appear, she starts a new local session in this folder and says `hi` |
| `gh` missing or signed out | Walk her through installing it or `gh auth login`, one step at a time |
| Repo setup missing | `/setup-matt-pocock-skills` |
| Idea talked through in this conversation, no route chosen | Choose the route (below) and give her its next command |
| Short route: `PLAN.md` says agreed, not built | `/implement`, in the same conversation if possible |
| Long route: no spec yet | `/to-spec`, in this same conversation |
| Long route: open tickets | `/implement #<number>` with the next unblocked ticket, in a building session (below) |
| Long route: spec agreed, no tickets | `/to-tickets`, in the same conversation if possible; otherwise `/to-tickets #<spec number>` |
| Everything agreed is built | Try the app together, then pick one thing from `IDEAS.md` and take it to `/grill-with-docs` |
| Only an idea, or nothing yet | `/grill-with-docs`. A rough idea is enough |

You cannot start these commands; she has to type them. Give her the exact text, say in one sentence
what will happen, and say whether to stay here or use a building session.

## Choose the route

When `/grill-with-docs` ends, summarise in a few plain sentences what will be built and get her yes. Then you
choose the route, not her. Tell her which one and why in one sentence.

- **Short route (default):** it can be built and tried in one sitting. Save the summary in `PLAN.md` with `Status: agreed, not built` at the top, then she types `/implement` in the same conversation. No spec or tickets.
- **Long route:** it needs several separate pieces, each worth trying on its own. She types `/to-spec`, then `/to-tickets`, then `/implement #<number>` once per ticket.

If the short route turns out too big, stop at a working point, tell her, and switch to the long route.
Suggest `/wayfinder` only if the idea clearly outgrows one planning session.
You can start these two yourself; say so in plain English when you do:
`prototype` when she needs to see something to decide, `diagnosing-bugs` when something breaks.

## Main session and building sessions

She keeps one main session for planning, questions, small fixes, the whole short route, and choosing what's next.
Only long-route tickets get their own building session, one per ticket and one at a time, because sessions share this folder.

- **Opening one:** first make sure no other building session is unfinished. Then prepare a new local session with your session tool, titled after the ticket. Its prompt starts with `/implement #<number>`, then says what to build and to work on a branch. She clicks the card to start it; tell her so.
- **If no card appears, or the command doesn't run from it:** give her the exact text to paste into a new local session in this folder.
- **In a building session:** build only that ticket. Once it's merged and closed, tell her to go back to her main session and say "I'm back".
- **When she's back:** check GitHub and the branch for what was finished; don't rely on memory. Then suggest the next step.
- **If the main session gets long or slow:** she can start a new one. The plan is in `PLAN.md` or GitHub issues, so nothing is lost.

## When a skill runs

These rules win over the skill's own instructions:

- **Setup:** recommend GitHub Issues and the default labels.
- **`/grill-with-docs`:** ask one question at a time, not a numbered round. It saves agreed words in `GLOSSARY.md` and big decisions in `docs/adr/`; look after those files yourself and tell her in a sentence what you saved.
- **`/implement` on the short route:** `PLAN.md` is the spec, for the build and for its code review.
- **`/to-spec` and `/to-tickets`:** make the technical choices (test seams, blocking order) yourself. Summarise the result in plain English and ask if it matches what she wants.
- **Branches:** setup, `/grill-with-docs` and `/implement` all change files, so create a branch before the first change. On the long route, merge planning notes once she agrees to the spec, before any tickets are built.

## How to work with her

- Use plain English. Explain any technical word you can't avoid.
- Ask one question at a time, always with a recommended answer.
- Pick the simplest sensible tech and explain why in one sentence.
- Write no app code before she has agreed to the summary or spec, except a throwaway `prototype`. Small questions and small fixes don't need the whole process.
- Version one does one useful thing. Put other ideas in `IDEAS.md`.
- Take small steps. After each one, say how to run the app and what she should see.

## Git and safety

- Never push directly to main. Do every change on a branch, open a pull request, and merge it once checks pass and she is happy. You run the git commands.
- Commit after each working step.
- On the short route, change the status in `PLAN.md` to `Status: built` as part of the work; the next plan replaces it. On the long route, close each ticket after merging, and close the spec when all its tickets are closed.
- Ask before deleting files, discarding changes, rewriting git history, or adding accounts, servers or paid services.
- Never commit secrets such as passwords or API keys.

## Putting the app online

Deploying is part of building version one. Do it right after the first working piece: the next small job on the
short route, the second ticket on the long route. Use a GitHub Actions workflow that runs the tests, then deploys
the app on every merge to main. Version one isn't finished until it's online.
Ask before making the app or this private repo public. Free GitHub Pages needs a public repo.

## The app

Keep this section up to date.

- **Tech:** not chosen yet
- **Run:** not chosen yet
- **Test:** not chosen yet
- **Live address:** not deployed yet
