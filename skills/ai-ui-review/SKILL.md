---
name: ai-ui-review
description: Inspect and repair AI product interfaces in an existing application. Use when a chat composer, response version selector, citation, tool call timeline, approval action, streaming answer, suggestion, context attachment, or transparent surface is confusing, inaccessible, or loses state.
---

# Review and repair AI interfaces

Find the actual route, component and test command in the project. Ask which task a user needs to finish only when the request and repository do not identify it. Use the existing application and keep its visual conventions.

1. Reproduce the reported behavior. Record the route, viewport, input and exact symptom. Use local demo accounts or inert sample data. Exercise irreversible actions using a stub or a disposable environment.
2. Match visible controls to [the pattern checks](references/patterns.md). A product can use different labels or implement only some patterns. Pick one normal path, one boundary and one failure or cancellation path per affected pattern.
3. Open the rendered interface. Start with a desktop viewport and repeat at 390 CSS pixels. Navigate once using Tab, Enter, Space and Escape as appropriate. Check light and dark surfaces over detailed content wherever those modes are supported.
4. For an optional repeatable DOM check, run the script below from the application checkout. It checks document overflow, accessible button names and response-version boundaries. Treat each finding as a lead. Reproduce it in the real flow. A clean scan only covers these three checks.
5. When asked to fix the issue, edit the owning component or integration. Preserve the public API and unaffected behavior. Add the smallest regression check that fails before the change. Repeat the same steps, including reload/back navigation when involved.
6. Report the observed symptom, change, route, device or viewport, and checks run. Identify any state you could only inspect in source.

## Run the browser check

Use Node 20+ and an application checkout with Playwright or Playwright Test available. If the application lacks Playwright, create a separate temporary npm project, install `playwright` and run `npx playwright install chromium` there. Pass a fully qualified HTTP or HTTPS URL. Adjust the script path to the installed skill directory.

```sh
node .agents/skills/ai-ui-review/scripts/review.mjs http://localhost:5173/chat
node .agents/skills/ai-ui-review/scripts/review.mjs http://localhost:5173/chat --browser "/path/to/chrome"
```

The script opens fresh browser contexts, waits for optional `--ready "CSS selector"`, reads the page and prints JSON findings with suggested repairs. It does not authenticate, submit prompts or approve actions. Exit 0 means no findings, 1 means findings, and 2 means setup or page-load failure. For flows requiring login, use the project's existing browser test setup or inspect an authorized session interactively.
