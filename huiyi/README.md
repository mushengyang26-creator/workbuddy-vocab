# 回憶

春、夏、秋、冬四張全幅封面，點進去才是那一季的照片。

純靜態網站，之後可以放到 GitHub Pages。沒有後端、沒有登入。

## 預覽

在這個資料夾啟動一個靜態伺服器：

```bash
python3 -m http.server 4173
```

然後打開 [http://127.0.0.1:4173](http://127.0.0.1:4173)。

入口先選平面版或 3D透視版。平面版在 `flat.html`，可以上下滑（或點右側的春夏秋冬）換季。3D透視版在 `3d.html`，往前滑過四季的照片平面。左下角可以隨時換到另一個版本。`?mode=3d` 會直接打開 3D透視版。

點「進入這個季節」或巨大的季節字，會打開那一季的照片。左上「返回四季」或按 Esc 回到封面。

## 換成自己的照片

編輯 `js/seasons.js`。每一季有：

- `cover`：首頁那張全幅封面
- `photos`：進入該季之後的照片與一句話

把圖檔放在 `images/`，路徑寫相對路徑，例如 `images/photo_02.jpg`。

`images/photo_02.jpg` 到 `photo_18.jpg` 是自己的照片，每張只放在一個季節。封面：春 `photo_18`、夏 `photo_03`、秋 `photo_02`、冬 `photo_06`。

## 檔案

- `index.html` 入口，選擇平面版或 3D透視版
- `flat.html` 平面版
- `3d.html` 3D透視版
- `css/styles.css` 版面與四季
- `js/seasons.js` 文字與照片
- `js/main.js` 換季、進入、返回
