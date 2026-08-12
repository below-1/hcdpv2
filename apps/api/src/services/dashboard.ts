import type { DashboardResponse, SesiProgressDTO } from '@hcdp/contract';
import type { Repositories } from '../boundary/ports';
import { agregasiService } from './agregasi';

export function dashboardService(repos: Repositories) {
	return {
		async getStats(): Promise<DashboardResponse> {
			const asnList = await repos.asn.list();
			const sesiList = await repos.sesi.list();

			let penugasanDisubmit = 0;
			const sesiProgressList: SesiProgressDTO[] = [];
			const distribusiBox = Array.from({ length: 9 }, (_, i) => ({ box: i + 1, jumlah: 0 }));
			const agregasiSvc = agregasiService(repos);

			for (const sesi of sesiList) {
				const assignments = await repos.penugasan.list(sesi.id);
				const disubmitCount = assignments.filter((a) => a.status === 'disubmit').length;
				penugasanDisubmit += disubmitCount;

				const disubmit = assignments.filter((a) => a.status === 'disubmit');
				const agregasiMap = await agregasiSvc.getAgregasiForPenugasans(disubmit.map((a) => a.id));
				for (const p of disubmit) {
					const hasil = agregasiMap.get(p.id);
					if (hasil && hasil.box !== null) distribusiBox[hasil.box - 1].jumlah++;
				}

				sesiProgressList.push({
					id: sesi.id,
					nama: sesi.nama,
					periode: sesi.periode,
					status: sesi.status,
					progres: {
						total: assignments.length,
						disubmit: disubmitCount
					}
				});
			}

			// Sort by createdAt desc (or keep order if missing/equal) and take top 10
			const sortedSesi = [...sesiList].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 10);
			const sesiTerbaruMap = new Map(sesiProgressList.map((s) => [s.id, s]));
			const sesiTerbaru = sortedSesi.map((s) => sesiTerbaruMap.get(s.id)!);

			const jumlahAsn = asnList.length;
			const sesiAktif = sesiList.filter((s) => s.status === 'aktif').length;
			const menungguFinalisasi = sesiList.filter((s) => s.status === 'menunggu_finalisasi').length;

			return {
				jumlahAsn,
				sesiAktif,
				penugasanDisubmit,
				menungguFinalisasi,
				sesiTerbaru,
				distribusiBox
			};
		}
	};
}
