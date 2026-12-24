require('dotenv').config();
const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

// The Render API key is kept in an environment variable (RENDER_API_KEY), never in the code.
const RENDER_API_KEY = process.env.RENDER_API_KEY;

app.get('/', (req, res) => {
  res.send('Render services API is running. Go to /services');
});

// GET /services - the list of services (apps) installed in my Render account, as JSON.
// Same call as "Services -> List Services" in https://api-docs.render.com/reference
app.get('/services', async (req, res) => {
  if (!RENDER_API_KEY) {
    return res.status(500).json({ error: 'RENDER_API_KEY is not set' });
  }

  try {
    const response = await fetch('https://api.render.com/v1/services?limit=20', {
      headers: {
        accept: 'application/json',
        authorization: `Bearer ${RENDER_API_KEY}`,
      },
    });

    if (!response.ok) {
      return res.status(response.status).json({ error: await response.text() });
    }

    const data = await response.json();

    // Render returns [{ service: {...}, cursor }] - return just the services.
    const services = data.map((entry) => entry.service);
    res.json(services);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
