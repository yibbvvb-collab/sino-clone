# 戰鬥與掃除的 SD 角色圖片

將 Q 版全身圖放在 `public/assets/chibi/`。檔名使用小寫 `chibi_<character>.png` 或 `chibi_<character>.jpg`。建議使用透明背景 PNG。

| 角色 | 優先 PNG | 備用 JPG |
| --- | --- | --- |
| 愛麗絲 | `chibi_alice.png` | `chibi_alice.jpg` |
| 卑劣灰姑娘 | `chibi_cinderella.png` | `chibi_cinderella.jpg` |

上傳後等待 GitHub Pages 部署完成，重新整理即可，無需修改程式碼。
兩種 SD 圖片都缺少時，遊戲會縮小並播放同角色立繪的呼吸動畫。立繪也缺少時顯示古銅徽章。
主頁與職業選擇仍只讀取 `public/assets/characters/char_<character>.png` 或 `.jpg`。
