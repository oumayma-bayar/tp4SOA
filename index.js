const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const db = require('./database');

const app = express();
const PORT = 3000;




app.use(express.json());



app.use(cors());




const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 2, 
  message: {
    message: "Trop de requêtes effectuées depuis cette IP, veuillez réessayer après 15 minutes."
  }
});


app.use(limiter);




app.get('/', (req, res) => {
  res.json("API Personnes sécurisée avec CORS et Rate Limiting");
});


app.get('/personnes', (req, res) => {
  db.all("SELECT * FROM personnes", [], (err, rows) => {
    if (err) return res.status(400).json({ error: err.message });
    res.json({ message: "success", data: rows });
  });
});


app.get('/personnes/:id', (req, res) => {
  db.get("SELECT * FROM personnes WHERE id = ?", [req.params.id],
    (err, row) => {
      if (err) return res.status(400).json({ error: err.message });
      res.json({ message: "success", data: row });
    });
});


app.post('/personnes', (req, res) => {
  const { nom, adresse } = req.body;

  if (!nom) {
    return res.status(400).json({ error: "Le nom est obligatoire" });
  }

  db.run(
    `INSERT INTO personnes (nom, adresse) VALUES (?, ?)`,
    [nom, adresse],
    function(err) {
      if (err) return res.status(400).json({ error: err.message });

      res.status(201).json({
        message: "success",
        data: { id: this.lastID, nom, adresse }
      });
    }
  );
});


app.put('/personnes/:id', (req, res) => {
  const { nom, adresse } = req.body;

  db.run(
    `UPDATE personnes SET nom = ?, adresse = ? WHERE id = ?`,
    [nom, adresse, req.params.id],
    function(err) {
      if (err) return res.status(400).json({ error: err.message });

      res.json({ message: "success", changes: this.changes });
    }
  );
});


app.delete('/personnes/:id', (req, res) => {
  db.run(
    `DELETE FROM personnes WHERE id = ?`,
    req.params.id,
    function(err) {
      if (err) return res.status(400).json({ error: err.message });

      res.json({ message: "success", deleted: this.changes });
    }
  );
});



app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});