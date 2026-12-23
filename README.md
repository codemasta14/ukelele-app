# Ukelele app

Welcome! This is where you'll build your first app with Claude. You decide what it does, and Claude
writes the code. You don't need to know how to code.

## How to start

The first time, do the [one-time setup](#one-time-setup) below. After that:

1. Open the Claude desktop app and go to the **Code** tab.
2. Open your main session. If you don't have one yet, start a new **local** session and choose the `ukelele-app` folder.
3. Type `hi, what do I do?`

Claude will look at where you are and give you one next step.

Keep coming back to this main session. For small fixes, and for each piece of a bigger idea, Claude will show a card
that opens a separate session. That session works in a **worktree**: its own copy of the project, so it can't
disturb anything else.

1. On the card, click **Options**, turn on **Worktree**, then start the session. If you see **Start with worktree** instead, click that. Don't choose a cloud option.
2. Work there until the job is done and merged.
3. Return to your main session and say "I'm back".

## The main commands

Always start by talking through your idea. Claude then picks the route that fits and tells you what to type next.

**Short route**, for something Claude can build in one sitting. Stay in the same conversation.

| Type this | What happens |
|---|---|
| `/grill-with-docs` | Claude asks questions about your idea until it's clear, and saves notes as you go. A rough idea is fine. |
| `/implement` | Claude builds what you agreed, then tells you how to try it. |

**Long route**, for something bigger.

| Type this | What happens |
|---|---|
| `/grill-with-docs` | The same conversation about your idea. |
| `/to-spec` | Claude writes down what you agreed. Stay in the same conversation. |
| `/to-tickets` | Claude splits the plan into small pieces called tickets. Stay in the same conversation. |
| `/implement #12` | Claude builds one ticket. Claude shows a card that opens a separate session for it. Repeat until the tickets are done. |

When it's built, try your app and pick what's next from [IDEAS.md](IDEAS.md).

## When you're stuck

Say any of these to Claude:

- "Where am I, and what's next?"
- "I don't understand. Say it more simply."
- "What do you recommend?"
- "Something's broken. Here's what I see: ..."
- "Show me what that would look like."

You can ask anything, as often as you like.

## One-time setup

You need the Claude desktop app, Git and the GitHub command line tool (`gh`) installed and signed in, and this
project downloaded to your computer.

1. In the app's **Code** tab, start a new **local** session and choose the `ukelele-app` folder. Don't choose a cloud session: the commands above may not work there.
2. Click **+** next to the message box, then **Plugins**, and add `mattpocock-skills`.
3. Type:

   ```
   /setup-matt-pocock-skills
   ```

   If Claude doesn't know that command, start a new local session in the same folder and try again.

4. When it asks where to keep track of work, choose **GitHub Issues**. Say yes to its other suggestions.
