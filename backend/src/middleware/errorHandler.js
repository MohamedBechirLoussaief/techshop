function notFound(req, res) {
  res.status(404).json({ message: 'Route introuvable' });
}

function errorHandler(err, req, res, next) {
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: Object.values(err.errors)[0].message });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Identifiant invalide' });
  }
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Erreur serveur' });
}

module.exports = { notFound, errorHandler };
