// Check Gemini API directly via REST
require('dotenv').config();
const https = require('https');

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.error('❌ GEMINI_API_KEY not found');
  process.exit(1);
}

// List available models
const listModelsUrl = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

console.log('Fetching available models...');

https.get(listModelsUrl, (res) => {
  let data = '';
  
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    try {
      const response = JSON.parse(data);
      if (response.models) {
        console.log('\n✅ Available models:');
        response.models.forEach(model => {
          console.log(`- ${model.name} (${model.displayName || 'N/A'})`);
          if (model.supportedGenerationMethods && model.supportedGenerationMethods.includes('generateContent')) {
            console.log('  ✓ Supports generateContent');
          }
        });
      } else if (response.error) {
        console.error('❌ API Error:', response.error.message);
        console.error('Details:', JSON.stringify(response.error, null, 2));
      } else {
        console.log('Response:', JSON.stringify(response, null, 2));
      }
    } catch (err) {
      console.error('Error parsing response:', err.message);
      console.log('Raw response:', data);
    }
  });
}).on('error', (err) => {
  console.error('❌ Request error:', err.message);
});

