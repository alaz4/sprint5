import crypto from 'crypto';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { Event } from './models/Event';
import { User } from './models/User';

dotenv.config();

const initialEvents = [
  {
    title: 'Web Geliştirme ve REST API Atölyesi',
    category: 'Atölye',
    date: '15-10-2026', // Geçmiş tarih 1
    location: 'Mühendislik Fakültesi B-204',
    description: 'Node.js, Express ve MongoDB ile uçtan uca modern API geliştirme pratiği.'
  },
  {
    title: 'Yapay Zeka ve Veri Bilimi Zirvesi',
    category: 'Seminer',
    date: '10-12-2026', // Gelecek tarih 1
    location: 'Merkez Konferans Salonu',
    description: 'Sektör uzmanlarıyla üretken yapay zeka modelleri ve kariyer fırsatları.'
  },
  {
    title: 'Kampüs Akustik Müzik Gecesi',
    category: 'Kültür',
    date: '05-11-2026', // Geçmiş tarih 2
    location: 'Açık Hava Amfi Tiyatro',
    description: 'Üniversite müzik topluluklarının canlı performansları.'
  },
  {
    title: 'Git ve Açık Kaynak Katkı Eğitimi',
    category: 'Atölye',
    date: '03-12-2026', // Gelecek tarih 2
    location: 'Bilgisayar Lab-3',
    description: 'Takım çalışmasında versiyon kontrolü, branch yönetimi ve pull request süreçleri.'
  },
  {
    title: 'Girişimcilik ve Startup Maratonu',
    category: 'Yarışma',
    date: '15-12-2026', // Gelecek tarih 3
    location: 'Teknokent Kuluçka Merkezi',
    description: '48 saatte fikirden prototipe proje geliştirme ve yatırımcı sunumu.'
  },
  {
    title: 'Bahar Dönemi Satranç Turnuvası',
    category: 'Spor',
    date: '22-12-2026', // Gelecek tarih 4
    location: 'Öğrenci Yaşam Merkezi',
    description: 'Tüm fakültelerin katılımına açık ödüllü üniversite satranç turnuvası.'
  }
];

const seedDatabase = async () => {
  try {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error('MONGODB_URI eksik!');

    await mongoose.connect(uri);
    await Event.deleteMany({});
    await User.deleteMany({});

    const randomPass = crypto.randomBytes(16).toString('hex');
    const passwordHash = await bcrypt.hash(randomPass, 10);
    const seedUser = await User.create({
      name: 'Seed Kullanıcı',
      email: 'seed@kampus.edu.tr',
      passwordHash,
    });

    const eventsWithOwner = initialEvents.map((event) => ({
      ...event,
      owner: seedUser._id,
    }));

    await Event.insertMany(eventsWithOwner);

    console.log('1 seed kullanıcısı ve 6 etkinlik veritabanına başarıyla eklendi!');
    process.exit(0);
  } catch (error) {
    console.error('Seed hatası:', error);
    process.exit(1);
  }
};

seedDatabase();