# Gateway vs. provider vs. custom

- **Gateway**: A shared access layer for calling models. It can be useful when you want model access through a gateway rather than configuring a provider integration directly.

- **Provider**: An integration that lets the AI SDK call a particular service’s models—in this case, Google/Gemini.

- **Custom**: An integration or configuration you supply yourself when a built-in gateway or provider doesn’t fit your setup.