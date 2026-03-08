@echo off
echo =======================================================
echo Mendeploy Istiqomah Digital ke Cloudflare Pages...
echo =======================================================
echo.
echo Jika Anda belum login ke Cloudflare, browser akan terbuka untuk meminta otorisasi.
echo.
npx wrangler pages deploy . --project-name=istiqomah-digital
echo.
echo Selesai! Tekan tombol apapun untuk menutup jendela ini...
pause >nul
