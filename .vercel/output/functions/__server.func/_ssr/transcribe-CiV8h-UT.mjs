import { t as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-A6pJPYTF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/transcribe-CiV8h-UT.js
var transcribeStudy_createServerFn_handler = createServerRpc({
	id: "4ad8932516da55ff7a60b57e769b191efd3cdcd7ead3dd0023509362d931b1d1",
	name: "transcribeStudy",
	filename: "src/lib/study/transcribe.ts"
}, (opts) => transcribeStudy.__executeServer(opts));
var transcribeStudy = createServerFn({ method: "POST" }).validator((input) => {
	if (!input || typeof input !== "object") throw new Error("التسجيل مش واضح.");
	const raw = input;
	if (typeof raw.audio !== "string" || raw.audio.length < 80 || raw.audio.length > 6e6) throw new Error("التسجيل قصير أو طويل أوي.");
	const mime = typeof raw.mime === "string" && raw.mime.startsWith("audio/") ? raw.mime : "audio/webm";
	return {
		audio: raw.audio,
		mime
	};
}).handler(transcribeStudy_createServerFn_handler, async ({ data }) => {
	const apiKey = process.env.XAI_API_KEY;
	if (!apiKey) return {
		ok: false,
		error: "الصوت مش متاح دلوقتي."
	};
	const bytes = Buffer.from(data.audio, "base64");
	const form = new FormData();
	const mime = data.mime.split(";")[0] || "audio/webm";
	const name = mime.includes("mp4") || mime.includes("m4a") ? "voice.m4a" : mime.includes("ogg") ? "voice.ogg" : "voice.webm";
	form.append("model", "grok-voice-transcribe-2.0");
	form.append("language", "ar");
	form.append("format", "true");
	form.append("file", new Blob([bytes], { type: mime }), name);
	try {
		const res = await fetch("https://api.x.ai/v1/stt", {
			method: "POST",
			headers: { Authorization: `Bearer ${apiKey}` },
			body: form,
			signal: AbortSignal.timeout(4e4)
		});
		if (!res.ok) return {
			ok: false,
			error: "متعذر سماع التسجيل. جرّب تاني."
		};
		const body = await res.json();
		const text = typeof body.text === "string" ? body.text.trim() : "";
		if (!text) return {
			ok: false,
			error: "التسجيل مش واضح. سجّل تاني."
		};
		return {
			ok: true,
			text
		};
	} catch {
		return {
			ok: false,
			error: "الاتصال اتقطع وأنا بسمع."
		};
	}
});
//#endregion
export { transcribeStudy_createServerFn_handler };
