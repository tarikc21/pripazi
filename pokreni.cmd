@echo off
rem ------------------------------------------------------------
rem  Pripazi.ba - pokretanje stranice za razvoj
rem  Dvoklik na ovaj fajl: pokrene server i otvori stranicu u browseru.
rem  Server radi dok je ovaj prozor otvoren (zatvori prozor ili Ctrl+C za kraj).
rem ------------------------------------------------------------
chcp 65001 >nul
title Pripazi.ba - lokalni server
cd /d "%~dp0"

rem Već radi? Samo otvori stranicu.
netstat -ano | findstr /r /c:":3000 .*LISTENING" >nul
if %errorlevel%==0 (
  echo Server vec radi. Otvaram http://localhost:3000
  start "" http://localhost:3000
  timeout /t 3 >nul
  exit /b 0
)

rem Prvo pokretanje na ovom racunaru: instaliraj pakete
if not exist node_modules (
  echo Instaliram pakete, ovo traje par minuta samo prvi put...
  call npm.cmd install
  if errorlevel 1 (
    echo.
    echo Instalacija nije uspjela. Provjeri internet i da je Node.js instaliran.
    pause
    exit /b 1
  )
)

rem Adresa za telefon na istoj Wi-Fi mrezi
for /f "usebackq delims=" %%i in (`powershell -NoProfile -Command "(Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue | Where-Object { $_.PrefixOrigin -eq 'Dhcp' } | Select-Object -First 1).IPAddress"`) do set LANIP=%%i

echo.
echo  ==========================================
echo   Pripazi.ba se pokrece...
echo   Na racunaru:  http://localhost:3000
if defined LANIP echo   Na telefonu:  http://%LANIP%:3000
echo   Zaustavljanje: zatvori ovaj prozor ili Ctrl+C
echo  ==========================================
echo.

rem Otvori browser kad server bude spreman (cekaj do 60 s)
start "" /min powershell -NoProfile -WindowStyle Hidden -Command "for($i=0;$i -lt 60;$i++){ try { Invoke-WebRequest http://localhost:3000 -UseBasicParsing -TimeoutSec 5 | Out-Null; Start-Process 'http://localhost:3000'; break } catch { Start-Sleep 1 } }"

call npm.cmd run dev

echo.
echo Server je zaustavljen.
pause
