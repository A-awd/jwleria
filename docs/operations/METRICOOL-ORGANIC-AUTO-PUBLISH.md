# Metricool organic Auto Publish: release gate (proposed)

Status: specification only. Nothing is scheduled, no recurring job exists, and no Metricool setting was changed.
Verified 2026-12-07 21:40Z through the Metricool connector (read calls only).

## Verified now (observed live, read-only)

| Item | Observed |
|---|---|
| Brand | `JWLERIA` brand (id kept private), owner-only (`isShared: false`) — observed live |
| Connected networks | Instagram `jwleria`, TikTok `jwleria.sa`. No Facebook Page connected. |
| Brand timezone | `Asia/Riyadh` |
| Scheduled posts 2026-12-07 → 2026-12-23 (Riyadh, ±1 day) | 0 |
| Recurring / automated jobs | None created |

## What the connector supports

- **Auto Publish:** `autoPublish: true` publishes through the network API at the scheduled time. `false` only sends a phone push for manual posting.
- **Draft staging:** `draft: true` stores the post in the Metricool planner without publishing and without notifying anyone. This is the approval stage used here.
- **Review flow (`createScheduledPostForReview` / `sendScheduledPostForReview`): not used.** External reviewers are always emailed, internal reviewers are emailed unless `notify=false`, and it needs a team-management plan. Project rule: no review action that emails anyone.
- **Media:** `media` takes public URLs, or Google Drive / Dropbox links when that storage is linked inside Metricool. Never make a private asset public only to obtain a URL.
- **Native disclosures:**
  - Instagram `instagramData.isAiGenerated` (POST, REEL, TRIAL_REEL, STORY; one flag per carousel).
  - TikTok `tiktokData.isAigc` (video only, silently dropped on photo posts).
  - TikTok `commercialContentOwnBrand` ("Your brand") and `commercialContentThirdParty` ("Branded content").
  - Instagram has no paid-partnership field in this API; collaborators only.
- **Placements:** Instagram `POST` (image/carousel), `REEL` / `TRIAL_REEL` (video), `STORY`. TikTok video or photo post with `privacyOption`.
- **Instagram audio** (`audioConfiguration`) needs a Business account linked to a Facebook Page. None is connected, so Reels must carry silent or embedded cleared audio. TikTok `autoAddMusic` stays `false`.

## Release manifest (one per item, kept private, outside Git)

An item may move from draft to Auto Publish only when every field is present:

```json
{
  "item_id": "stable id",
  "source_sha256": "hash of the exact final file",
  "rights": { "owner": "Jwleria | licensor", "evidence_ref": "private receipt id", "social_use": true },
  "approved_by_owner_at": "ISO time",
  "destination": "instagram:jwleria | tiktok:jwleria.sa",
  "placement": "POST | REEL | STORY | TIKTOK_VIDEO | TIKTOK_PHOTO",
  "publish_at_riyadh": "YYYY-MM-DDTHH:mm:ss",
  "caption_exact": "final caption, Western digits",
  "product_link": "https://jwleria.com/... exact five-digit code page",
  "disclosures": { "ig_isAiGenerated": false, "tt_isAigc": false, "tt_ownBrand": true, "tt_thirdParty": false },
  "audio": "silent | cleared:<receipt>",
  "media_handoff": "how Metricool receives the file without exposing a private asset"
}
```

## Procedure per item

1. Reject if any manifest field is missing, if `social_use` is not true, or if the item is the already-published Hammock creative or other Hammock material (on hold until original footage exists). A hold affects only that item.
2. Duplicate check: `getScheduledPosts` for the brand over the target day ±1 in `Asia/Riyadh`; reject if the same `source_sha256`/caption is already queued for that destination.
3. Create one Metricool post with `draft: true`, `autoPublish: true`, one provider, exact caption and disclosures.
4. Owner approval of the draft (in the Metricool planner, no email review action).
5. Switch `draft` to `false` via `updateScheduledPost` with the full original content, keeping the uuid.
6. On an uncertain submit, re-read `getScheduledPosts` by uuid before any retry.
7. After the publish time, record the native public post URL in the private receipt with uuid, hash and time.

## Missing before the first post

- Final approved files: the local approved folder was reported empty.
- Social-use rights evidence per file (public catalog imagery does not grant it).
- An authorized media handoff (public Jwleria-owned URL, or Google Drive linked in Metricool; not verifiable through the connector).
- Owner choice of disclosure defaults (above values are a proposal).
- Confirmation of Instagram account type and TikTok business/personal status (affects covers and audio).
