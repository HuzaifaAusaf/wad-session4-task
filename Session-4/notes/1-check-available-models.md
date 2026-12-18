```js
import { gateway } from 'ai';

const { models } = await gateway.getAvailableModels();

for (const model of models.filter(
  model => /gemini/i.test(`${model.id} ${model.name}`),
)) {
  console.log(`${model.id} — ${model.name}`);
}
```