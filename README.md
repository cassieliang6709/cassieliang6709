# Liang Yue

LLM inference and on-device systems. M.S. AI @ Northeastern, SWE intern @ Tiiny AI.

[cassieliang.com](https://www.cassieliang.com) · [LinkedIn](https://www.linkedin.com/in/yue-liang-195960384/) · [Email](mailto:liangyue3666@gmail.com)

<p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://pulse.cassieliang.com/views.svg?theme=dark">
    <img alt="Profile views" src="https://pulse.cassieliang.com/views.svg?theme=light">
  </picture>
  &nbsp;
  <a href="https://pulse.cassieliang.com/like">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://pulse.cassieliang.com/likes.svg?theme=dark">
      <img alt="Like this profile" src="https://pulse.cassieliang.com/likes.svg?theme=light">
    </picture>
  </a>
</p>

## Systems & Open Source

- **[vllm-omni](https://github.com/vllm-project/vllm-omni)** — merged fix for post-completion AR cache retention ([#9771](https://github.com/vllm-project/vllm-omni/pull/9771)); in review: Wan-Animate-2 14B integration ([#11476](https://github.com/vllm-project/vllm-omni/pull/11476)), SANA-WM SeaCache ([#11419](https://github.com/vllm-project/vllm-omni/pull/11419), 2.28× on RTX 4090), shared `LayerwiseKVOffloader` ([#11502](https://github.com/vllm-project/vllm-omni/pull/11502)), and FlashAttention mask coercion ([#11424](https://github.com/vllm-project/vllm-omni/pull/11424))
- **Upstream inference & KV-cache PRs (in review)** — [Mooncake](https://github.com/kvcache-ai/Mooncake) NVLink alias refcounting ([#5981](https://github.com/kvcache-ai/Mooncake/pull/5981)), [FlashInfer](https://github.com/flashinfer-ai/flashinfer) `AutoTuner.rank_tactics` tactic-pool coverage ([#10197](https://github.com/flashinfer-ai/flashinfer/pull/10197)), [vLLM](https://github.com/vllm-project/vllm) FlashMLA group KV-cache dtype ([#70989](https://github.com/vllm-project/vllm/pull/70989)) & `block_table` guard ([#70860](https://github.com/vllm-project/vllm/pull/70860)), [SGLang](https://github.com/sgl-project/sglang) 64-bit FlashAttention offsets ([#54323](https://github.com/sgl-project/sglang/pull/54323)) & CUDA ALiBi Triton support ([#54324](https://github.com/sgl-project/sglang/pull/54324)), and [LMCache](https://github.com/LMCache/LMCache) L1 `reserve_write` dedup ([#7070](https://github.com/LMCache/LMCache/pull/7070))
- **[Utter](https://utter.cassieliang.com)** ([app](https://github.com/cassieliang6709/utter) · [inference stack & eval](https://github.com/cassieliang6709/voxt-polish)) — on-device macOS voice dictation with fine-tuned Qwen3-0.6B, embedded C++20 `libllama`, and `ngram-simple` speculative decoding; cuts key-release-to-text median latency from 1.31s to 0.44s on M1 Pro
- **[ascend-addrmsnorm-qwen3](https://github.com/cassieliang6709/ascend-addrmsnorm-qwen3)** — 2026 Shanghai Ascend Operator Hackathon solutions in Ascend C on Ascend 910B (4 kernels + theory 100/100: Softmax 3/51, QuantBatchMatmulV3Pertoken 4/57 with 34× degenerate-dim fix, AddLora `__mix__(1,2)` dual-cube fusion 4.77×, AddRmsNormQwen3 9/67 with tied #1 case 11)
- **[mini-vllm](https://github.com/cassieliang6709/mini-vllm)** — fork of `nano-vllm` adding mixed decode/chunked-prefill batching, an OpenAI-compatible SSE streaming server, CPU invariant tests, and an ablation benchmark

## Projects & Daily Tools

- **[1Day](https://apps.apple.com/us/app/1-day/id6794565199)** ([repo](https://github.com/cassieliang6709/1day-ios) · [site](https://1day.liangyue.site)) — on-device iOS video diary that turns daily clips into collaborative short films
- **[OpenThock](https://github.com/cassieliang6709/OpenThock)** — open-source mechanical keyboard sounds for macOS, per-key press & release
- **[OpenTranscript](https://github.com/cassieliang6709/open-transcript)** — local-first video transcript workbench for YouTube and Bilibili
- **[Tabspace](https://chromewebstore.google.com/detail/tabspace/pigfllmaggabolcjieedkilhpdfcddai)** — local-first Chrome workspace for tabs and bookmarks
