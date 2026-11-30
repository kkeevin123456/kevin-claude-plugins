---
name: feature-explain
description: Use when someone says they don't understand a feature, design, protocol or flow and asks to have it explained (我看不懂、搞不清楚在做什麼、可以解釋一下嗎、做投影片讓我理解、walk me through how X works), or keeps asking follow-up questions about the same system — explanation decks for a reader who has to act on or discuss the thing, not a results report.
---

# Feature Explain

## Overview

An explanation deck is judged by one test: after reading it, can the reader answer the
questions they came with, in their own words? Decks fail that test in two ways: they describe
the mechanism in prose and jargon instead of **showing the actual thing**, and they cram every
fact onto each slide. This skill fixes both, on top of the `interactive-deck` engine.

**REQUIRED SUB-SKILL:** `interactive-deck:interactive-deck` — use its template, engine API,
verifier and publish steps unchanged. This skill only changes what goes on the slides.

## The recipe

### 1. Write down the reader's questions first

Before reading code, list the reader's questions in **their words** (quote them). Add the ones
they will ask next (what is X, why does it exist, what do I do when it fails). Every slide
answers one question; a slide that answers none is cut.

### 2. Pick one worked example and run it for real

Choose one concrete case and carry it through the whole deck with the same values: one serial
number, one request, one branch, one deploy. Produce its real artifacts in this session — run
the command, compute the hash, decode the token, capture the output. These artifacts are the
deck's core; prose only connects them.

- Produce them without side effects: a temp branch, a local throwaway container or freshly
  generated keys — never a shared environment. Delete what you created and say so.
- An ID or value you made up for the example is labelled `範例`; a period or limit that is not
  decided yet is labelled `示意`. Everything else on the stage was produced or read for real.
- When the demo differs from production (no TLS so the bytes are readable, another version),
  say it once in the `src` line.

### 3. Build each mechanism slide as steps over real artifacts

A mechanism slide is a sequence the reader steps through with chips labelled `0 …`, `1 …`,
`2 …`. Each step shows **the actual thing** at that step:

| The mechanism is about | Show |
|---|---|
| a protocol / API | the real request and response bodies (JSON; protobuf rendered as JSON, bytes as base64) |
| a computation (hash, HMAC, signature, digest) | the formula, then the real inputs and the real output value |
| a config or value layering | the real file snippets and the final merged value |
| a command or tool | the exact command line and its real output lines |
| a failure | the real error text next to the step that produced it |

Put artifacts in a `<pre>` on the stage (add a deck-local `<style>` inside DECK:LAYERS). The
left column says in one or two sentences what the step means.

### 4. Introduce terms one at a time

A term the reader may not know (authz, cursor, operator, digest, nonce, tenant…) gets, the
first time it appears: a plain-language meaning, an everyday analogy, and the instance from the
worked example. At most two new terms per slide. A slide that needs more is two slides.

### 5. Keep the text short and in the right place

- Title: one conclusion, one clause, ≤ 30 CJK characters / 16 English words.
- Lede: ≤ 2 sentences.
- Source files, line numbers and versions go only in the `src` line, never in titles, ledes or
  stage text.
- Correct the reader's partly-right model explicitly: a table `你以為 | 實際上` beats a paragraph.

### 6. Order the deck

1. Why it exists — the problem it solves, shown as before/after.
2. The whole flow on one stage, one step per chip.
3. One slide per mechanism the reader asked about (recipe 3).
4. What it means for the reader: when they must act, what they decide.
5. A Q&A slide: question cards in the reader's words, each with a one-line answer and the slide
   that explains it.

First version: 5–7 slides. More only when the reader asks.

### 7. When the reader asks a follow-up

Answer in the chat first (short, with the concrete example). Then fold the answer into the slide
that owns that topic — a new scenario or a corrected table — and add a Q&A card. Republish to the
same URL. The deck grows with the reader's questions.

## Example: one mechanism slide

Reader's question: 「用註冊碼回應 challenge 是什麼意思？HMAC 跟 challenge 怎麼驗證？我需要具體例子。」

- Title: `register 給亂數，agent 用註冊碼算 HMAC 回傳，register 自己算一次比對`
- Chips: `0 匯入` · `1 Hello → Challenge` · `2 agent 算 Proof` · `3 register 比對`
- Stage for chip 2:

```
# agent 手上：序號 C2T0001、註冊碼 test-code-0001，和剛收到的 nonce
proof_key = HMAC-SHA256(key = "test-code-0001", msg = "c2-register/proof-key/v1" 0x00 "C2T0001")
          = bc84556b00a0523b…7613e37d6f921003
response  = HMAC-SHA256(key = proof_key, msg = "c2-register/proof/v1" 0x00 "C2T0001" 0x00 nonce)
          = bf5e5ffd492a871b…81297c30629379f7
agent → register   { "proof": { "response": "v15f/UkqhxuxDgOtNNE3gNk6bmobTVeegSl8MGKTefc=" } }
```

- Left note: `送出去的只有 response。註冊碼從頭到尾沒有上線路。`
- Chip 3 shows register computing the same value and the real result frame; a wrong code shows
  its real (different) output and the error the device gets.

The values were computed for this deck, not invented.

## Before building: the outline

Show the `interactive-deck` outline, plus for each slide: the reader question it answers and the
real artifact it shows. Wait for approval.

## Common mistakes

| Mistake | Fix |
|---|---|
| A vocabulary slide that defines six terms at once | One or two terms per slide, each with its instance from the worked example |
| "agent 送 JWT 和簽名" with no JWT shown | Decode a real (or freshly generated) one and show its fields |
| Ledes that list every fact found in the code | Two sentences; the rest belongs in a step or nowhere |
| `review-gate.sh:51` in the reader-facing text | Move it to the `src` line |
| Different example values on each slide | One worked example end to end |
| Answering a follow-up only in chat | Also fold it into the deck and the Q&A slide |
