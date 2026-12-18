# نمط البناء الموحّد (Build pattern)

النمط ده اتجرب ونجح في `empire-kings` — إصدار v0.2. استخدمه في كل المشاريع.

## الفكرة
الـAPK بيتبني **من ملفات الريبو مباشرة**. مفيش زيب على الـrelease، ومفيش رفع ملفات يدوي.
الـrelease بيتعمل أوتوماتيك لو مش موجود.

## الملفات المطلوبة في الريبو
```
VERSION                      # 0.2.0 — رقم الإصدار، بيحدد اسم الـAPK
assets/www/                  # ملفات اللعبة/التطبيق (index.html + css + js + img + fonts)
.github/workflows/android.yml
```

## خطوات الـworkflow
1. `actions/checkout@v4`
2. **تهيئة نسخة الإنتاج:** انسخ `assets/www` لمكان مؤقت، اشيل ملفات الاختبار
   (`js/test.js`) وسطر `<script src="js/test.js">` من `index.html`، وتأكد إنهم مش موجودين.
3. ابنِ الـwrapper (WebView + MainActivity) ووقّع المفتاح من السكرت `QAL3A_SIGNING_B64`.
4. `aapt2` → `javac` → `d8` → `apksigner`.
5. ارفع الـAPK: `gh release view || gh release create`، بعدين `gh release upload --clobber`.

## قواعد ثابتة
- **مفيش مفاتيح في الريبو.** التوقيع في GitHub Secrets بس.
- **النسخة الإنتاجية مش فيها ملفات اختبار.**
- **الـworkflow ملفه بيتعدل من المتصفح** لو التوكن بصلاحية Contents بس
  (GitHub بيرفض push لـ`.github/workflows/` من غير `workflow` scope).
- اسم الـAPK: `<project>-<version>.apk` من `VERSION`.
- بعد كل بناء: نزّل الـAPK وافحص الحجم، الـmd5، التوقيع، وإن ملف الاختبار مش جواه.

## مشاكل معروفة وحلولها
| المشكلة | الحل |
|---|---|
| `javac: cannot find symbol metafactory` | ممنوع لامدا في `MainActivity.java`؛ استخدم anonymous inner class. واستخدم `-classpath` بدل `-bootclasspath`. |
| رفع أصول على release عبر المتصفح | متعملوش. حط الملفات في الريبو وخلّي الـworkflow يبني منها. |
| صور فيها أرضية خضرا متباكة | نشيل الأخضر بمفتاح لوني (Pillow) ونحفظ نسخة نظيفة. |
| مدخل `tag` في الـworkflow بيتبني عليه النشر | **١٨/١٢: مدخل `tag` عدّى من غير ما يتاخد، والبناء نشر على `v0.6.6` نفسها بدل التاج اللي اتكتب، ورجع success.** مدخل مش متأخد أخطر من مدخل بيفشل — بينشر على تاج غلط ويقولك تمام. **القاعدة: أي بناء مش المفروض يبقى النسخة الحيّة يتنشر على تاج مستحيل يتصادم (`-artpass` · `-test`)، والتأكد من التاج بيحصل بعد التشغيل مش قبله — بمقارنة `assets/` جوه الـAPK المنشور بشجرة الـbranch.** |
