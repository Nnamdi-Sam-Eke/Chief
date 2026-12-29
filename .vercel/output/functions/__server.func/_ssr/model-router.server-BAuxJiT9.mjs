// node_modules/.nitro/vite/services/ssr/assets/model-router.server-BAuxJiT9.js
var PROVIDERS = [
	{
		id: "groq",
		label: "Groq Cloud",
		local: false,
		envVar: "GROQ_API_KEY",
		defaultModel: "openai/gpt-oss-20b",
		getEndpoint: () => "https://api.groq.com/openai/v1/chat/completions",
		getApiKey: () => process.env.GROQ_API_KEY?.trim() || null,
		getModel: (vision) => vision ? process.env.GROQ_VISION_MODEL?.trim() || "meta-llama/llama-4-scout-17b-16e-instruct" : process.env.GROQ_MODEL?.trim() || "openai/gpt-oss-20b"
	},
	{
		id: "openrouter",
		label: "OpenRouter",
		local: false,
		envVar: "OPENROUTER_API_KEY",
		defaultModel: "meta-llama/llama-3.3-70b-instruct:free",
		getEndpoint: () => "https://openrouter.ai/api/v1/chat/completions",
		getApiKey: () => process.env.OPENROUTER_API_KEY?.trim() || null,
		getModel: () => process.env.OPENROUTER_MODEL?.trim() || "meta-llama/llama-3.3-70b-instruct:free"
	},
	{
		id: "nvidia",
		label: "NVIDIA Nemotron",
		local: false,
		envVar: "NVIDIA_API_KEY",
		defaultModel: "nvidia/llama-3.1-nemotron-70b-instruct",
		getEndpoint: () => "https://integrate.api.nvidia.com/v1/chat/completions",
		getApiKey: () => process.env.NVIDIA_API_KEY?.trim() || null,
		getModel: () => process.env.NVIDIA_MODEL?.trim() || "nvidia/llama-3.1-nemotron-70b-instruct"
	},
	{
		id: "openai",
		label: "OpenAI",
		local: false,
		envVar: "OPENAI_API_KEY",
		defaultModel: "gpt-4o-mini",
		getEndpoint: () => "https://api.openai.com/v1/chat/completions",
		getApiKey: () => process.env.OPENAI_API_KEY?.trim() || null,
		getModel: () => process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini"
	},
	{
		id: "ollama",
		label: "Ollama (Local Offline)",
		local: true,
		envVar: "OLLAMA_BASE_URL",
		defaultModel: "qwen2.5:7b",
		getEndpoint: () => {
			const raw = process.env.OLLAMA_BASE_URL?.trim();
			if (!raw) return null;
			try {
				const parsed = new URL(raw);
				if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
				return `${parsed.origin}/v1/chat/completions`;
			} catch {
				return null;
			}
		},
		getApiKey: () => "ollama",
		getModel: () => process.env.OLLAMA_MODEL?.trim() || "qwen2.5:7b"
	}
];
function providerById(id) {
	return PROVIDERS.find((p) => p.id === id);
}
function listProviderStatuses() {
	return PROVIDERS.map((p) => ({
		id: p.id,
		label: p.label,
		configured: Boolean(p.getEndpoint() && (p.local || p.getApiKey())),
		local: p.local,
		defaultModel: p.getModel(false),
		envVar: p.envVar
	}));
}
function hasAnyConfiguredProvider() {
	return listProviderStatuses().some((p) => p.configured);
}
function buildCandidateChain(options) {
	const preferred = options.preferred ?? "auto";
	const allowLocal = options.allowLocalFallback !== false;
	const isAvailable = (p) => {
		if (p.local && !allowLocal && preferred !== "ollama") return false;
		return Boolean(p.getEndpoint() && (p.local || p.getApiKey()));
	};
	if (preferred === "auto") return PROVIDERS.filter(isAvailable);
	const primary = providerById(preferred);
	const rest = PROVIDERS.filter((p) => p.id !== preferred && isAvailable(p));
	return primary && isAvailable(primary) ? [primary, ...rest] : rest;
}
/**
* Executes an OpenAI-compatible chat completion across the resolved provider
* fallback chain. Returns the first successful response along with the exact
* provider and model that served it.
*/
async function executeRoutedChatCompletion(params) {
	const candidates = buildCandidateChain({
		preferred: params.preferred,
		allowLocalFallback: params.allowLocalFallback,
		vision: params.vision
	});
	if (candidates.length === 0) return {
		ok: false,
		status: 503,
		error: "No reasoning provider is configured. Set GROQ_API_KEY, OPENROUTER_API_KEY, NVIDIA_API_KEY, OPENAI_API_KEY, or OLLAMA_BASE_URL on the server."
	};
	let lastStatus = 502;
	let lastDetail = "";
	let lastLabel = "";
	for (const candidate of candidates) {
		const endpoint = candidate.getEndpoint();
		const apiKey = candidate.getApiKey();
		if (!endpoint || !apiKey) continue;
		const model = candidate.getModel(Boolean(params.vision));
		const headers = { "Content-Type": "application/json" };
		if (!candidate.local) headers.Authorization = `Bearer ${apiKey}`;
		const body = {
			model,
			messages: params.messages,
			temperature: params.temperature,
			max_tokens: params.maxTokens,
			stream: params.stream
		};
		if (params.jsonMode) body.response_format = { type: "json_object" };
		try {
			const response = await fetch(endpoint, {
				method: "POST",
				headers,
				body: JSON.stringify(body),
				signal: params.signal
			});
			if (response.ok) return {
				ok: true,
				response,
				provider: candidate.id,
				model
			};
			lastStatus = response.status;
			lastLabel = candidate.label;
			lastDetail = (await response.text().catch(() => "")).slice(0, 200);
		} catch (error) {
			if (params.signal?.aborted) throw error;
			lastStatus = 504;
			lastLabel = candidate.label;
			lastDetail = error instanceof Error ? error.message.slice(0, 200) : "Network error";
		}
	}
	return {
		ok: false,
		status: lastStatus,
		error: `All configured reasoning providers failed (last: ${lastLabel} ${lastStatus}).`,
		detail: lastDetail
	};
}
export { hasAnyConfiguredProvider as n, listProviderStatuses as r, executeRoutedChatCompletion as t };
