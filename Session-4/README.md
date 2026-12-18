# Session 4 | AI integration using Vercel SDK

In this session, students will learn how to integrate AI applications using the Vercel AI SDK. The SDK provides a unified interface for working with multiple AI providers, including Anthropic, Gemini, OpenAI, and Azure. Instead of learning each provider's SDK separately, students will use Vercel as a mediator to interact with these platforms through a single, consistent syntax.

# Getting Started

1. Install required dependencies:

  ```bash
  # initialize your application
  mkdir ai-app && cd ai-app
  npm init -y
  npm install ai@latest      # you can download required dependencies along side: express, mongoose, dotenv, ejs
  ```

2. Generate Vercel API KEY

In .env file paste your api key generated form vercel.

```.env
AI_GATEWAY_API_KEY=vck_...
```

Make you first call:

```js
import { generateText, gateway } from 'ai';

const { text } = await generateText({
  model: gateway('google/gemini-2.5-flash'),
  prompt: 'Explain what a variable is in one sentence.',
});

console.log(text);
```
