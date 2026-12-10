---
name: quick-summary
description: Use when the user asks to summarise the session's work for someone else or for themselves — a daily report, standup or note for a manager to paste ("整理今天做的事", "daily report", "給主管看"), or a progress check ("目前做了哪些、正在做啥、再來的規劃", "進度到哪了", "where are we"). Also when the user asks what tests or verification were run "at a high level" or "without the commands".
---

# Quick summary

The reader was not in the session. Every line must make sense to someone who never saw the
tickets, gate names, thread numbers or commands. Build the summary from facts in the
conversation, files and tool output; copy numbers and results exactly.

Pick the shape from the request, then fill it. Write in the user's language.

## Shape A — daily report (paste-ready)

Triggered by: daily report, 日報, standup, "給主管看", "我要貼", "今天做了什麼".

```
**<date> 進度：<project in plain words>**

**<work item in plain words>（<MR/ticket number>）：<one-phrase state>**
- <what it does, as behaviour a user or system sees>
- <second point if needed; at most 3 bullets>

**<test or verification name in plain words>**
- <what was checked>：<result>
- … one line per check

**明天 / 接下來**
- <at most 3 lines>
```

Each work item is: plain name + number in brackets + state, then 1–3 bullets saying **what was
built** (behaviour, not "開發完成"). A test line is exactly `<check in plain words>：<outcome>`
and ends at the outcome — the thing a reader cares about (does the new version start, can only
the web service reach it, did the old data get removed). Merge checks a reader would not tell
apart (a hash comparison and a config diff are both "部署前確認設定正確"). Test lines look
like this, and nothing more:

```
- 部署前確認：設定與要變更的內容都和預期一致
- 新版本上線：正常啟動，沒有重啟，服務沒有中斷
- 網路限制：只有 web 連得到 register，其他服務連不到
- 舊資料清理：10 張舊資料表全部刪除，其他服務的資料沒有動到
```

## Shape B — progress status

Triggered by: "目前做了哪些、正在做啥、再來的規劃", 進度, status, where are we.

```
## 已完成
- <item>：<result>

## 正在做
- <item>：<who is doing it>

## 接下來
1. <next step>（<who acts: me / you / a reviewer>）

## 你要做的
- <a thing only the user can do>
```

Every section is a flat list of at most 5 single-line bullets, most important first; the
`接下來` steps are numbered in the order they will happen. More than 5 items for a section:
merge related ones into one bullet (two MRs of the same component on one line); every item stays
in the section that matches its state. One bullet = one item and its
state; the detail behind it (individual checks, numbers, sub-points) belongs in Shape A, not
here. Add a time estimate to a `正在做` line only when the session states one. Leave out
`你要做的` when nothing needs the user.

## Translating internal terms

Replace every internal code with what it means, or drop it when it adds nothing for the reader:

| Internal | Write instead |
|---|---|
| gate names (G1, G2, G3) | 需求核准 / 設計核准 / 驗收核准 |
| step or check codes (C4, task 7.4, H84) | the check itself: "健康檢查", "部署狀態確認" |
| review thread numbers, bot rounds | "review 提出的 race 問題，修正中" |
| commit hashes, pipeline IDs, image digests | omit (keep a version tag only if the reader tracks versions) |
| commands, flags, config field names, API paths | the outcome they verified |
| protocol jargon (auth callout, operator mode, nkey) | the behaviour: "裝置連線時先驗證是不是已認領的裝置" |

MR or ticket numbers stay: the reader can click them.

## Before sending

Read each line as the manager would: if a line needs the session to be understood, rewrite it
as behaviour or outcome. If a number or result came from compressing several steps, check it
against the source (for example "deleted all 10 old tables", not "deleted one table").
