declare global {
	namespace App {
		interface Locals {
			/** Email admin yang sedang masuk. */
			admin: string | null;
		}
	}
}
export {};
