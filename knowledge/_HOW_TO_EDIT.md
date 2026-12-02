# How to add / edit / delete what the chatbot knows

This folder IS the chatbot's memory. Files starting with "_" (like this one) are ignored.

- ADD: create a new file, e.g. `resume.md`, `certificates.md`, `hobbies.md`. Write normal sentences.
- EDIT: open a file and change the text.
- DELETE: delete the file (or just the paragraph).

Tips
- Use `# Heading` and `## Sub-heading` lines. Each heading becomes its own searchable piece.
- Use question-style headings (`## Do you know SQL?`) — they match visitors' questions well.
- Write in plain facts. The bot will rephrase them in first person.
- Keep each paragraph focused on one idea.

After changing files: redeploy (push to GitHub and Vercel redeploys), or restart `npx vercel dev`.
Projects and your profile (name, links, skills) are read from src/content/ — edit those files there.
