# AI interface behavior checks

The links below identify design vocabulary. The interaction checks are specific to this skill.

| Pattern | Exercise | Repair when reproduced |
| --- | --- | --- |
| [Prompt Composer](https://www.topinspo.design/vocabulary?term=prompt-composer) | Type whitespace, a multiline prompt and text composed with an IME. Submit once and cancel while busy. | Gate submission on meaningful input, use one submit path, distinguish composition from shortcuts, and wire Stop to the active operation. |
| [Context Chips](https://www.topinspo.design/vocabulary?term=context-chips) | Attach two sources, remove one by keyboard, inspect the submitted context. | Give each remove control a source-specific name and update context by stable ID. |
| [Suggested Prompts](https://www.topinspo.design/vocabulary?term=suggested-prompts) | Choose a suggestion by keyboard and verify whether it populates or immediately sends according to the displayed intent. | Expose a real button and route the selection through the same draft or send action as manual input. |
| [Response Versions](https://www.topinspo.design/vocabulary?term=response-versions) | Go from the middle to each end. Compare the counter, actual response and arrow availability. Repeat for a single draft. | Derive all three from the same selected version. Give arrows distinct names. At the boundaries disable or omit actions that cannot run. |
| [Streaming Text](https://www.topinspo.design/vocabulary?term=streaming-text) | Start output, stop halfway, restart and navigate away. Listen for excessive announcements. | Cancel the stream on stop/unmount. Keep accumulated text and announce state changes separately from token updates. |
| [Citation Pill](https://www.topinspo.design/vocabulary?term=citation-pill) | Open a citation by keyboard. Match its excerpt to its link. Close it and verify focus. | Use a labelled trigger and an actual source link. Associate the disclosure with its source and return focus if its content disappears. |
| [Tool Call Steps](https://www.topinspo.design/vocabulary?term=tool-call-steps) | Run a tool through queued, running, completed and failed states. Expand a step and inspect retry/error information. | Use textual state as well as the icon. Keep stable step IDs as events arrive and show only public operation details. |
| [Thinking Disclosure](https://www.topinspo.design/vocabulary?term=thinking-disclosure) | Toggle with keyboard while updates arrive. Verify the summary describes observable activity. | Use a native disclosure for summaries of public tool activity or progress. Keep its open state stable. |
| [Approval Gate](https://www.topinspo.design/vocabulary?term=approval-gate) | Examine action scope, decline once, approve once, repeat during the pending request, and simulate failure with inert data. | Show the affected resource and consequence. Make decisions explicit. Block repeated execution in both client and service and expose retryable errors. |

## Glass surfaces

Check text against the busiest scene that can pass behind the surface. Test reduced motion, increased contrast and a browser without SVG backdrop filtering where available. Keep text and keyboard outlines on a stable foreground layer. Use an opaque fallback where filtering or reduced transparency demands it. Treat optical distortion as optional decoration; test that all actions still work when it disappears.
