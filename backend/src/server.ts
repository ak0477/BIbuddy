import { app } from './app';
import { config } from './config/env';

const PORT = config.PORT || 3001;

app.listen(PORT, () => {
  console.log(`
  ┌─────────────────────────────────────┐
  │                                     │
  │   BIbuddy API                       │
  │   Running on http://localhost:${PORT}  │
  │                                     │
  └─────────────────────────────────────┘
  `);
});
