---
name: mr-explain
description: Use when merge requests or pull requests are already open and someone wants to review them, asks how to read them or which order to read them in, or asks for slides about them (MR 要怎麼看、從哪個 MR 看起、做投影片讓我 review 這些 MR、MR 投影片、review MR、walk me through these PRs) — especially a set of stacked MRs or MRs spread over several repos.
---

# MR Explain

## Overview

A review deck answers different questions from a feature deck. The feature deck (made with
`feature-explain`) explains how the system works: the flow and what each packet is. A review
deck is for someone who has to review code that already exists. It answers four questions:
which MR builds which part, what order the MRs merge in, where each MR's code is on this
machine, and which file and function to read at each step.

So the stage text under a flow step is **code locations** (`path:line ⟨Function⟩`), not
request bodies. When a feature deck exists, reuse its architecture map and worked-example values
and point to it. Don't explain the protocol again.

**REQUIRED SUB-SKILL:** `interactive-deck:interactive-deck`. Use its template, engine API,
verifier and publish steps unchanged. This skill only changes what goes on the slides.

Not this skill: the reader doesn't understand the feature yet, or no code exists → `feature-explain`.

## 1. Gather the facts (all of them, before the outline)

| Fact | How |
|---|---|
| Each MR: iid, title, state, draft, `source_branch`, `target_branch`, head `sha`, `diff_refs.base_sha` | The forge API with the user's GitLab (or GitHub) access, e.g. `glab api projects/<path>/merge_requests/<iid>`, or `curl` with the user's token read into a variable. Never print the token |
| Where each MR's code is checked out | `git -C <repo> worktree list`: match `[branch]` to `source_branch`. Use absolute paths |
| Does the local copy match the MR? | Compare the worktree's HEAD with the MR's `sha`. If they differ, say which one you read and why: local commits not pushed yet, or the MR moved on |
| What the MR changes | `git diff --stat <base_sha>..<sha>`. Use the MR's own base, never a local `master`/`main`, which may be stale. If `base_sha` is missing: for a stacked MR use the target MR's head `sha`; otherwise `git fetch` and use `git merge-base origin/<target> <sha>`. If the target branch is behind, say how many files come from base drift |
| What kind of MR it is: code, deploy-only or docs | `git diff --dirstat=files <base>..<sha>`. Decide from the diff, never from the title. A title that doesn't match the diff is a `[誤會]` card |
| Commits in a stacked MR | `git log --oneline <base_sha>..<sha>` |
| Every `path:line ⟨Function⟩` on a slide | `git -C <worktree> grep -n '<func name>' <sha> -- <path>`, or `grep -n` in a worktree whose HEAD is that SHA. Record the SHA you grepped |

## 2. Required slides, in this order

| # | Slide | Must show |
|---|---|---|
| 1 | **Why these MRs look confusing** | A `你以為 \| 實際上` card per trap, one chip each. Common traps: the target is another MR's branch, not main; the MR was squashed; the work spans two repos; the title doesn't match the content; the target branch is behind, so the diff contains base drift |
| 2 | **Architecture map by MR** | Every box and edge tagged with the MR that builds it. One chip per MR lights its boxes and edges. Dashed = no MR yet. Data: a table `MR → what it does (one clause) → repo` |
| 3 | **Stack and merge order per repo** | One band per repo. Arrows point to the branch the MR merges into. ①②③ badges for merge order; independent MRs say so. Dashed = no MR yet. Each node's subtitle gives its state (Draft, in review, gate status). Lede: after the bottom MR merges, the next one retargets. Source and target come from the API |
| 4 | **Worktrees** | The real `git worktree list` output, the MR → folder table, one `code <absolute path>` line per MR, a tip that folders starting with `.` are hidden in the open dialog, and a warning not to check out another branch inside a worktree |
| 5… | **One flow slide per code MR** | See §3 |
| | **One directory slide per deploy-only MR** | Each file or folder with its purpose on one line. Every `make` target tagged `[本機]`, `[讀叢集]` or `[寫叢集]` (local / reads cluster / writes cluster) after reading its recipe, and who runs the ones that write |
| | **Commit breakdown for a stacked chain** | One slide for the chain, one chip per MR or commit: `sha` → files → main function |
| N-1 | **Reading order per MR** | One card per MR: decision doc → design doc → contract (proto / API) → entry function → tests, as paths relative to the worktree |
| N | **Q&A** | The reader's questions, one-line answers, `見第 N 頁` |

Each MR gets **one** slide. Error branches are lines inside the step where they branch, not
slides of their own. No design-rationale slide and no packet walkthrough: those belong in the
feature deck. Link to it instead.

## 3. A flow slide

- Lanes: one per party (device, the service, its dependencies). Each step draws **only that
  step's arrows**.
- Chips: `0 啟動`, `1 …`, `2 …`. Step 0 is always the entry point: `main` → where the servers
  and handlers are registered.
- Under the stage, show this step's code path: one line per hop, `path:line ⟨Function⟩` plus a
  few words. Branches go as indented lines (`0 條 → 409 X`). Mark known gaps with `#`.
- One worked-example value per step at most (serial, ID), reused from the feature deck and
  labelled `範例`.
- The left column says in one sentence what this step means for a reviewer.
- `src` line: `worktree <folder> @ <sha>; 行號以 grep -n 確認` plus anything you read that
  isn't that SHA.

Example (c2-infra register MR, one step):

```
▶ web 呼叫 POST /v1/claims { serial, activate_key, claim_id }
internal/server/auth.go:120     ⟨AuthFilter⟩：Bearer
internal/service/claim.go       ⟨ClaimService.ClaimDevice⟩
internal/biz/claim.go:60        ⟨ClaimUsecase.Claim⟩：KVMs 檢查、拿這個 SN 的鎖
internal/biz/claim.go:101       ⟨decide⟩
  0 條等待   → 409 DEVICE_NOT_WAITING
  剛好 1 條  → claimLocked（下一步）
  2 條以上   → 409 MULTIPLE_WAITING_SESSIONS
src: worktree add-register-service @ 507e45fa；行號以 grep -n 確認
```

## 4. Keep the deck current

Line numbers belong to a SHA. Any push, squash, retarget or merge in the set makes the deck
stale. Re-run the API calls, `git worktree list` and the `grep -n` lines, update the SHAs,
states and line numbers, and republish to the **same URL**. A `src` line without a SHA is a
defect. After a merge, the stack slide drops that MR and the next one shows its new target.

## 5. Text

- Titles are conclusions about the MR: `!80 幾乎都是部署：一個 chart、幾支腳本，和你要跑的 make`,
  not `!80 NATS`.
- Lede: two sentences at most, about what the MR does and what it leaves out.
- Paths and line numbers go in the stage text and the `src` line. Titles and ledes don't have them.

## Before building: the outline

Show the `interactive-deck` outline (`NN · conclusion · stage · scenarios · data source`). Tag
each line with its role: `[誤會]`, `[地圖]`, `[順序]`, `[worktree]`, `[流程 !N]`, `[部署 !N]`,
`[commits]`, `[讀法]`, `[Q&A]`. Under the outline, show one flow slide's step lines exactly as
they will appear, with real `path:line ⟨Function⟩` values grepped at a named SHA. Wait for approval.

## Common mistakes

| Mistake | Fix |
|---|---|
| Request/response JSON under each step | `path:line ⟨Function⟩` per hop; JSON lives in the feature deck |
| `‹實跑擷取›` placeholders or line ranges in the src line only | Grep each function now and put its line on the step |
| Join / retry / reject paths of one MR as three slides | One slide; branches are indented lines in their step |
| A dependency graph without an order | ①②③ badges per repo, arrows to the target, "合完後下一個改 target" |
| "Open the branch" with no folder | The worktree slide: absolute path and `code <path>` per MR |
| No reading route, so the reviewer starts at the biggest file | Per-MR card: decision → design → contract → entry function → tests |
| Diff size from `git diff master...` on a stale local master | `<base_sha>..<sha>` from the API, and the base drift named |
| Reading the worktree when it is ahead of the MR without saying so | Name the SHA you read; list the unpushed commits |
| Rationale and decision slides copied from `feature-explain` | Out of scope; link to the feature deck. Open review questions go to Q&A or chat |
| Deck published once, MRs pushed twice since | Rebuild the facts and republish to the same URL after every push |
| A slide's kind or title guessed from the MR title (`docs(…)` → "only docs") | Read the dirstat; the outline's titles come from the code you read |
| Deploy MR shown as a file list only | Mark every target `[本機]` / `[讀叢集]` / `[寫叢集]` |
