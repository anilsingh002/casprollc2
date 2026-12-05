const app = require('./src/app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`CASPRO Node.js server listening on http://localhost:${PORT}`);
});
