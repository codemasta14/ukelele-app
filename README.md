# Ukelele app

Welcome! This is where you'll build your first app with Claude. You decide what it does, and Claude
writes the code. You don't need to know how to code.

## How to start

1. Open the terminal.
2. Go to the project folder:

   ```bash
   cd ukelele-app
   ```

3. Start Claude:

   ```bash
   claude
   ```

4. Type `hi, what do I do?`

Claude will look at where you are and give you one next step. The first time, do the
[one-time setup](#one-time-setup) below.

## The four main commands

Type these to Claude, in this order. Claude will tell you when it's time for each one.

| Type this | What happens |
|---|---|
| `/grill-with-docs` | Claude asks questions about your idea until it's clear, and saves notes as you go. A rough idea is fine. |
| `/to-spec` | Claude writes down what you agreed. Stay in the same conversation. |
| `/to-tickets` | Claude splits the plan into small pieces called tickets. Stay in the same conversation. |
| `/implement #12` | Claude builds one ticket. Use the number Claude gives you. Type `/clear` first to start a new conversation. |

Repeat `/implement` until the tickets are done. Then try your app and pick what's next from [IDEAS.md](IDEAS.md).

## When you're stuck

Say any of these to Claude:

- "Where am I, and what's next?"
- "I don't understand. Say it more simply."
- "What do you recommend?"
- "Something's broken. Here's what I see: ..."
- "Show me what that would look like."

You can ask anything, as often as you like.

## One-time setup

You need Claude Code, Git and the GitHub command line tool (`gh`) installed and signed in, and this
project downloaded to your computer.

1. In the terminal, before starting Claude, add the commands above:

   ```bash
   claude plugin install mattpocock-skills@claude-plugins-official
   ```

2. Start Claude as shown in [How to start](#how-to-start), then type:

   ```
   /setup-matt-pocock-skills
   ```

3. When it asks where to keep track of work, choose **GitHub Issues**. Say yes to its other suggestions.
