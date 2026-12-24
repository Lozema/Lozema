# Security

## Report a fault

**Do not write it into an issue, a pull request or a discussion.** Those are public at once.

There is no private channel for reports yet. The owner of the project still has to open one, and this page will then name it. Until then, please open an issue that says only that you want to report a fault in security, without any detail, and wait for an answer.

## الإبلاغ عن خطأ في الأمان

**لا تكتبه في موضوع أو طلب دمج أو نقاش**، فهي علنية فورًا.

لا توجد قناة خاصة للبلاغات بعد. على مالك المشروع أن يفتحها، وستذكرها هذه الصفحة عندها. إلى ذلك الحين افتح موضوعًا يقول فقط إنك تريد الإبلاغ عن خطأ في الأمان، دون أي تفصيل، وانتظر الرد.

## Versions

Nothing has been released. Repairs go into the branch `develop`.

## What is checked

With every change: secrets in all commits, known faults in npm and NuGet packages, and the rules in [docs/SECURITY-CONTROLS.md](docs/SECURITY-CONTROLS.md). [docs/SECURITY-REVIEW.md](docs/SECURITY-REVIEW.md) says what was reviewed and what is open.
