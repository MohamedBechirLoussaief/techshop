require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const Product = require('./models/Product');

const products = [
  { name: 'Clavier mécanique TKL', category: 'Périphériques', description: 'Switches rouges, rétroéclairage blanc, cable USB-C.', price: 89.9, stock: 12 },
  { name: 'Souris sans fil 4000 DPI', category: 'Périphériques', description: 'Capteur optique, 6 boutons, autonomie 70 h.', price: 39.9, stock: 30 },
  { name: 'Écran 27" QHD 165 Hz', category: 'Écrans', description: 'Dalle IPS, 1 ms, compatible FreeSync.', price: 299, stock: 5 },
  { name: 'SSD NVMe 1 To', category: 'Stockage', description: 'PCIe 4.0, lecture jusqu’à 7 000 Mo/s.', price: 79.9, stock: 8 },
  { name: 'Portable 14" Ryzen 7', category: 'Ordinateurs', description: '16 Go RAM, 512 Go SSD, écran 2,8K.', price: 949, stock: 4 },
  { name: 'Casque USB avec micro', category: 'Audio', description: 'Son 7.1 virtuel, micro antibruit amovible.', price: 59, stock: 15 },
  { name: 'Disque dur externe 2 To', category: 'Stockage', description: 'USB 3.2, format 2,5 pouces.', price: 69.9, stock: 0 },
  { name: 'Webcam Full HD', category: 'Périphériques', description: '1080p 30 fps, micro intégré.', price: 45, stock: 20 },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await Product.deleteMany();
  await Product.insertMany(
    products.map((p) => ({
      ...p,
      image: `https://placehold.co/400x300?text=${encodeURIComponent(p.name)}`,
    }))
  );
  console.log(`${products.length} produits ajoutés`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
