# Telenor Quiz Api14

Daily My Telenor quiz answers API. Doosri Telenor quiz websites se aaj ke
answers fetch karke consensus (majority vote) se verify karke JSON mein deta hai.

## Endpoints

```
GET https://telenorquiz14.vercel.app/api        -> question + options + answer (sab)
GET https://telenorquiz14.vercel.app/questions  -> sirf questions
GET https://telenorquiz14.vercel.app/options    -> sirf options
GET https://telenorquiz14.vercel.app/answers    -> sirf answers
GET https://telenorquiz14.vercel.app/api2       -> question + answer (no options)
GET https://telenorquiz14.vercel.app/docs       -> API documentation page (examples ke saath)
```

`/questions` -> `{"questions":["...","..."]}` ·
`/options` -> `{"options":[["Brick","Towel","Notebook","Mirror"]]}` ·
`/answers` -> `{"answers":["Mirror","Magnifier"]}` ·
`/api2` -> `{"answers":[{"question":"...","answer":"Mirror"}]}`

Response:

Sirf question, options aur answer return hota hai:

```json
{
  "answers": [
    {
      "question": "Which object uses a reflective surface to bounce light back?",
      "options": ["Brick", "Towel", "Notebook", "Mirror"],
      "answer": "Mirror"
    }
  ]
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
(consensus) answer chuna jata hai.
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
