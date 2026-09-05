# Camera-First — AWS Infrastructure Setup

Everything lives in **`ap-south-1` (Mumbai)**. Free-tier note: Lambda (1M req/mo) and
CloudFront (1 TB/mo) are *Always Free*; S3 is billed at standard rates (cents/month at
campus scale). Set a Budgets alarm before you start — the free-tier spending guard is gone.

These are the resources behind the API's env vars:

```dotenv
AWS_REGION="ap-south-1"
AWS_ACCESS_KEY_ID="<from the IAM user in step 5>"
AWS_SECRET_ACCESS_KEY="<from the IAM user in step 5>"
S3_BUCKET_DRAFTS="camerafirst-drafts"
S3_BUCKET_POSTS="camerafirst-posts"
CLOUDFRONT_DOMAIN="dxxxx.cloudfront.net"   # posts distribution domain (step 4)
```

---

## What CLOUDFRONT_DOMAIN is for

Public CDN hostname that serves **published** media. The API's `cdnUrl(key)` builds
`https://<CLOUDFRONT_DOMAIN>/<key>` and returns it to the app for the feed.

- The `posts` bucket is **private**; CloudFront (via OAC) is the only reader.
- The app loads posts from CloudFront (edge-cached, egress within the free 1 TB),
  never from S3 directly.
- The API makes **no CloudFront API calls** → the IAM keys need **no CloudFront perms**.

---

## 1. Create the two S3 buckets

Both in `ap-south-1`, **Block all public access = ON** for both.

| Bucket | Holds | Public? |
|---|---|---|
| `camerafirst-drafts` | pending/unpublished captures | private (presigned PUT only) |
| `camerafirst-posts` | published media | private (served via CloudFront OAC) |

## 2. CORS on the drafts bucket (presigned uploads)

Native RN uploads aren't subject to CORS, but set this so web/dev-client PUTs also work:

```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["PUT"],
    "AllowedOrigins": ["*"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3000
  }
]
```

Tighten `AllowedOrigins` to your app/web origins before production.

## 3. Lifecycle rule on the drafts bucket (cost guard)

Matches the design: drafts expire at 35 days (DB, BullMQ); S3 objects cleaned at 36.

- Rule name: `expire-drafts`
- Applies to: whole bucket (prefix `drafts/`)
- Action: **Expire current versions of objects** after **36 days**
- Also: **Delete incomplete multipart uploads** after 7 days

## 4. CloudFront distribution for the posts bucket

1. Create a distribution; **Origin** = `camerafirst-posts` (the S3 bucket, REST endpoint).
2. **Origin access** = **Origin access control (OAC)** → create a new OAC. This keeps the
   bucket private and lets CloudFront sign origin requests.
3. **Viewer protocol policy** = Redirect HTTP → HTTPS.
4. **Default cache policy** = CachingOptimized (immutable media; keys are unique per media id).
5. After it deploys, copy the **Distribution domain name** (`dxxxx.cloudfront.net`) →
   that is `CLOUDFRONT_DOMAIN`.

## 4b. Posts bucket policy (allow the CloudFront OAC to read)

The console offers to copy this for you when you attach the OAC. It looks like:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AllowCloudFrontOAC",
      "Effect": "Allow",
      "Principal": { "Service": "cloudfront.amazonaws.com" },
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::camerafirst-posts/*",
      "Condition": {
        "StringEquals": {
          "AWS:SourceArn": "arn:aws:cloudfront::<ACCOUNT_ID>:distribution/<DISTRIBUTION_ID>"
        }
      }
    }
  ]
}
```

The drafts bucket gets **no** public/CloudFront policy — it's reachable only via presigned URLs.

## 5. IAM user for the API keys (least privilege)

Create an IAM **user** (programmatic access, no console). Attach this inline policy, then
generate an access key → those are `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY`.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PresignDraftUploads",
      "Effect": "Allow",
      "Action": ["s3:PutObject"],
      "Resource": "arn:aws:s3:::camerafirst-drafts/*"
    },
    {
      "Sid": "PublishCopyDraftToPost",
      "Effect": "Allow",
      "Action": ["s3:GetObject"],
      "Resource": "arn:aws:s3:::camerafirst-drafts/*"
    },
    {
      "Sid": "PublishWriteToPosts",
      "Effect": "Allow",
      "Action": ["s3:PutObject"],
      "Resource": "arn:aws:s3:::camerafirst-posts/*"
    }
  ]
}
```

Why exactly these three:

| API action (code) | Needs |
|---|---|
| Presign upload → client PUTs to drafts (`presignDraftUpload`) | `s3:PutObject` on `camerafirst-drafts/*` |
| Publish: `CopyObject` source read (`copyDraftToPost`) | `s3:GetObject` on `camerafirst-drafts/*` |
| Publish: `CopyObject` dest write (`copyDraftToPost`) | `s3:PutObject` on `camerafirst-posts/*` |

No `s3:ListBucket`, no `s3:DeleteObject` (lifecycle handles cleanup), no CloudFront, no
bucket-level permissions.

## 6. (Later) Metadata-extraction Lambda — SEPARATE role

Not these keys. The Lambda gets its own execution role:

- `s3:GetObject` on `camerafirst-drafts/*` (read the uploaded bytes)
- CloudWatch Logs write (the AWS-managed `AWSLambdaBasicExecutionRole`)
- Triggered by an S3 `s3:ObjectCreated:*` event notification on the drafts bucket
- Writes extracted metadata back to the `media` row via the DB (sets status → `ready`)

Keep the API user and the Lambda role distinct so a leak of one doesn't grant the other's
access.

---

## Quick verification

1. `aws s3 ls` with the new keys should **fail** (no `ListAllMyBuckets`) — that's correct,
   least privilege.
2. Presign a PUT from the API, upload a test file, confirm it lands in `camerafirst-drafts`.
3. `CopyObject` it to `camerafirst-posts`, then open
   `https://<CLOUDFRONT_DOMAIN>/posts/<key>` in a browser — should return the file.
4. Confirm the posts bucket's direct S3 URL returns **AccessDenied** (private; CDN-only).
