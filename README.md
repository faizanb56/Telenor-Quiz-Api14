# Telenor Quiz Api14

Daily My Telenor quiz answers API. Doosri Telenor quiz websites se aaj ke
answers fetch karke consensus (majority vote) se verify karke JSON mein deta hai.

## Endpoint

```
GET https://telenorquiz14.vercel.app/api
```

Response:

```json
{
  "success": true,
  "date": "2026-12-21",
  "date_label": "21 December 2026",
  "timezone": "Asia/Karachi",
  "updated_at": "...",
  "next_update": "...",
  "count": 5,
  "answers": [
    { "no": 1, "question": "...", "options": ["..."], "answer": "Rubber", "option": "A", "votes": 3, "total_sources": 3 }
  ],
  "sources": [ { "name": "telenortodayanswer.com", "dated_today": true, "questions": 5 } ]
}
```

## Daily update 12:30

- Quiz midnight PKT reset hota hai, sources uske baad update karte hain.
- `/api` response Vercel CDN par agli **12:30 AM PKT** tak cache hota hai
  (`s-maxage`), uske baad pehli request fresh answers layegi.
- `vercel.json` cron `30 19 * * *` UTC = **12:30 AM PKT** par `/api` ko hit
  karke cache warm kar deta hai.

## Sources (12)

- telenortodayanswer.com
- paklivings.pk
- todaymytelenoranswer.pk
- telenortodayanswers.pk
- mytelnoranswertoday.pk
- telenortodayquiz.com
- telenorsquiztoday.pk
- telenorquiz.pk
- telenorquiztodays.pk
- teleanswertoday.pk
- telenortodayanswer.pk
- todaymyteleanswer.pk

Sab sources parallel fetch hote hain — koi 1 band ho jaye to API baaki se
chalti rehti hai, sirf 1 website par depend nahi karti. Sirf aaj ki date
wale sources use hote hain (agar koi dated ho), har question par majority
(consensus) answer chuna jata hai, `votes`/`total_sources` ke saath.
Response mein `sources_checked` har source ka status bhi deta hai.
Option order app mein shuffle ho sakta hai — answer text se match karein.

## Deploy (Vercel)

1. Is repo ko Vercel par import karein (Framework: Other, koi build command nahi).
2. Project name `telenorquiz14` rakhein taake URL
   `https://telenorquiz14.vercel.app/api` bane.
3. Deploy — bas. Koi env variable nahi chahiye.

## Local test

```bash
npm test
```
