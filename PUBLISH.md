# انتشار رایگان روی GitHub Pages

قبل از انتشار متن‌ها را در `content.js` بازخوانی کن. پوشه‌ی `nakh-demo` دموی زنده است.

1. در github.com حساب بساز.
2. یک مخزن **Public** با نام `USERNAME.github.io` بساز (USERNAME نام کاربری خودت).
3. در پوشه‌ی پروژه:

       git init
       git add .
       git commit -m "first version"
       git branch -M main
       git remote add origin https://github.com/USERNAME/USERNAME.github.io.git
       git push -u origin main

4. در مخزن: Settings → Pages → Deploy from a branch → `main` و `/ (root)`.
5. چند دقیقه بعد سایت روی `https://USERNAME.github.io` باز می‌شود.

هرچه در مخزن عمومی بگذاری همه می‌بینند، پس رمز و اطلاعات خصوصی نگذار.
