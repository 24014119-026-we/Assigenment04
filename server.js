const express = require("express");
const path = require("node:path");
const tableARoutes = require("./routes/tableA");
const tableBRoutes = require("./routes/tableB");
const tableCRoutes = require("./routes/tableC");
const tableDRoutes = require("./routes/tableD");

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(express.json());
app.use("/api/tablea", tableARoutes);
app.use("/api/tableb", tableBRoutes);
app.use("/api/tablec", tableCRoutes);
app.use("/api/tabled", tableDRoutes);
app.use(express.static(path.join(__dirname, "public")));

app.use((req, res) => {
  res.status(404).json({ error: "route not found" });
});

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "invalid JSON body" });
  }

  console.error(err);
  res.status(500).json({ error: "internal server error" });
});

app.listen(port, () => {
  console.log(`Frontend: http://localhost:${port}`);
});
