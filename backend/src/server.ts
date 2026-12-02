import dotenv from 'dotenv';
import app from './app';
import { connectDB } from './config/db';

dotenv.config();

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET ortam değişkeni bulunamadı!');
  process.exit(1);
}

const PORT = process.env.PORT || 3000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Sunucu http://localhost:${PORT} adresinde çalışıyor`);
  });
});