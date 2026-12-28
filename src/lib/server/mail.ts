import nodemailer from 'nodemailer';
import { CODE_MINUTES } from './auth.ts';

export interface MailConfig {
	host: string;
	port: number;
	user: string;
	pass: string;
}

export function createMailer({ host, port, user, pass }: MailConfig) {
	const local = host === '127.0.0.1' || host === 'localhost';
	const transport = nodemailer.createTransport({
		host,
		port,
		secure: port === 465,
		requireTLS: !local,
		auth: { user, pass },
		connectionTimeout: 10_000,
		socketTimeout: 15_000
	});
	const from = { name: 'Admin Ramadhan OGP & Chiba', address: user };

	return {
		sendCode: async (to: string, code: string) => {
			await transport.sendMail({
				from,
				to,
				subject: `Kode masuk admin: ${code}`,
				text: `Kode masuk halaman admin Ramadhan OGP & Chiba:\n\n${code}\n\nBerlaku ${CODE_MINUTES} menit dan hanya di browser yang memintanya.\nJangan berikan kode ini kepada siapa pun, termasuk panitia lain.\nBila Anda tidak meminta kode, abaikan email ini.`
			});
		},
		sendBankChanged: async (to: string[], by: string, oldLast4: string, newLast4: string) => {
			await transport.sendMail({
				from,
				to,
				subject: 'Rekening infak di situs Ramadhan baru saja diubah',
				text: `Rekening infak di halaman warga diubah oleh ${by}.\n\nSebelumnya: berakhiran ${oldLast4}\nSekarang: berakhiran ${newLast4}\n\nBila perubahan ini tidak dikenal, segera masuk ke halaman admin, kembalikan nomornya, dan hubungi admin lain.`
			});
		}
	};
}
