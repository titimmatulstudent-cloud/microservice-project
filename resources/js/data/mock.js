export const mockMahasiswas = [
    {
        nim: '2321500008',
        nik: '3513********0002',
        telegram_id: '60****29',
        nama: 'TITIM MATUL QOMARIAH',
        jenis_kelamin: 'P',
        email: 'ti******nt@unuja.ac.id',
        no_hp: null,
        tempat_lahir: 'P******O',
        tanggal_lahir: '2004--',
        tahun_masuk: '20231',
        tahun_keluar: null,
        id_fakultas: 2,
        fakultas: 'Teknik',
        id_sms: '6bb7c485-08a3-465c-b549-e5223c2affe2',
        prodi: 'Teknologi Informasi',
        id_kurikulum: '28ddf4d',
        id_wali: 'aaaa080',
        wali: '',
        nidn: '0730038602',
        ipk: null,
        sks_ketuntasan: 126,
        semester: 7,
    },
    {
        nim: '2321500134',
        nik: null,
        telegram_id: null,
        nama: 'AYU LESTARI',
        jenis_kelamin: 'P',
        email: 'ayulestari@unuja.ac.id',
        no_hp: null,
        tempat_lahir: null,
        tanggal_lahir: null,
        tahun_masuk: '20231',
        tahun_keluar: null,
        id_fakultas: 2,
        fakultas: 'Teknik',
        id_sms: '6bb7c485-08a3-465c-b549-e5223c2affe2',
        prodi: 'Teknologi Informasi',
        id_kurikulum: '28ddf4d',
        id_wali: 'aaaa080',
        wali: '',
        nidn: '0730038602',
        ipk: null,
        sks_ketuntasan: 120,
        semester: 7,
    },
];

export const mockKaryawans = [
    {
        id_penduduk: 'admin_ft',
        telegram_id: null,
        nama_penduduk: 'Admin LAB / TU FT',
        gelar_depan: null,
        gelar_belakang: 'S.Kom.',
        email: 'admin.ft@unuja.ac.id',
        no_hp: null,
        id_lembaga: 5,
        lembaga: 'FAKULTAS TEKNIK',
        id_struktur: 'STR-TU-FT',
        struktur: 'Tata Usaha Fakultas Teknik',
    },
];

export const mockDosens = [
    {
        id_penduduk: 'aaaa080',
        telegram_id: '21****43',
        nidn: '0730038602',
        nama_penduduk: 'Dosen Wali / Kaprodi',
        gelar_depan: null,
        gelar_belakang: 'M.Kom.',
        jenis_kelamin: 'L',
        email: 'za**al@unuja.ac.id',
        no_hp: '0823****7122',
        id_fakultas: 2,
        fakultas: 'Teknik',
        id_sms: '6bb7c485-08a3-465c-b549-e5223c2affe2',
        prodi: 'Teknologi Informasi',
        jabatan_pimpinan: 'Kaprodi Teknologi Informasi',
        signature_path: 'assets/signatures/kaprodi_ti.png',
    },
];

export const mockLembagas = [{ id_lembaga: 5, lembaga: 'FAKULTAS TEKNIK', singkatan: 'FT' }];

export const mockStrukturs = [
    { id_struktur: 'STR-TU-FT', id_lembaga: 5, struktur: 'Tata Usaha Fakultas Teknik' },
    { id_struktur: 'STR-LAB-FT', id_lembaga: 5, struktur: 'Laboratorium Fakultas Teknik' },
];

export const mockProdis = [
    {
        id_sms: '6bb7c485-08a3-465c-b549-e5223c2affe2',
        id_fakultas: 2,
        fakultas: 'Teknik',
        nama_prodi: 'Teknologi Informasi',
    },
    {
        id_sms: '0f6bb17f-efdd-493c-8939-30c215bd9fb1',
        id_fakultas: 2,
        fakultas: 'Teknik',
        nama_prodi: 'Teknik Elektro',
    },
];

export const mockTahunAjarans = [
    { id_smt: '20261', nm_smt: '2026/2027 Ganjil', aktif: 'y' },
    { id_smt: '20262', nm_smt: '2026/2027 Genap', aktif: 't' },
];

export const mockMatakuliahs = [
    {
        id_matkul: '0177f7f',
        kode_matkul: 'MKP221301',
        nama_matkul: 'Sistem Pentanahan dan Proteksi',
        sks_mk: '3.0',
        sks_tm: '3.0',
        sks_prak: '0.0',
        sks_prak_lap: '0.0',
        id_sms: '0f6bb17f-efdd-493c-8939-30c215bd9fb1',
        prodi: 'Teknik Elektro',
        id_kurikulum: '2c7a572',
        nama_kurikulum: 'TE OBE 2024',
        semester: 7,
        id_matkul_prasyarat: null,
    },
];

export const mockLaboratoriums = [
    { id: 1, kode_lab: 'LAB-TI-01', nama_lab: 'Lab Pemrograman & RPL', gedung: 'Gedung FT', lantai: 'Lantai 2', kapasitas: 40, is_active: 1 },
    { id: 2, kode_lab: 'LAB-TI-02', nama_lab: 'Lab Jaringan & Keamanan Siber', gedung: 'Gedung FT', lantai: 'Lantai 2', kapasitas: 35, is_active: 1 },
    { id: 3, kode_lab: 'LAB-TE-01', nama_lab: 'Lab Sistem Pentanahan & Elektronika', gedung: 'Gedung FT', lantai: 'Lantai 1', kapasitas: 30, is_active: 1 },
];

export const mockSesiJadwals = [
    { id: 1, nama_sesi: 'Sesi 1 (Pagi)', jam_mulai: '07:30:00', jam_selesai: '09:30:00', durasi_menit: 120, is_active: 1 },
    { id: 2, nama_sesi: 'Sesi 2 (Pagi-Siang)', jam_mulai: '09:45:00', jam_selesai: '11:45:00', durasi_menit: 120, is_active: 1 },
    { id: 3, nama_sesi: 'Sesi 3 (Siang)', jam_mulai: '13:00:00', jam_selesai: '15:00:00', durasi_menit: 120, is_active: 1 },
    { id: 4, nama_sesi: 'Sesi 4 (Sore)', jam_mulai: '15:15:00', jam_selesai: '17:15:00', durasi_menit: 120, is_active: 1 },
];

export const mockSsoRoleMappings = [
    { id: 1, identifier: 'aaaa080', role: 'pimpinan', id_sms: '6bb7c485-08a3-465c-b549-e5223c2affe2', is_active: 1 },
    { id: 2, identifier: 'admin_ft', role: 'admin', id_sms: null, is_active: 1 },
];

export const mockTataNaskahConfigs = [
    {
        id: 1,
        id_lembaga: 5,
        format_nomor: '{nomor}/UNUJA-FT/LAB/{bln_romawi}/{tahun}',
        nomor_urut_terakhir: 0,
        tahun_aktif: '2026',
        kop_header_path: 'assets/tata_naskah/kop_ft_unuja.png',
        stempel_path: 'assets/tata_naskah/stempel_ft_unuja.png',
        is_active: 1,
        updated_by: 'admin_ft',
    },
];

export const mockPengajuanLabs = [
    {
        id: 101,
        kode_pengajuan: 'PJ-2321500008-20261215-001',
        nim: '2321500008',
        id_sms: '6bb7c485-08a3-465c-b549-e5223c2affe2',
        id_smt: '20261',
        id_matkul: '0177f7f',
        laboratorium_id: 1,
        sesi_jadwal_id: 2,
        tanggal_pinjam: '2026-12-28',
        jumlah_peserta: 24,
        keperluan: 'Praktikum Pengembangan Aplikasi Web berbasis REST API',
        berkas_pendukung_path: 'berkas/PJ-2321500008-20261215-001.pdf',
        status: 'menunggu_review',
        is_slot_booked: 1,
        nomor_surat: null,
        verification_token: null,
        pdf_path: null,
        created_at: '2026-12-27 08:15:00',
        updated_at: '2026-12-27 08:15:00',
    },
    {
        id: 102,
        kode_pengajuan: 'PJ-2321500134-20261216-002',
        nim: '2321500134',
        id_sms: '6bb7c485-08a3-465c-b549-e5223c2affe2',
        id_smt: '20261',
        id_matkul: '0177f7f',
        laboratorium_id: 2,
        sesi_jadwal_id: 3,
        tanggal_pinjam: '2026-12-29',
        jumlah_peserta: 30,
        keperluan: 'Praktikum Konfigurasi Jaringan & Keamanan Siber',
        berkas_pendukung_path: 'berkas/PJ-2321500134-20261216-002.pdf',
        status: 'disetujui',
        is_slot_booked: 1,
        nomor_surat: '001/UNUJA-FT/LAB/XII/2026',
        verification_token: '8f3a2b91-4c2d-4a7e-9c11-2b4d6e8f0a12',
        pdf_path: 'surat/PJ-2321500134-20261216-002.pdf',
        created_at: '2026-12-26 09:40:00',
        updated_at: '2026-12-26 11:20:00',
    },
    {
        id: 103,
        kode_pengajuan: 'PJ-2321500008-20261212-003',
        nim: '2321500008',
        id_sms: '6bb7c485-08a3-465c-b549-e5223c2affe2',
        id_smt: '20261',
        id_matkul: null,
        laboratorium_id: 3,
        sesi_jadwal_id: 1,
        tanggal_pinjam: '2026-12-22',
        jumlah_peserta: 45,
        keperluan: 'Uji Coba Instalasi Sistem Pentanahan',
        berkas_pendukung_path: null,
        status: 'ditolak',
        is_slot_booked: 0,
        nomor_surat: null,
        verification_token: null,
        pdf_path: null,
        created_at: '2026-12-20 10:05:00',
        updated_at: '2026-12-21 14:10:00',
    },
];

export const mockDisposisiLogs = [
    { id: 1, pengajuan_id: 101, actor_identifier: '2321500008', aksi: 'diajukan', catatan: 'Pengajuan dibuat melalui portal mahasiswa', created_at: '2026-12-27 08:15:00' },
    { id: 2, pengajuan_id: 102, actor_identifier: '2321500134', aksi: 'diajukan', catatan: 'Pengajuan dibuat melalui portal mahasiswa', created_at: '2026-12-26 09:40:00' },
    { id: 3, pengajuan_id: 102, actor_identifier: 'aaaa080', aksi: 'disetujui', catatan: 'Disetujui, mohon konfirmasi ke laboran sebelum pelaksanaan', created_at: '2026-12-26 11:20:00' },
    { id: 4, pengajuan_id: 103, actor_identifier: '2321500008', aksi: 'diajukan', catatan: 'Pengajuan dibuat melalui portal mahasiswa', created_at: '2026-12-20 10:05:00' },
    { id: 5, pengajuan_id: 103, actor_identifier: 'aaaa080', aksi: 'ditolak', catatan: 'Jumlah peserta melebihi kapasitas LAB-TE-01 (30 orang)', created_at: '2026-12-21 14:10:00' },
];

export const mockCollections = {
    mahasiswas: mockMahasiswas,
    karyawans: mockKaryawans,
    dosens: mockDosens,
    lembagas: mockLembagas,
    strukturs: mockStrukturs,
    prodis: mockProdis,
    'tahun-ajarans': mockTahunAjarans,
    matakuliahs: mockMatakuliahs,
    laboratoriums: mockLaboratoriums,
    'sesi-jadwals': mockSesiJadwals,
    'sso-role-mappings': mockSsoRoleMappings,
    'tata-naskah-configs': mockTataNaskahConfigs,
    'pengajuan-labs': mockPengajuanLabs,
    'disposisi-logs': mockDisposisiLogs,
    'audit-trails': [],
    'login-logs': [],
    'system-error-logs': [],
};

export const QUICK_LOGINS = [
    { identifier: '2321500008', label: '2321500008', name: 'TITIM MATUL QOMARIAH', role: 'mahasiswa', hint: 'Mahasiswa TI' },
    { identifier: '2321500134', label: '2321500134', name: 'AYU LESTARI', role: 'mahasiswa', hint: 'Mahasiswa TI' },
    { identifier: 'aaaa080', label: 'aaaa080', name: 'Dosen Wali / Kaprodi', role: 'pimpinan', hint: 'Pimpinan Prodi TI' },
    { identifier: 'admin_ft', label: 'admin_ft', name: 'Admin LAB / TU FT', role: 'admin', hint: 'Admin TU / Lab' },
];

export function mockResolveSso(identifier) {
    const id = String(identifier || '').trim();
    const mapping = mockSsoRoleMappings.find((item) => item.identifier === id) || null;
    const mahasiswa = mockMahasiswas.find((item) => item.nim === id) || null;
    const dosen = mockDosens.find((item) => item.id_penduduk === id) || null;
    const karyawan = mockKaryawans.find((item) => item.id_penduduk === id) || null;

    if (!mapping && !mahasiswa && !dosen && !karyawan) {
        return null;
    }

    const profile = {
        ...(mahasiswa ? { mahasiswa } : {}),
        ...(dosen ? { dosen } : {}),
        ...(karyawan ? { karyawan } : {}),
    };

    return {
        identifier: id,
        role_mapping: mapping,
        tipe: Object.keys(profile),
        profile,
    };
}
