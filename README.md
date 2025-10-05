# 🎓 Evalio - Sistem Penilaian Siswa Modern

<div align="center">

![Evalio Banner](https://via.placeholder.com/800x200/3B82F6/FFFFFF?text=Evalio+-+Sistem+Penilaian+Siswa+Modern)

**Sistem penilaian kolaboratif yang revolusioner untuk pendidikan modern**  
*Transparan • Adil • Efisien*

[![Laravel](https://img.shields.io/badge/Laravel-FF2D20?style=for-the-badge&logo=laravel&logoColor=white)](https://laravel.com)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![MySQL](https://img.shields.io/badge/MySQL-005C84?style=for-the-badge&logo=mysql&logoColor=white)](https://mysql.com)

</div>

## ✨ Fitur Utama

### 🎯 Sistem Penilaian Kolaboratif
- **Peer-to-Peer Assessment**: Siswa saling menilai satu sama lain
- **Guru & Admin Control**: Guru dan admin dapat memantau dan mengelola penilaian
- **Real-time Leaderboard**: Peringkat otomatis berdasarkan hasil penilaian
- **Anti-Bias System**: Mencegah penilaian diri sendiri dan memastikan keadilan

### 🔐 Keamanan Tingkat Tinggi
- **Multi-layer Authentication**: Sistem login dengan NIS dan session management
- **Anti-Spy Protection**: Siswa tidak dapat melihat nilai sendiri selama sesi berlangsung
- **Role-based Access Control**: Pembatasan akses berdasarkan peran (Admin, Guru, Siswa)
- **CSRF Protection**: Perlindungan lengkap terhadap serangan cross-site

### 🚀 User Experience
- **Modern UI/UX**: Desain responsif dengan TailwindCSS
- **Real-time Updates**: Perubahan data terlihat secara instan
- **Interactive Dashboard**: Panel kontrol yang intuitif untuk semua peran
- **Mobile Responsive**: Akses optimal di semua perangkat

## 🏗️ Arsitektur Sistem

```mermaid
graph TB
    A[Frontend - React] --> B[Backend API - Laravel]
    B --> C[Database - MySQL]
    
    subgraph Frontend Components
        D[Login System]
        E[Dashboard]
        F[Admin Panel]
        G[Leaderboard]
        H[Input Nilai]
    end
    
    subgraph Backend Features
        I[Authentication]
        J[Session Management]
        K[Nilai Processing]
        L[Ranking System]
        M[Security Middleware]
    end
```

## 🎮 Demo & Quick Start

### 🎥 Live Demo
**Credentials untuk testing:**
```bash
Admin:    NIS: 25029    Password: password123
Guru:     NIS: 25030    Password: password123  
Siswa:    NIS: 25001    Password: password123
```

### ⚡ Instalasi Cepat

#### Prerequisites
- PHP 8.0+
- Composer
- Node.js 16+
- MySQL 5.7+

#### 🛠️ Setup Backend (Laravel)
```bash
# Clone repository
git clone https://github.com/your-username/evalio.git
cd evalio/backend

# Install dependencies
composer install

# Setup environment
cp .env.example .env
php artisan key:generate

# Configure database (edit .env)
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=evalio
DB_USERNAME=root
DB_PASSWORD=

# Run migrations & seeders
php artisan migrate --seed

# Start server
php artisan serve
```

#### ⚛️ Setup Frontend (React)
```bash
cd ../frontend

# Install dependencies
npm install

# Start development server
npm start

# atau build untuk production
npm run build
```

## 📊 Cara Kerja Sistem

### 1. 🎪 Sesi Penilaian
Admin/Guru membuat sesi penilaian dengan memilih siswa yang akan dinilai:
```javascript
{
  "nama_sesi": "Penilaian Project Akhir",
  "absen_dinilai": [1, 3, 5, 7, 9],
  "is_active": true
}
```

### 2. 👥 Proses Penilaian
- Siswa dengan absen 1 presentasi project
- Siswa absen 2-33 memberikan nilai untuk absen 1
- Sistem berputar hingga semua siswa mendapatkan nilai

### 3. 🏆 Leaderboard Otomatis
Setelah sesi berakhir, sistem menghitung:
```javascript
// Perhitungan ranking
ranking = siswa.map(siswa => ({
  nama: siswa.nama,
  nilai_rata_rata: avg(nilai.dari_penilai),
  grade: calculateGrade(nilai_rata_rata),
  rank: determineRank(nilai_rata_rata)
}))
```

### 4. 🛡️ Sistem Keamanan
```php
// Middleware protection
class Authenticate {
    public function handle($request) {
        // Validasi session & token
        // Cek role permissions
        // Anti-devTools detection
    }
}
```

## 👨‍💼 Role & Permissions

### 🎯 Admin
- ✅ Kelola semua user (tambah/edit/hapus)
- ✅ Buat dan akhiri sesi penilaian
- ✅ Lihat semua data nilai
- ✅ Reset status login user
- ✅ Akses penuh sistem

### 👨‍🏫 Guru  
- ✅ Input nilai untuk semua siswa
- ✅ Lihat semua data nilai
- ✅ Kelola sesi penilaian
- ✅ Pantau progress siswa

### 🧑‍🎓 Siswa
- ✅ Input nilai untuk siswa lain (kecuali diri sendiri)
- ✅ Lihat leaderboard setelah sesi berakhir
- ❌ Tidak bisa lihat nilai sendiri selama sesi
- ❌ Tidak bisa nilai diri sendiri

## 🔧 API Endpoints

### Authentication
```http
POST    /api/login
POST    /api/logout
GET     /api/me
GET     /api/check-session
```

### Management
```http
GET     /api/users                 # Admin only
POST    /api/users                 # Admin only
POST    /api/users/{id}/reset-login # Admin only

GET     /api/sesi                  # Admin & Guru
POST    /api/sesi                  # Admin & Guru
POST    /api/sesi/{id}/end         # Admin & Guru
GET     /api/sesi/active           # All authenticated
GET     /api/sesi/available-absen  # Admin & Guru
```

### Nilai & Ranking
```http
POST    /api/nilai/input           # Siswa & Guru
GET     /api/nilai                 # Admin & Guru
GET     /api/nilai/siswa/{id}      # Admin & Guru
GET     /api/leaderboard           # All authenticated
```

## 🎨 Customization

### Warna Theme
Edit `tailwind.config.js`:
```javascript
theme: {
  extend: {
    colors: {
      primary: {
        50: '#eff6ff',
        500: '#3b82f6',
        600: '#2563eb',
        // Customize your colors
      }
    }
  }
}
```

### Konfigurasi Grade System
Edit method `calculateGrade()` di `NilaiController.php`:
```php
private function calculateGrade($nilai) {
    if ($nilai >= 95) return 'S+';
    if ($nilai >= 90) return 'S';
    if ($nilai >= 85) return 'A+';
    if ($nilai >= 80) return 'A';
    // Customize grading system
}
```

## 🚀 Deployment

### Production Build
```bash
# Backend
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Frontend
npm run build
```

### Environment Variables
```env
APP_ENV=production
APP_DEBUG=false

DB_HOST=your_production_db_host
DB_DATABASE=your_database_name
DB_USERNAME=your_username
DB_PASSWORD=your_secure_password

# Security
SANCTUM_STATEFUL_DOMAINS=yourdomain.com
SESSION_DOMAIN=yourdomain.com
```

## 📈 Monitoring & Analytics

Sistem menyediakan data analytics untuk:
- 📊 Rata-rata nilai per sesi
- 👥 Partisipasi siswa
- 📈 Trend perkembangan
- 🎯 Efektivitas penilaian

## 🤝 Contributing

Kami menyambut kontribusi! Silakan:

1. Fork the project
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 🐛 Troubleshooting

### Common Issues
```bash
# CSRF Token Mismatch
php artisan config:clear && php artisan cache:clear

# Database Connection
php artisan migrate:fresh --seed

# Frontend Build Issues
rm -rf node_modules && npm install
```

### Debug Mode
Untuk development, set di `.env`:
```env
APP_DEBUG=true
APP_ENV=local
```

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

## 👥 Tim Pengembang

**Evalio Team** - [Contact Email](mailto:radityapanca02@gmail.com)

<div align="center">

### 🌟 Supported By

[![Laravel](https://img.shields.io/badge/Made_with-Laravel-FF2D20?style=for-the-badge&logo=laravel)](https://laravel.com)
[![React](https://img.shields.io/badge/Powered_by-React-61DAFB?style=for-the-badge&logo=react)](https://reactjs.org)
[![Tailwind](https://img.shields.io/badge/Styled_with-Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com)

**⭐ Don't forget to star this repository if you find it helpful!**

</div>

---

<div align="center">

**Evalio** - *Membuat penilaian pendidikan lebih transparan dan efektif*  
📧 [Contact Us](mailto:radityapanca02@gmail.com) | 🌐 [Website](https://comingsoon.com) | 📚 [Documentation](https://docs.comingsoon.com)

</div>
