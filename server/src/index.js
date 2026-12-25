import app from "./app.js";

const PORT = Number(process.env.PORT) || 5000;

const server = app.listen(PORT, (err) => {
  if (err) {
    console.error(
      `Failed to start ParcelPack API server on port ${PORT}:`,
      err.message
    );
    process.exit(1);
  }
  console.log(`ParcelPack API server listening on http://localhost:${PORT}`);
});

export default server;
