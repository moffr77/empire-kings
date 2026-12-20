# النشر — empire-kings

الدليل ده مكتوب عشان أي حد (أو أي وكيل) ينشر نسخة جديدة في دقايق من غير ما يخمّن.
كل الأوامر تحت اتجربت فعلًا على `v0.9.28` و`v0.9.29` و`v0.9.30`.

---

## ١) الـworkflow — اسمه بالظبط `Build APK`

- الملف: `.github/workflows/android.yml`
- الاسم جوه الملف: **`Build APK`** (ده اللي بتستخدمه في الـAPI: `.../actions/workflows/android.yml/dispatches`)
- **مفيش تشغيل تلقائي خالص.** الـworkflow بيشتغل بـ`workflow_dispatch` بس — push لـ`main` مش بيبني حاجة، وتاج `v*` لوحده كمان مش بيعمل حاجة. لازم تطلقها إنت.
- المدخلات (inputs):

| الاسم | النوع | الافتراضي | معناه |
|---|---|---|---|
| `tag` | نص | فاضي | التاج اللي هيتبني عليه. لو فاضي بيبقى `v` + محتوى ملف `VERSION`. |
| `publish` | boolean | `false` | لو `true` بيشتغل job تاني اسمه `publish` ويرفع الـAPK على الإصدار. لو `false` بيبني بس ويرفع الـAPK كـartifact. |

- الـjobs:
  - **`apk`** — بيشتغل دايمًا. بيبني، بيوقّع، بيشغّل حارس النسخة، وبيرفع artifact اسمه **`artifact`**.
  - **`publish`** — بيشتغل بس لو `inputs.publish` = true (أو الـrun جاي من تاج `v*`). بينزّل نفس الـartifact بتاع نفس الـrun، بيشغّل الحارس تاني على الـAPK اللي هينشر، وبعدين `gh release upload --clobber` أو `gh release create`.
  - `publish` **بيرفض** ينشر APK مش موقّع (رسالة: `the built APK is unsigned ... refusing to publish it over the signed release APK`).

---

## ٢) قبل أول نشر — الحاجات اللي لازم تكون موجودة

1. **توكن بصلاحية `workflow`** — من غيره الـdispatch بيرجع **403**. التوكن العادي اللي معاه `repo` بس مش كفاية.
2. **السر `QAL3A_SIGNING_B64`** في إعدادات الريبو: JSON فيه `keystore_b64` و`store_pass` و`key_pass` و`key_alias`. من غيره البناء بينجح بس الـAPK بيطلع غير موقّع، و`publish` بيرفض.
3. صلاحية الـworkflow نفسه: `permissions: contents: write` (موجودة في الملف).
4. **مفيش keystore ولا مفتاح في الريبو، وممنوع يتضاف.** التوقيع بيتم في الـCI من السر بس.
5. الحزمة الثابتة: `com.empirekings.game`.
6. **الوقت:** الـ`apk` job بياخد ~٢٥ ثانية، والـ`publish` ~٨ ثواني. الدورة كاملة (فحص + نشر) أقل من دقيقتين لو GitHub مش زحمة.

---

## ٣) من المرفق (tarball) للريبو

```bash
# ١) فك المصدر
mkdir -p /tmp/ek-src && tar -xzf <الملف>.tar-<hash>.gz -C /tmp/ek-src

# ٢) تأكد إن النسخة واحدة في التلاتة (لازم يتطابقوا)
cat /tmp/ek-src/VERSION                       # مثال: 0.9.30
cat /tmp/ek-src/assets/www/VERSION            # لازم نفس الرقم
grep -o "APP_VER='[^']*'" /tmp/ek-src/assets/www/js/core.js | head -1   # APP_VER='0.9.30'

# ٣) نضّف الريبو وطابق المصدر عليه (من غير .git و .github)
cd /tmp/ekrepo && git fetch origin && git reset --hard origin/main
rsync -a --delete --exclude='.git' --exclude='.github' /tmp/ek-src/ /tmp/ekrepo/
git status --short      # لازم مفيش سطور بتبدأ بـ " D " (حذف ملفات)

# ٤) كوميت وبوش
git add -A
git commit -m "EMPIRE KINGS 0.9.30"
git push origin main
```

`--delete` مقصود: الملفات اللي اتشالت من المصدر لازم تختفي من الريبو. بس راجع `git status` قبل الكوميت — لو ظهر حذف مش متوقع، وقّف.

---

## ٤) الإطلاق — فحص الأول، نشر بعده

### أ) فحص بدون نشر (`publish:false`)

```bash
TOKEN=<توكن بصلاحية workflow>
curl -X POST \
  -H "Authorization: token $TOKEN" -H 'Accept: application/vnd.github+json' \
  https://api.github.com/repos/moffr77/empire-kings/actions/workflows/android.yml/dispatches \
  -d '{"ref":"main","inputs":{"tag":"v0.9.30","publish":false}}'
# 204 = اتقبلت
```

الـrun ده **بيعمل صفر releases**. الـ`publish` job بيطلع `skipped`.

### ب) نزّل الـAPK المفحوص من الـartifact

```bash
RUN=$(curl -s -H "Authorization: token $TOKEN" \
  "https://api.github.com/repos/moffr77/empire-kings/actions/runs?per_page=1" \
  | jq -r '.workflow_runs[0].id')

# استنى لحد completed success
curl -s -H "Authorization: token $TOKEN" .../actions/runs/$RUN | jq '.status,.conclusion'

AID=$(curl -s -H "Authorization: token $TOKEN" .../actions/runs/$RUN/artifacts | jq -r '.artifacts[0].id')
curl -sL -H "Authorization: token $TOKEN" -o /tmp/a.zip .../actions/artifacts/$AID/zip
unzip -o /tmp/a.zip -d /tmp/art    # جواه empire-kings-<version>.apk
```

### ج) النشر (`publish:true`)

```bash
curl -X POST \
  -H "Authorization: token $TOKEN" -H 'Accept: application/vnd.github+json' \
  https://api.github.com/repos/moffr77/empire-kings/actions/workflows/android.yml/dispatches \
  -d '{"ref":"main","inputs":{"tag":"v0.9.30","publish":true}}'
```

---

## ٥) شريط التحقق — بالترتيب، والفحص كله قبل النشر

الفحص ده بيتم على **الـAPK اللي جه من الـartifact** (خطوة ٤-ب). لو أي بند فشل: **متنشرش**. مفيش إصدار اتعمل لسه فمفيش حاجة تترجع.

1. **جوه الـAPK** (فك الـzip واقرا):
   - `assets/VERSION` = رقم النسخة المطلوب.
   - `APP_VER` في `assets/js/core.js` = نفس الرقم.
   - `versionName` (من المانيفست) = نفس الرقم.
   - **`versionCode` أكبر من النسخة اللي قبلها.** الصيغة في الـworkflow: `major*10000 + minor*100 + patch` → `0.9.30` = **930**، `0.9.29` = 929.
   - الحزمة `com.empirekings.game`، والـAPK **موقّع**.
2. **بعد النشر — من الإصدار نفسه، مش من الـartifact:**
   - نزّل الـasset من `browser_download_url` بتاعه.
   - الحجم المنزّل = `size` اللي راجع من الـAPI.
   - `sha256` المنزّل = `digest` اللي راجع من الـAPI (`sha256:...`). **قارن بالحرف.**
   - افتح الـAPK المنزّل وكرر فحص `assets/VERSION` و`APP_VER` و`versionName` و`versionCode` — الملف المنزّل ممكن يختلف عن الـartifact في التوقيع بس، فمتقارنش بايتات الاتنين ببعض.
   - `latest` (أول إصدار مش draft ومش prerelease) = التاج الجديد.
   - **صفر drafts** في الريبو.
   - **أصل واحد بس** على الإصدار: `empire-kings-<version>.apk`. أي أصل زيادة = حاجة غلط.
3. **الريبو:** مفيش keystore ولا مفتاح ولا ملف توقيع متضاف في الكوميت.

### الحاجات اللي بتفشل بهدوء — خد بالك
- الـartifact والـAPK المنشور **مش متطابقين بالبايت** (التوقيع بيتولد لكل run). نفس الحجم غالبًا، لكن الـsha256 مختلف. ده طبيعي، والمقارنة الصح مع `digest` الـAPI.
- لو نسيت `publish:true`، الـrun بينجح و`publish` بيطلع `skipped`، ومفيش إصدار — وده يبان كأنه نجاح.
- `tools/check-version.sh` محليًا بيرجع `VERSION MISMATCH: no APK in dist/` — ده متوقع، الحارس بيشتغل جوه الـCI على الـAPK اللي اتبنى.

---

## ٦) بعد النشر

- رجّع الرابط + الحجم + sha256 + md5 + رقم الـrun لصاحب الطلب.
- **متلمسش الإصدارات القديمة** ولا تحذف أصول.
- الـcron/الجداول ملهاش علاقة بالنشر — كل نسخة إصدار لوحدها.

## ٧) أوامر جاهزة (نسخ ولصق)

```bash
# شريط الفحص الكامل على APK (بعد ما تفك الـzip)
python3 - <<'PY'
import zipfile,hashlib,re
from pyaxmlparser import APK   # pip install pyaxmlparser
p='/tmp/art/empire-kings-0.9.30.apk'
b=open(p,'rb').read(); a=APK(p); z=zipfile.ZipFile(p)
print('size',len(b),'sha256',hashlib.sha256(b).hexdigest())
print('pkg',a.package,'versionName',a.version_name,'versionCode',a.version_code,'signed',a.is_signed())
print('assets/VERSION',z.read('assets/VERSION').decode().strip(),
      'APP_VER',re.search(r"APP_VER='([^']+)'",z.read('assets/js/core.js').decode()).group(1))
PY
```
