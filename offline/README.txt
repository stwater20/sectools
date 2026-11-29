SecTools 資安工具箱 — 離線版 / Offline edition
================================================

中文
----
1. 解壓縮整個資料夾（不要只解壓部分檔案）。
2. Windows：雙擊 start-windows.bat
   macOS／Linux：在終端機執行 ./start-mac-linux.sh（需要 Python 3）
3. 瀏覽器會自動開啟 http://localhost:8787/ ，不需要網路。
4. 使用完畢後關閉視窗（Windows）或按 Ctrl+C（macOS／Linux）即可停止。

說明
- 伺服器只在本機 localhost 執行，其他電腦無法連線。
- 離線版不包含廣告與分析腳本；工具同樣在瀏覽器內運算，不會上傳輸入。
- 不會自動更新。需要新版時，請到 https://tools.sectools.tw/offline/ 重新下載。
- Windows 若出現 SmartScreen 警告，請確認檔案來源後選擇「仍要執行」。
- 也可以用任何靜態網站伺服器提供 site 資料夾，例如：npx serve site
  請勿直接雙擊 site 裡的 HTML 檔案，以 file:// 開啟時工具無法正常載入。

English
-------
1. Extract the whole folder.
2. Windows: double-click start-windows.bat
   macOS/Linux: run ./start-mac-linux.sh in a terminal (requires Python 3)
3. Your browser opens http://localhost:8787/ with no Internet connection needed.
4. Close the window (Windows) or press Ctrl+C (macOS/Linux) to stop.

Notes
- The server listens on localhost only; other computers cannot connect.
- The offline edition contains no ads or analytics. Tools run in your browser and never upload input.
- It does not update itself. Download a new copy from https://tools.sectools.tw/en/offline/
- If Windows SmartScreen warns you, confirm the source and choose "Run anyway".
- Any static web server can serve the site folder, for example: npx serve site
  Opening the HTML files directly (file://) does not work.
