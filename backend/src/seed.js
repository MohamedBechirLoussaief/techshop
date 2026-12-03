require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const Product = require('./models/Product');

const products = [
  { name: 'Clavier sans fil compact', category: 'Périphériques', description: 'Clavier fin AZERTY, Bluetooth, batterie rechargeable.', price: 189, stock: 12, image: '/images/clavier.jpg' },
  { name: 'Souris sans fil', category: 'Périphériques', description: 'Capteur optique 1600 DPI, récepteur USB, autonomie 12 mois.', price: 59, stock: 30, image: '/images/souris.jpg' },
  { name: 'Ordinateur tout-en-un 27"', category: 'Ordinateurs', description: 'Écran 5K, 16 Go RAM, SSD 512 Go.', price: 5499, stock: 3, image: '/images/tout-en-un.jpg' },
  { name: 'PC Gamer RGB', category: 'Ordinateurs', description: 'Ryzen 7, RTX 4070, 32 Go RAM, watercooling RGB.', price: 4899, stock: 4, image: '/images/pc-gamer.jpg' },
  { name: 'Portable 14"', category: 'Ordinateurs', description: '16 Go RAM, 512 Go SSD, écran 2,8K.', price: 2999, stock: 5, image: '/images/portable.jpg' },
  { name: 'Casque audio', category: 'Audio', description: 'Casque fermé, son stéréo, coussinets à mémoire de forme.', price: 249, stock: 15, image: '/images/casque.jpg' },
  { name: 'Disque dur 2 To', category: 'Stockage', description: '3,5 pouces, 7200 tr/min, SATA III.', price: 219, stock: 0, image: '/images/disque-dur.jpg' },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await Product.deleteMany();
  await Product.insertMany(products);
  console.log(`${products.length} produits ajoutés`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
