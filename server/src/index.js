import app from "./app.js";

const PORT = Number(process.env.PORT) || 5000;

const server = app.listen(PORT, () => {
  console.log(`AdPack API server listening on http://localhost:${PORT}`);
});

export default server;
