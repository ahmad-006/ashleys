const https = require('https');

const req = https.get('https://console.neon.tech/api/v2/projects', {
  headers: {
    'Authorization': 'Bearer napi_1kcjtadibql4je6v3mkmg6ij1z9xw4gyn56ava8mq41s92soiuj8a3rres0uq8k3'
  }
}, (res) => {
  console.log('Status Code:', res.statusCode);
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => console.log('Response:', data));
});

req.on('error', (e) => {
  console.error('Request Error:', e.message);
});
