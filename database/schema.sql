CREATE TABLE IF NOT EXISTS paket (
    id SERIAL PRIMARY KEY,
    ad VARCHAR(100) NOT NULL UNIQUE,
    sure_gun INT NOT NULL CHECK (sure_gun > 0),
    fiyat NUMERIC(10, 2) NOT NULL CHECK (fiyat >= 0),
    aciklama TEXT,
    olusturma_tarihi TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS uye (
    id SERIAL PRIMARY KEY,
    ad_soyad VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    sifre_hash TEXT NOT NULL,
    rol VARCHAR(20) NOT NULL DEFAULT 'uye' CHECK (rol IN ('admin', 'egitmen', 'uye')),
    paket_id INT REFERENCES paket(id) ON DELETE SET NULL,
    uyelik_baslangic DATE,
    uyelik_bitis DATE,
    olusturma_tarihi TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS egitmen (
    id SERIAL PRIMARY KEY,
    kullanici_id INT NOT NULL UNIQUE REFERENCES uye(id) ON DELETE CASCADE,
    uzmanlik VARCHAR(100) NOT NULL,
    biyografi TEXT
);

CREATE TABLE IF NOT EXISTS ders (
    id SERIAL PRIMARY KEY,
    egitmen_id INT NOT NULL REFERENCES egitmen(id) ON DELETE RESTRICT,
    baslik VARCHAR(120) NOT NULL,
    kategori VARCHAR(60) NOT NULL,
    gun VARCHAR(20) NOT NULL,
    baslangic_saati VARCHAR(5) NOT NULL,
    bitis_saati VARCHAR(5) NOT NULL,
    kontenjan INT NOT NULL CHECK (kontenjan > 0)
);

CREATE TABLE IF NOT EXISTS rezervasyon (
    id SERIAL PRIMARY KEY,
    uye_id INT NOT NULL REFERENCES uye(id) ON DELETE CASCADE,
    ders_id INT NOT NULL REFERENCES ders(id) ON DELETE CASCADE,
    ders_tarihi DATE NOT NULL,
    durum VARCHAR(20) NOT NULL DEFAULT 'aktif' CHECK (durum IN ('aktif', 'iptal')),
    olusturma_tarihi TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (uye_id, ders_id, ders_tarihi)
);

CREATE TABLE IF NOT EXISTS bildirim (
    id SERIAL PRIMARY KEY,
    uye_id INT NOT NULL REFERENCES uye(id) ON DELETE CASCADE,
    mesaj TEXT NOT NULL,
    okundu BOOLEAN NOT NULL DEFAULT FALSE,
    olusturma_tarihi TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ders_egitmen_gun ON ders(egitmen_id, gun);
CREATE INDEX IF NOT EXISTS idx_rezervasyon_ders_tarih ON rezervasyon(ders_id, ders_tarihi, durum);
CREATE INDEX IF NOT EXISTS idx_uye_bitis ON uye(uyelik_bitis);
