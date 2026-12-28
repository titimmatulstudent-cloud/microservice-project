import { fetchCollection } from '../api/endpoints.js';

const cache = new Map();

export async function getCollection(resource, { force = false, params = {} } = {}) {
    if (!force && cache.has(resource)) {
        return cache.get(resource);
    }
    const result = await fetchCollection(resource, params);
    cache.set(resource, result);
    return result;
}

export function invalidateCollection(resource) {
    cache.delete(resource);
}

export function enrichPengajuan(item, refs = {}) {
    const laboratoriums = refs.laboratoriums?.items || [];
    const sesi = refs['sesi-jadwals']?.items || [];
    const prodis = refs.prodis?.items || [];
    const matakuliahs = refs.matakuliahs?.items || [];
    const tahunAjarans = refs['tahun-ajarans']?.items || [];

    return {
        ...item,
        laboratorium: item.laboratorium || laboratoriums.find((x) => Number(x.id) === Number(item.laboratorium_id)) || null,
        sesiJadwal: item.sesiJadwal || sesi.find((x) => Number(x.id) === Number(item.sesi_jadwal_id)) || null,
        prodi: item.prodi || prodis.find((x) => x.id_sms === item.id_sms) || null,
        matakuliah: item.matakuliah || matakuliahs.find((x) => x.id_matkul === item.id_matkul) || null,
        tahunAjaran: item.tahunAjaran || tahunAjarans.find((x) => x.id_smt === item.id_smt) || null,
    };
}

export async function loadPengajuanRefs(force = false) {
    const [laboratoriums, sesiJadwals, prodis, matakuliahs, tahunAjarans, tataNaskahConfigs] = await Promise.all([
        getCollection('laboratoriums', { force }),
        getCollection('sesi-jadwals', { force }),
        getCollection('prodis', { force }),
        getCollection('matakuliahs', { force }),
        getCollection('tahun-ajarans', { force }),
        getCollection('tata-naskah-configs', { force }),
    ]);
    return { laboratoriums, 'sesi-jadwals': sesiJadwals, prodis, matakuliahs, 'tahun-ajarans': tahunAjarans, 'tata-naskah-configs': tataNaskahConfigs };
}
